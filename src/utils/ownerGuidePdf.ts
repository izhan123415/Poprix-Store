import { jsPDF } from 'jspdf';
import type { StoreSettings } from '../types/store';

export function buildAvorOwnerGuidePdf(settings: StoreSettings): jsPDF {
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
    doc.setTextColor(58, 44, 38);
    doc.text(`${num}. ${title}`, margin, y);
    y += 8;
    doc.setDrawColor(215, 194, 168);
    doc.line(margin, y, pageWidth - margin, y);
    y += 18;
  };

  const addBullet = (lead: string, body: string) => {
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(10);
    doc.setTextColor(139, 111, 99);
    const fullText = `${lead}: `;
    const lines = doc.splitTextToSize(`${fullText}${body}`, maxWidth - 14);
    ensureSpace(lines.length * 14 + 6);
    doc.text('•', margin + 2, y);
    doc.setTextColor(58, 44, 38);
    doc.text(lines, margin + 14, y);
    y += lines.length * 14 + 5;
  };

  const addParagraph = (text: string) => {
    doc.setFont('helvetica', 'normal');
    doc.setFontSize(10);
    doc.setTextColor(78, 62, 54);
    const lines = doc.splitTextToSize(text, maxWidth);
    ensureSpace(lines.length * 14 + 8);
    doc.text(lines, margin, y);
    y += lines.length * 14 + 8;
  };

  // Header Banner — Espresso Ink & Champagne Beige
  doc.setFillColor(58, 44, 38);
  doc.rect(0, 0, pageWidth, 108, 'F');
  doc.setTextColor(249, 247, 243);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text("AVOR WOMEN'S FASHION", margin, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('OFFICIAL OWNER OPERATIONS & STOREFRONT PLAYBOOK', margin, 68);
  doc.setTextColor(217, 167, 167);
  doc.text(
    `Owner Account: ${settings.ownerEmail || 'Configured Owner Account'}   |   Store Base: ${settings.currencyCode}`,
    margin,
    86
  );

  y = 138;

  addParagraph(
    "Welcome to your AVOR Women's Fashion Storefront & Owner Operations Studio. Customer browsers never see any Owner controls. This handover playbook covers accessing your private /owner backend, updating hero & collection banners, managing Stitched Pret & Unstitched 2-Pc / 3-Pc suits, syncing Daraz.pk & Alibaba feeds, and verifying live Gmail/Resend alerts."
  );

  addSectionTitle('01', 'Private Owner Backend Handover & Login');
  addBullet(
    'Private Backend URL',
    'Public visitors see only the storefront. Open /owner or /#owner at the end of your website URL (for example https://your-domain.com/owner) to enter the Owner Gate.'
  );
  addBullet(
    'Two-Factor Owner Gate & Vercel Env Vars',
    'Public self-registration is locked in production. Set OWNER_EMAIL (avorclo252@gmail.com), OWNER_PASSCODE (min 10 chars, mixed case + number + symbol), and OWNER_SESSION_SECRET in Vercel Environment Variables and redeploy.'
  );
  addBullet(
    'Sign Out Anytime',
    'Always click "Lock Studio" in the Owner sidebar when finished on any shared browser or device.'
  );

  addSectionTitle('02', 'Website Customizer (Banners, Photos & Theme)');
  addBullet(
    'Edit Banners & Homepage Photos',
    'Open Website Customizer -> click "Upload" next to Hero Campaign Slides, Top 6-Card Category Strip, or Section Banners (Stitched / Unstitched / Dupattas), OR paste any hosted https:// image URL and publish live.'
  );
  addBullet(
    'Brand Palette & Sections',
    'Switch between Taupe Brown (#8B6F63), Espresso Ink (#3A2C26), Blush Pink (#D9A7A7), and Champagne Beige (#D7C2A8), edit announcement copy or markdown banner text, and toggle homepage sections without touching code.'
  );

  addSectionTitle('03', 'Stitched Pret & Unstitched Suit Catalog');
  addBullet(
    'Complete A-to-Z Dress & Suit Editor',
    'Go to Products & Pricing -> "+ Add Product". Configure Title, SKU, Department (Stitched, Unstitched, Luxury Pret, Formals), Pricing, Colorways, Sizes & Per-Size Stock, Fabric, Fit, Care Protocol, and Custom Size / Yardage Charts.'
  );
  addBullet(
    '1-Click Stitched & Unstitched Templates',
    'Apply Women Stitched Kameez/Trouser (XS–XL) or Unstitched 3-Piece / 2-Piece Fabric Yardage (Shirt 3.0m, Trouser 2.5m, Dupatta 2.5m) presets cleanly. Inventory deducts automatically on checkout.'
  );

  addSectionTitle('04', 'Alibaba.com, Daraz.pk & Nationwide Pakistan Fulfillment');
  addBullet(
    'Connect Marketplaces & Boutiques',
    "Open Alibaba · Daraz · Sync to connect Daraz.pk Women's Fashion Seller Center, Alibaba Luxury Silk & Pret Sourcing, CJ Women's Boutique Global, or Pakistan National Women's Atelier Hub (150+ cities)."
  );
  addBullet(
    'Link SKUs, Import & Export CSV',
    'Use "+ Link Product / SKU" to map custom supplier suits with automatic retail markup, click "Import to Store" to publish live, or click "Export Catalog CSV" for bulk uploads.'
  );
  addBullet(
    'All-Pakistan COD & Express Orders',
    'Orders from Karachi, Lahore, Islamabad, Rawalpindi, Faisalabad, Multan, Peshawar, Quetta & 150+ cities flow into the Orders tab with instant profit tracking and status updates.'
  );

  addSectionTitle('05', 'Live Email Alerts & Customer Receipts (' + (settings.ownerEmail || 'avorclo252@gmail.com') + ')');
  addBullet(
    'Activation Checklist (Vercel & Secrets)',
    'Set SMTP_USER=avorclo252@gmail.com, SMTP_PASS=<16-char Google App Password>, and OWNER_EMAIL=avorclo252@gmail.com (or RESEND_API_KEY) in Server Environment Variables and redeploy.'
  );
  addBullet(
    'Test & Resend Any Order',
    'Open Store & Email to inspect environment readiness, preview the HTML Customer Receipt and Owner Alert, click "Send Sample Order Email", or click "Send / Resend" next to any order in the Orders tab.'
  );

  doc.setFontSize(8.5);
  doc.setTextColor(139, 111, 99);
  doc.text(
    "AVOR Women's Fashion Handover Playbook  ·  Nationwide Pakistan & Global Operations",
    margin,
    pageHeight - 28
  );

  return doc;
}

export function downloadAvorOwnerGuidePdf(settings: StoreSettings): void {
  const doc = buildAvorOwnerGuidePdf(settings);
  doc.save('AVOR-Owner-User-Guide.pdf');
}
