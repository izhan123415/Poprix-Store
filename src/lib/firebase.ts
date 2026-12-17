import { getApp, getApps, initializeApp, type FirebaseApp } from 'firebase/app';
import {
  GoogleAuthProvider,
  getAuth,
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type Auth,
  type User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDocFromServer,
  getDocs,
  getFirestore,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  type Firestore,
} from 'firebase/firestore';
import type { FulfillmentStatus, Order } from '../types/store';

interface FirebaseAppletConfig {
  apiKey?: string;
  authDomain?: string;
  projectId?: string;
  appId?: string;
  firestoreDatabaseId?: string;
  [key: string]: unknown;
}

const configModules = import.meta.glob<{ default?: FirebaseAppletConfig }>('../../firebase-applet-config.json', {
  eager: true,
});
const firebaseConfig: FirebaseAppletConfig | null =
  Object.values(configModules)[0]?.default ?? null;

export function isFirebaseConfigured(): boolean {
  return Boolean(firebaseConfig && firebaseConfig.apiKey && firebaseConfig.projectId);
}

export const AUTHORIZED_OWNER_EMAILS = ['avorclo252@gmail.com', 'izhanali3335@gmail.com'];

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: Array<{
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }>;
  };
}

let appInstance: FirebaseApp | null = null;
let dbInstance: Firestore | null = null;
let authInstance: Auth | null = null;
let googleProviderInstance: GoogleAuthProvider | null = null;

function ensureFirebaseInitialized(): { app: FirebaseApp; db: Firestore; auth: Auth } {
  if (!isFirebaseConfigured() || !firebaseConfig) {
    throw new Error('Firebase configuration is not present in this environment.');
  }
  if (!appInstance) {
    appInstance = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  }
  if (!dbInstance) {
    dbInstance = firebaseConfig.firestoreDatabaseId
      ? getFirestore(appInstance, firebaseConfig.firestoreDatabaseId)
      : getFirestore(appInstance);
  }
  if (!authInstance) {
    authInstance = getAuth(appInstance);
  }
  return { app: appInstance, db: dbInstance, auth: authInstance };
}

export function getFirebaseClients(): { db: Firestore; auth: Auth; googleProvider: GoogleAuthProvider } {
  const { db, auth } = ensureFirebaseInitialized();
  if (!googleProviderInstance) {
    googleProviderInstance = new GoogleAuthProvider();
    googleProviderInstance.setCustomParameters({ prompt: 'select_account' });
  }
  return { db, auth, googleProvider: googleProviderInstance };
}

export function handleFirestoreError(
  error: unknown,
  operationType: OperationType,
  path: string | null
): never {
  const { auth } = ensureFirebaseInitialized();
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: auth.currentUser?.uid,
      email: auth.currentUser?.email,
      emailVerified: auth.currentUser?.emailVerified,
      isAnonymous: auth.currentUser?.isAnonymous,
      tenantId: auth.currentUser?.tenantId,
      providerInfo:
        auth.currentUser?.providerData.map((provider) => ({
          providerId: provider.providerId,
          displayName: provider.displayName,
          email: provider.email,
          photoUrl: provider.photoURL,
        })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export async function testFirestoreConnection(): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  try {
    const { db } = getFirebaseClients();
    await getDocFromServer(doc(db, 'test', 'connection'));
    return true;
  } catch (error) {
    if (error instanceof Error && error.message.includes('the client is offline')) {
      console.error('Please check your Firebase configuration.');
    }
    return false;
  }
}

export function subscribeOwnerFirebaseAuth(callback: (user: User | null) => void): () => void {
  if (!isFirebaseConfigured()) return () => {};
  try {
    const { auth } = getFirebaseClients();
    return onAuthStateChanged(auth, callback);
  } catch {
    return () => {};
  }
}

export function isAuthorizedOwnerUser(user: User | null): boolean {
  if (!user?.email) return false;
  return AUTHORIZED_OWNER_EMAILS.includes(user.email.trim().toLowerCase());
}

export async function signInOwnerWithGoogle(): Promise<User> {
  const { auth, googleProvider } = getFirebaseClients();
  const result = await signInWithPopup(auth, googleProvider);
  const email = (result.user.email || '').trim().toLowerCase();
  if (!AUTHORIZED_OWNER_EMAILS.includes(email)) {
    await signOut(auth);
    throw new Error(
      `Signed in as ${result.user.email || 'unknown'}. Please select your authorized store owner Google account (avorclo252@gmail.com).`
    );
  }
  return result.user;
}

export async function signOutOwnerFirebase(): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { auth } = getFirebaseClients();
  await signOut(auth);
}

function sanitizeEmailDeliveryForFirestore(
  ed?: Order['emailDelivery']
): Record<string, unknown> | undefined {
  if (!ed) return undefined;
  const out: Record<string, unknown> = {
    configured: Boolean(ed.configured),
    provider: String(ed.provider || 'none').slice(0, 40),
    ownerEmail: String(ed.ownerEmail || 'avorclo252@gmail.com').slice(0, 120),
    customerEmailSent: Boolean(ed.customerEmailSent),
    ownerEmailSent: Boolean(ed.ownerEmailSent),
  };
  if (typeof ed.error === 'string' && ed.error.trim().length > 0) {
    out.error = ed.error.trim().slice(0, 500);
  }
  return out;
}

/**
 * Persists a freshly placed order document to Firestore `/orders/{id}` strictly matching
 * `isValidOrder` rules in `firestore.rules`. Never throws during public checkout so email/order
 * confirmation always reaches the customer even if a strict network blocks Firebase.
 */
export async function saveOrderToFirestore(order: Order): Promise<boolean> {
  if (!isFirebaseConfigured()) return false;
  try {
    const { db } = getFirebaseClients();
    const customerPayload: Record<string, string> = {
      fullName: String(order.customer.fullName || '').trim().slice(0, 120),
      email: String(order.customer.email || '').trim().toLowerCase().slice(0, 120),
      address: String(order.customer.address || '').trim().slice(0, 300),
      city: String(order.customer.city || '').trim().slice(0, 80),
      country: String(order.customer.country || 'Pakistan').trim().slice(0, 80),
    };
    if (typeof order.customer.phone === 'string' && order.customer.phone.length > 0) {
      customerPayload.phone = order.customer.phone.slice(0, 40);
    }
    if (typeof order.customer.postalCode === 'string' && order.customer.postalCode.length > 0) {
      customerPayload.postalCode = order.customer.postalCode.slice(0, 24);
    }

    const sanitizedItems = order.items.slice(0, 50).map((item) => {
      const cleanItem: Record<string, unknown> = {
        productId: String(item.productId),
        sku: String(item.sku),
        title: String(item.title),
        price: Number(item.price) || 0,
        costPrice: Number(item.costPrice) || 0,
        image: String(item.image || ''),
        size: String(item.size),
        colorName: String(item.colorName),
        colorHex: String(item.colorHex || '#000000'),
        quantity: Math.max(1, Math.floor(Number(item.quantity) || 1)),
      };
      if (item.supplierName) {
        cleanItem.supplierName = String(item.supplierName);
      }
      return cleanItem;
    });

    const payload: Record<string, unknown> = {
      id: order.id,
      orderNumber: order.orderNumber,
      createdAt: order.createdAt,
      createdAtTs: serverTimestamp(),
      customer: customerPayload,
      items: sanitizedItems,
      subtotal: Number(order.subtotal) || 0,
      shippingFee: Number(order.shippingFee) || 0,
      discountAmount: Number(order.discountAmount) || 0,
      total: Number(order.total) || 0,
      totalCost: Number(order.totalCost) || 0,
      grossProfit: Number(order.grossProfit) || 0,
      paymentMethod: order.paymentMethod,
      paymentStatus: order.paymentStatus,
      fulfillmentStatus:
        order.fulfillmentStatus === 'pending' ||
        order.fulfillmentStatus === 'processing' ||
        order.fulfillmentStatus === 'sent_to_dropshipper'
          ? order.fulfillmentStatus
          : 'processing',
    };

    if (typeof order.discountCode === 'string' && order.discountCode.trim().length > 0) {
      payload.discountCode = order.discountCode.trim().slice(0, 32);
    }
    if (typeof order.paymentReference === 'string' && order.paymentReference.trim().length > 0) {
      payload.paymentReference = order.paymentReference.trim().slice(0, 80);
    }
    const cleanEmailDelivery = sanitizeEmailDeliveryForFirestore(order.emailDelivery);
    if (cleanEmailDelivery) {
      payload.emailDelivery = cleanEmailDelivery;
    }

    await setDoc(doc(db, 'orders', order.id), payload);
    return true;
  } catch (err) {
    console.warn('[AVOR Cloud Orders] Could not mirror order to Firestore:', err);
    return false;
  }
}

export async function fetchCloudOrdersFromFirestore(): Promise<Order[]> {
  if (!isFirebaseConfigured()) return [];
  const { db, auth } = getFirebaseClients();
  if (!isAuthorizedOwnerUser(auth.currentUser)) {
    return [];
  }
  const path = 'orders';
  try {
    const ordersQuery = query(collection(db, path), orderBy('createdAtTs', 'desc'), limit(200));
    const snap = await getDocs(ordersQuery);
    const results: Order[] = [];
    snap.forEach((docSnap) => {
      const raw = docSnap.data() as Record<string, unknown>;
      if (!raw || typeof raw.id !== 'string' || typeof raw.orderNumber !== 'string') return;
      results.push({
        id: raw.id,
        orderNumber: raw.orderNumber,
        createdAt: typeof raw.createdAt === 'string' ? raw.createdAt : new Date().toISOString(),
        customer: (raw.customer as Order['customer']) || {
          fullName: 'Customer',
          email: '',
          address: '',
          city: '',
          postalCode: '',
          country: 'Pakistan',
        },
        items: Array.isArray(raw.items) ? (raw.items as Order['items']) : [],
        subtotal: Number(raw.subtotal) || 0,
        shippingFee: Number(raw.shippingFee) || 0,
        discountCode: typeof raw.discountCode === 'string' ? raw.discountCode : undefined,
        discountAmount: Number(raw.discountAmount) || 0,
        total: Number(raw.total) || 0,
        totalCost: Number(raw.totalCost) || 0,
        grossProfit: Number(raw.grossProfit) || 0,
        paymentMethod: (raw.paymentMethod as Order['paymentMethod']) || 'cod',
        paymentStatus: (raw.paymentStatus as Order['paymentStatus']) || 'pending_cod',
        paymentReference:
          typeof raw.paymentReference === 'string' ? raw.paymentReference : undefined,
        fulfillmentStatus: (raw.fulfillmentStatus as FulfillmentStatus) || 'processing',
        emailDelivery: raw.emailDelivery as Order['emailDelivery'],
      });
    });
    return results;
  } catch (err) {
    handleFirestoreError(err, OperationType.LIST, path);
  }
}

export async function updateOrderInFirestore(
  orderId: string,
  patch: {
    fulfillmentStatus?: FulfillmentStatus;
    paymentStatus?: Order['paymentStatus'];
    emailDelivery?: Order['emailDelivery'];
  }
): Promise<void> {
  if (!isFirebaseConfigured()) return;
  const { db, auth } = getFirebaseClients();
  if (!isAuthorizedOwnerUser(auth.currentUser)) {
    return;
  }
  const updatePayload: Record<string, unknown> = {
    updatedAtTs: serverTimestamp(),
  };
  if (patch.fulfillmentStatus) {
    updatePayload.fulfillmentStatus = patch.fulfillmentStatus;
  }
  if (patch.paymentStatus) {
    updatePayload.paymentStatus = patch.paymentStatus;
  }
  const cleanDelivery = sanitizeEmailDeliveryForFirestore(patch.emailDelivery);
  if (cleanDelivery) {
    updatePayload.emailDelivery = cleanDelivery;
  }

  const path = `orders/${orderId}`;
  try {
    await updateDoc(doc(db, 'orders', orderId), updatePayload);
  } catch (err) {
    const msg = err instanceof Error ? err.message.toLowerCase() : String(err).toLowerCase();
    // Ignore not-found for seed or pre-sync local orders
    if (msg.includes('not-found') || msg.includes('no document to update')) {
      return;
    }
    handleFirestoreError(err, OperationType.UPDATE, path);
  }
}
