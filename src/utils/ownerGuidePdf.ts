import { jsPDF } from 'jspdf';
import type { StoreSettings } from '../types/store';

export function buildPoprixOwnerGuidePdf(settings: StoreSettings): jsPDF {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 48;
  const maxWidth = pageWidth - margin * 2;
  let y = 56;

  const ensureSpace = (needed: number) => {
    if (y + needed > pageHeight - 54) {
      doc.addPage();
      y = 56;
    }
  };

  const addSectionTitle = (num: string, title: string) => {
    ensureSpace(44);
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(13);
    doc.setTextColor(17, 17, 17);
    doc.text(`${num}. ${title}`, margin, y);
    y += 8;
    doc.setDrawColor(215, 215, 210);
    doc.line(margin, y, pageWidth - margin, y);
    y += 18;
  };

  const addBullet = (lead: string, body: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(16, 73, 52);
    const fullText = `${lead}: `;
    const lines = doc.splitTextToSize(`${fullText}${body}`, maxWidth - 14);
    ensureSpace(lines.length * 14 + 6);
    doc.text('•', margin + 2, y);
    doc.setTextColor(17, 17, 17);
    doc.text(lines, margin + 14, y);
    y += lines.length * 14 + 5;
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(60, 60, 56);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * 14 + 8);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 8;
  };

  // Header Banner
  doc.setFillColor(17, 17, 17);
  doc.rect(0, 0, pageWidth, 108, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('POPRIX', margin, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('OFFICIAL OWNER OPERATIONS & STOREFRONT PLAYBOOK', margin, 68);
  doc.setTextColor(190, 210, 200);
  doc.text(`Owner Account: ${settings.ownerEmail || 'izhanali3335@gmail.com'}   |   Store Base: ${settings.currencyCode}`, margin, 86);

  y = 138;

  addParagraph(
    'Welcome to your POPRIX Storefront & Owner Operations Studio. Customer browsers never see any Owner controls. This guide explains how to access your private Owner Studio, update banners and images, manage products and stock, connect dropshippers, configure multi-country pricing, and connect your email.'
  );

  addSectionTitle('01', 'Private Owner Access (Hidden From Customers)');
  addBullet(
    'Private URL',
    'Public visitors see only the customer storefront (Men, Women, Juniors, Favorites, Bag, Checkout). Open /owner (or add #owner to your store URL) whenever you want to manage your business.'
  );
  addBullet(
    'Passcode Protection',
    'On your first visit to /owner, choose a private Owner Passcode (stored securely hashed on the server) or configure OWNER_PASSCODE in your hosting Secrets panel before sharing the store.'
  );
  addBullet(
    'Sign Out Anytime',
    'Use the "Lock Studio" button in the Owner sidebar before leaving a shared computer.'
  );

  addSectionTitle('02', 'Website Customizer (Banners, Images & Theme)');
  addBullet(
    'Upload Custom Images',
    'Open Website Customizer -> click "Upload Image" next to any Hero Slide, Category Strip card, Denim Banner, Mood Split, Footwear Banner, or Promo Banner. Files upload straight to your store server.'
  );
  addBullet(
    'Switch Accent Theme',
    'Pick between Monochrome Noir (#111111), Forest Emerald (#104934), or Atelier Espresso (#5C4033) and click "Publish Customizations Live".'
  );
  addBullet(
    'Show / Hide Sections',
    'Use the section checkboxes to toggle Category Strip, Denim Drop, Footwear, Community Lookbook, or Promo Banner without touching any code.'
  );

  addSectionTitle('03', 'Adding Products, Gallery Photos, Pricing & Stock');
  addBullet(
    'Dedicated Product Manager',
    'Go to Products & Pricing -> "+ Add Product". Enter Title, SKU, Department (Men / Women / Juniors / Accessories), Sub-Category (T-Shirts, Polos, Outerwear, Denim, Footwear, etc.), Fabric, Fit Profile, and Description.'
  );
  addBullet(
    'Per-Size Inventory',
    'Enter exact stock counts for XS, S, M, L, XL (or EU footwear sizes 40-44). Stock automatically deducts when customers place orders.'
  );
  addBullet(
    'Profit & Margin Calculator',
    'Enter Supplier Cost and Retail Price (or click +120% / +150% Markup) to preview net profit per piece in real time.'
  );

  addSectionTitle('04', 'Dropshipper Sync & Order Fulfillment');
  addBullet(
    'Connect Suppliers',
    'Open Dropshippers -> connect Spocket, CJ Dropshipping, Lahore Export Knitwear Hub, or add a custom supplier API endpoint with an automatic markup rule.'
  );
  addBullet(
    'One-Click Catalog Import',
    'Click "Import to Store" on any supplier item to publish it straight into your POPRIX storefront with automatic profit calculations.'
  );
  addBullet(
    'Order Routing',
    'Inspect customer COD, Card, and Wallet orders in the Orders tab and update fulfillment status (Pending -> Processing -> Sent to Dropshipper -> In Transit -> Delivered).'
  );

  addSectionTitle('05', 'Multi-Country Pricing & Email Integration');
  addBullet(
    'Header & Footer Country Switcher',
    'Shoppers can switch between Pakistan (PKR), UAE (AED), Saudi Arabia (SAR), UK (GBP), USA (USD), and Canada (CAD) from both the top navigation bar and footer. All prices convert automatically.'
  );
  addBullet(
    'Email & Newsletter Ready',
    'Open Store Settings to update your Owner Notification Email (currently set to ' +
      (settings.ownerEmail || 'izhanali3335@gmail.com') +
      ') and Support Email, toggle order alert preferences, and export collected customer newsletter emails as CSV.'
  );

  // Footer
  doc.setFontSize(8.5);
  doc.setTextColor(130, 130, 125);
  doc.text('POPRIX Atelier Operations Guide  ·  Generated directly from POPRIX Studio', margin, pageHeight - 28);

  return doc;
}

export function downloadPoprixOwnerGuidePdf(settings: StoreSettings): void {
  const doc = buildPoprixOwnerGuidePdf(settings);
  doc.save('POPRIX-Owner-User-Guide.pdf');
}
