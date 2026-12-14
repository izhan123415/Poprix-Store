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
  doc.setFillColor(37, 39, 32);
  doc.rect(0, 0, pageWidth, 108, 'F');
  doc.setTextColor(247, 245, 240);
  doc.setFont('helvetica', 'bold');
  doc.setFontSize(22);
  doc.text('AVOR', margin, 48);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(10);
  doc.text('OFFICIAL OWNER OPERATIONS & STOREFRONT PLAYBOOK', margin, 68);
  doc.setTextColor(165, 139, 101);
  doc.text(`Owner Account: ${settings.ownerEmail || 'Configured Owner Account'}   |   Store Base: ${settings.currencyCode}`, margin, 86);

  y = 138;

  addParagraph(
    'Welcome to your AVOR Storefront & Owner Operations Studio. Customer browsers never see any Owner controls. This handover playbook covers accessing your private /owner backend, editing banners and products, syncing Alibaba.com & Daraz.pk feeds, managing All-Pakistan orders, and activating live Gmail/Resend email delivery.'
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
    'Open Website Customizer -> click "Upload" next to Hero Campaign Slides, Top 6-Card Category Strip, Section Banners, or Gender Split cards, OR paste any hosted https:// image URL and click "Publish Customizations Live".'
  );
  addBullet(
    'Switch Accent Theme & Sections',
    'Choose Forest Emerald (#104934) or Jet Black (#000000), edit announcement copy or markdown banner text, and toggle homepage sections on/off without touching code.'
  );

  addSectionTitle('03', 'Products, Size Charts, Inventory & Pricing');
  addBullet(
    'Complete A-to-Z Product Editor',
    'Go to Products & Pricing -> "+ Add Product". Configure Title, SKU, Department, Sub-Category, Gender, Pricing, Colorways, Sizes & Per-Size Stock, Fabric, Fit, Care Protocol, and Custom Size Charts.'
  );
  addBullet(
    'Per-Size Inventory & Size Guide',
    'Apply 1-click Apparel, Denim, or Footwear size chart templates or add custom columns. Inventory deducts automatically on checkout across all Pakistan & international orders.'
  );

  addSectionTitle('04', 'Alibaba.com, Daraz.pk & Nationwide Pakistan Fulfillment');
  addBullet(
    'Connect Marketplaces & Suppliers',
    'Open Alibaba · Daraz · Sync to connect Alibaba.com Wholesale & Dropship, Daraz.pk Seller Center & Mall Sync, CJ Dropshipping, Spocket, or Pakistan National Express Hub (150+ cities).'
  );
  addBullet(
    'Link SKUs, Import & Export CSV',
    'Use "+ Link Product / SKU" to map custom Alibaba or Daraz items with automatic retail markup, click "Import to Store" to publish live, or click "Export Catalog CSV" for bulk Daraz/Shopify uploads.'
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

  // Footer
  doc.setFontSize(8.5);
  doc.setTextColor(130, 130, 125);
  doc.text('AVOR Atelier Handover Playbook  ·  Nationwide Pakistan & Global Operations', margin, pageHeight - 28);

  return doc;
}

export function downloadAvorOwnerGuidePdf(settings: StoreSettings): void {
  const doc = buildAvorOwnerGuidePdf(settings);
  doc.save('AVOR-Owner-User-Guide.pdf');
}
