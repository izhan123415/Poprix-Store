import nodemailer from 'nodemailer';
import type { Order, StoreSettings } from '../src/types/store';
import { formatMoney } from '../src/utils/commerce';

export const STORE_DEFAULT_EMAIL = 'avorclo252@gmail.com';

export interface EmailDeliveryResult {
  sent: boolean;
  provider: 'gmail_smtp' | 'custom_smtp' | 'resend' | 'none';
  error?: string;
}

export interface OrderEmailDispatchSummary {
  configured: boolean;
  provider: 'gmail_smtp' | 'custom_smtp' | 'resend' | 'none';
  ownerEmail: string;
  customerEmailSent: boolean;
  ownerEmailSent: boolean;
  error?: string;
}

export interface EmailTemplatePayload {
  subject: string;
  html: string;
  text: string;
}

export function escapeHtml(value: unknown): string {
  const str = String(value ?? '');
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function isValidEmailAddress(val: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val);
}

export function resolveStoreOwnerEmail(settings?: Partial<StoreSettings>): string {
  const envEmail = (process.env.OWNER_EMAIL || '').trim();
  if (isValidEmailAddress(envEmail) && envEmail.toLowerCase() !== 'izhanali3335@gmail.com') {
    return envEmail;
  }
  const configured = (settings?.ownerEmail || '').trim();
  if (isValidEmailAddress(configured) && configured.toLowerCase() !== 'izhanali3335@gmail.com') {
    return configured;
  }
  return STORE_DEFAULT_EMAIL;
}

export function resolveStoreSupportEmail(settings?: Partial<StoreSettings>): string {
  const configured = (settings?.supportEmail || '').trim();
  if (
    isValidEmailAddress(configured) &&
    configured.toLowerCase() !== 'support@avor.store' &&
    configured.toLowerCase() !== 'concierge@avor.store'
  ) {
    return configured;
  }
  return resolveStoreOwnerEmail(settings);
}

export function sanitizeColorHex(hex?: string): string {
  const cleaned = String(hex || '').trim();
  return /^#[0-9a-fA-F]{3,8}$/.test(cleaned) ? cleaned : '#3A2C26';
}

function getConfiguredSmtpUser(): string {
  return (
    process.env.SMTP_USER ||
    process.env.GMAIL_USER ||
    process.env.EMAIL_USER ||
    process.env.MAIL_USER ||
    ''
  ).trim();
}

function getConfiguredSmtpPass(): string {
  return (
    process.env.SMTP_PASS ||
    process.env.GMAIL_APP_PASSWORD ||
    process.env.GMAIL_PASS ||
    process.env.EMAIL_PASS ||
    process.env.MAIL_PASS ||
    process.env.SMTP_PASSWORD ||
    ''
  ).trim();
}

function getConfiguredResendKey(): string {
  return (process.env.RESEND_API_KEY || process.env.RESEND_KEY || '').trim();
}

export function normalizeSmtpPass(raw: string, provider: 'gmail_smtp' | 'custom_smtp'): string {
  const trimmed = raw.trim();
  const host = (process.env.SMTP_HOST || '').trim().toLowerCase();
  // Google displays 16-character Gmail App Passwords in four 4-char groups separated by spaces
  return provider === 'gmail_smtp' || host.includes('gmail')
    ? trimmed.replace(/\s+/g, '')
    : trimmed;
}

export function resolveResendFromAddress(supportEmail: string): string {
  const customFrom = (process.env.SMTP_FROM || '').trim();
  if (customFrom && !/@gmail\.com\b/i.test(customFrom)) {
    return customFrom;
  }
  return `AVOR Atelier <onboarding@resend.dev>`;
}

export function getEmailTransportStatus(): {
  configured: boolean;
  provider: 'gmail_smtp' | 'custom_smtp' | 'resend' | 'none';
  senderAddress: string;
  diagnostic: string;
  envChecks: {
    hasOwnerEmail: boolean;
    hasSmtpUser: boolean;
    hasSmtpPass: boolean;
    hasSmtpHost: boolean;
    hasResendKey: boolean;
  };
} {
  const resendKey = getConfiguredResendKey();
  const smtpHost = (process.env.SMTP_HOST || '').trim();
  const explicitSmtpUser = getConfiguredSmtpUser();
  const smtpUser = explicitSmtpUser || STORE_DEFAULT_EMAIL;
  const smtpPass = getConfiguredSmtpPass();
  const smtpFrom = (process.env.SMTP_FROM || '').trim() || `AVOR Atelier <${smtpUser}>`;

  const envChecks = {
    hasOwnerEmail: isValidEmailAddress((process.env.OWNER_EMAIL || '').trim()),
    hasSmtpUser: Boolean(explicitSmtpUser),
    hasSmtpPass: Boolean(smtpPass),
    hasSmtpHost: Boolean(smtpHost),
    hasResendKey: Boolean(resendKey),
  };

  if (smtpHost && smtpPass) {
    return {
      configured: true,
      provider: 'custom_smtp',
      senderAddress: smtpFrom,
      diagnostic: `Custom SMTP ready (${smtpHost}) for ${smtpUser}`,
      envChecks,
    };
  }
  if (smtpPass) {
    const normalized = normalizeSmtpPass(smtpPass, 'gmail_smtp');
    const looksLikeAppPass = normalized.length >= 16;
    return {
      configured: true,
      provider: 'gmail_smtp',
      senderAddress: smtpFrom,
      diagnostic: looksLikeAppPass
        ? `Gmail SMTP configured for ${smtpUser}`
        : `Gmail SMTP configured for ${smtpUser} (note: standard Google App Passwords are 16 characters)`,
      envChecks,
    };
  }
  if (resendKey) {
    return {
      configured: true,
      provider: 'resend',
      senderAddress: resolveResendFromAddress(STORE_DEFAULT_EMAIL),
      diagnostic: 'Resend API configured for live transactional delivery',
      envChecks,
    };
  }
  return {
    configured: false,
    provider: 'none',
    senderAddress: smtpFrom,
    diagnostic:
      'Add SMTP_USER (avorclo252@gmail.com) and SMTP_PASS (16-char Google App Password) — or RESEND_API_KEY — in Server Environment Variables.',
    envChecks,
  };
}

function wrapAtelierLayout(opts: {
  eyebrow: string;
  heading: string;
  lead: string;
  bodyHtml: string;
  supportEmail: string;
  footerNote?: string;
}): string {
  const safeEyebrow = escapeHtml(opts.eyebrow);
  const safeHeading = escapeHtml(opts.heading);
  const safeLead = escapeHtml(opts.lead);
  const safeSupport = escapeHtml(opts.supportEmail);
  const safeFooterNote = escapeHtml(
    opts.footerNote ||
      "Dispatched from AVOR Women's Fashion Atelier · Client Concierge exclusively via email."
  );

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeHeading}</title>
</head>
<body style="margin:0;padding:0;background-color:#F9F7F3;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#3A2C26;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;padding:32px 14px;">
    <tr>
      <td align="center">
        <table role="presentation" width="600" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;width:100%;background-color:#ffffff;border:1px solid #D7C2A8;">
          <!-- Header -->
          <tr>
            <td style="background-color:#3A2C26;padding:28px 32px;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0">
                <tr>
                  <td align="left" style="color:#F9F7F3;font-size:24px;font-weight:700;letter-spacing:0.26em;font-family:Georgia,'Times New Roman',serif;">
                    AVOR <span style="display:block;font-size:9px;letter-spacing:0.3em;font-weight:500;color:#D9A7A7;margin-top:4px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',sans-serif;">WOMEN&rsquo;S FASHION</span>
                  </td>
                  <td align="right" style="vertical-align:middle;">
                    <span style="display:inline-block;background-color:#8B6F63;color:#F9F7F3;font-size:10px;font-weight:700;letter-spacing:0.16em;text-transform:uppercase;padding:6px 12px;">
                      ${safeEyebrow}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Hero Intro -->
          <tr>
            <td style="padding:36px 32px 24px 32px;">
              <h1 style="margin:0 0 12px 0;font-size:26px;line-height:1.25;font-weight:600;color:#3A2C26;letter-spacing:-0.01em;font-family:Georgia,'Times New Roman',serif;">
                ${safeHeading}
              </h1>
              <p style="margin:0;font-size:14px;line-height:1.65;color:#5A4A42;">
                ${safeLead}
              </p>
            </td>
          </tr>

          <!-- Main Body -->
          <tr>
            <td style="padding:0 32px 32px 32px;">
              ${opts.bodyHtml}
            </td>
          </tr>

          <!-- Concierge Footer -->
          <tr>
            <td style="background-color:#3A2C26;padding:26px 32px;color:#F9F7F3;">
              <p style="margin:0 0 8px 0;font-size:12px;line-height:1.6;color:#D7C2A8;">
                Questions regarding stitched sizing, unstitched fabric cuts, delivery, or your order? Write directly to our atelier concierge:
              </p>
              <p style="margin:0 0 14px 0;font-size:13px;font-weight:600;">
                <a href="mailto:${safeSupport}" style="color:#F9F7F3;text-decoration:underline;">${safeSupport}</a>
              </p>
              <p style="margin:0;font-size:11px;line-height:1.5;color:#C2ACA0;">
                ${safeFooterNote}
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>`;
}

function formatPaymentLabel(method: Order['paymentMethod']): string {
  if (method === 'cod') return 'Cash on Delivery (COD)';
  if (method === 'bank_transfer') return 'Direct Bank Transfer (IBAN / Raast)';
  if (method === 'card') return 'Credit / Debit Card';
  return 'Digital Wallet';
}

function buildBankTransferSummaryHtml(order: Order, settings: StoreSettings): string {
  if (order.paymentMethod !== 'bank_transfer') return '';
  const bank = settings.bankAccount;
  const hasBankInfo = Boolean(bank && (bank.iban?.trim() || bank.accountNumber?.trim()));
  if (!hasBankInfo && !order.paymentReference) return '';

  return `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#EFE7DA;border:1px solid #D7C2A8;padding:16px 20px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#3A2C26;">
            Direct Bank Transfer / IBAN Details
          </p>
          ${
            bank?.bankName
              ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;"><strong>Bank:</strong> ${escapeHtml(
                  bank.bankName
                )}</p>`
              : ''
          }
          ${
            bank?.accountTitle
              ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;"><strong>Account Title:</strong> ${escapeHtml(
                  bank.accountTitle
                )}</p>`
              : ''
          }
          ${
            bank?.accountNumber
              ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;font-family:monospace;"><strong>Account No:</strong> ${escapeHtml(
                  bank.accountNumber
                )}</p>`
              : ''
          }
          ${
            bank?.iban
              ? `<p style="margin:0 0 3px 0;font-size:13px;color:#3A2C26;font-family:monospace;"><strong>IBAN:</strong> ${escapeHtml(
                  bank.iban
                )}</p>`
              : ''
          }
          ${
            order.paymentReference
              ? `<p style="margin:6px 0 0 0;font-size:12px;color:#8B6F63;"><strong>Submitted Transaction Reference:</strong> ${escapeHtml(
                  order.paymentReference
                )}</p>`
              : ''
          }
        </td>
      </tr>
    </table>`;
}

export function buildCustomerOrderEmail(
  order: Order,
  settings: StoreSettings
): EmailTemplatePayload {
  const supportEmail = resolveStoreSupportEmail(settings);
  const symbol = settings.currencySymbol || 'Rs. ';
  const code = settings.currencyCode || 'PKR';

  const itemsRowsHtml = order.items
    .map((item) => {
      const lineTotal = formatMoney(item.price * item.quantity, symbol, code);
      const swatch = sanitizeColorHex(item.colorHex);
      return `
      <tr>
        <td style="padding:14px 0;border-bottom:1px solid #EFEAE2;">
          <p style="margin:0 0 5px 0;font-size:13px;font-weight:600;color:#3A2C26;letter-spacing:0.01em;">${escapeHtml(item.title)}</p>
          <p style="margin:0;font-size:12px;color:#6E5A51;">
            <span style="display:inline-block;width:9px;height:9px;border-radius:999px;background-color:${swatch};vertical-align:middle;margin-right:6px;"></span>
            ${escapeHtml(item.colorName)} &middot; ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)} &middot; <span style="font-family:monospace;font-size:11px;color:#8B6F63;">${escapeHtml(item.sku)}</span>
          </p>
        </td>
        <td align="right" style="padding:14px 0;border-bottom:1px solid #EFEAE2;font-size:13px;font-weight:600;color:#3A2C26;white-space:nowrap;">
          ${escapeHtml(lineTotal)}
        </td>
      </tr>`;
    })
    .join('');

  const shippingLabel =
    order.shippingFee === 0 ? 'Complimentary' : formatMoney(order.shippingFee, symbol, code);
  const discountHtml =
    order.discountAmount > 0
      ? `<tr>
          <td style="padding:5px 0;font-size:13px;color:#8B6F63;">Promo (${escapeHtml(order.discountCode || settings.promoCode)})</td>
          <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#8B6F63;">-${escapeHtml(
            formatMoney(order.discountAmount, symbol, code)
          )}</td>
        </tr>`
      : '';

  const locationLine = [
    order.customer.city,
    order.customer.postalCode,
    order.customer.country,
  ]
    .filter((v) => Boolean(v && v.trim()))
    .map(escapeHtml)
    .join(', ');

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:20px 22px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
            Order Reference
          </p>
          <p style="margin:0;font-size:20px;font-weight:700;color:#3A2C26;font-family:monospace;">
            #${escapeHtml(order.orderNumber)}
          </p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#6E5A51;">
            Payment: ${escapeHtml(formatPaymentLabel(order.paymentMethod))}${
              order.paymentReference
                ? ` &middot; Ref: ${escapeHtml(order.paymentReference)}`
                : ''
            } &middot; Estimated Delivery: 2&ndash;4 Working Days
          </p>
        </td>
      </tr>
    </table>
    ${buildBankTransferSummaryHtml(order, settings)}

    <!-- Atelier Fulfillment Progress -->
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;background-color:#FBF9F6;padding:14px 16px;">
      <tr>
        <td width="33%" style="font-size:11px;font-weight:700;color:#8B6F63;">&#10003; Order Placed</td>
        <td width="34%" align="center" style="font-size:11px;font-weight:600;color:#3A2C26;">Atelier Inspection</td>
        <td width="33%" align="right" style="font-size:11px;color:#8B6F63;">Express Dispatch</td>
      </tr>
      <tr>
        <td colspan="3" style="padding-top:8px;">
          <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#EAE2D6;height:3px;">
            <tr>
              <td width="40%" style="background-color:#D9A7A7;height:3px;"></td>
              <td width="60%" style="height:3px;"></td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <p style="margin:0 0 10px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#3A2C26;">
      Suits &amp; Ensembles Selected
    </p>
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:20px;">
      ${itemsRowsHtml}
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;padding:16px 20px;margin-bottom:24px;">
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#6E5A51;">Subtotal</td>
        <td align="right" style="padding:5px 0;font-size:13px;color:#3A2C26;">${escapeHtml(
          formatMoney(order.subtotal, symbol, code)
        )}</td>
      </tr>
      ${discountHtml}
      <tr>
        <td style="padding:5px 0;font-size:13px;color:#6E5A51;">Express Delivery</td>
        <td align="right" style="padding:5px 0;font-size:13px;font-weight:600;color:#8B6F63;">${escapeHtml(
          shippingLabel
        )}</td>
      </tr>
      <tr>
        <td style="padding:12px 0 0 0;border-top:1px solid #D7C2A8;font-size:15px;font-weight:700;color:#3A2C26;">Total</td>
        <td align="right" style="padding:12px 0 0 0;border-top:1px solid #D7C2A8;font-size:16px;font-weight:700;color:#3A2C26;">${escapeHtml(
          formatMoney(order.total, symbol, code)
        )}</td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:24px;">
      <tr>
        <td style="padding:16px 20px;background-color:#F9F7F3;">
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
            Delivery Destination
          </p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(
            order.customer.fullName
          )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">${escapeHtml(
            order.customer.address
          )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">${locationLine}</p>
          <p style="margin:6px 0 0 0;font-size:12px;color:#8B6F63;">Order Updates Email: ${escapeHtml(
            order.customer.email
          )}</p>
        </td>
      </tr>
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#8B6F63;padding:13px 26px;">
          <a href="mailto:${escapeHtml(supportEmail)}?subject=Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#F9F7F3;font-size:12px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;text-decoration:none;display:inline-block;">
            Reply to AVOR Concierge
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = wrapAtelierLayout({
    eyebrow: 'Order Confirmed',
    heading: `Thank you for your order, ${order.customer.fullName}.`,
    lead: "We sincerely appreciate your patronage. Your selected AVOR women's ensembles have been reserved and queued for atelier inspection and express dispatch. Dispatch details will arrive here via email.",
    bodyHtml,
    supportEmail,
  });

  const textItems = order.items
    .map(
      (i) =>
        `- ${i.quantity}x ${i.title} (${i.colorName}, Size ${i.size}): ${formatMoney(
          i.price * i.quantity,
          symbol,
          code
        )}`
    )
    .join('\n');

  const text = [
    `AVOR — Order #${order.orderNumber} Confirmed`,
    ``,
    `Thank you for your order, ${order.customer.fullName}.`,
    `Your pieces are queued for atelier dispatch (2-4 working days).`,
    ``,
    `Items:`,
    textItems,
    ``,
    `Total: ${formatMoney(order.total, symbol, code)} (${formatPaymentLabel(order.paymentMethod)})`,
    `Delivery: ${order.customer.address}, ${order.customer.city}, ${order.customer.country}`,
    ``,
    `Client Concierge: ${supportEmail}`,
  ].join('\n');

  return {
    subject: `Thank you for your AVOR order — #${order.orderNumber}`,
    html,
    text,
  };
}

export function buildOwnerOrderEmail(
  order: Order,
  settings: StoreSettings
): EmailTemplatePayload {
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const symbol = settings.currencySymbol || 'Rs. ';
  const code = settings.currencyCode || 'PKR';

  const itemRows = order.items
    .map(
      (item) => `
      <tr>
        <td style="padding:10px 0;border-bottom:1px solid #EFEAE2;font-size:13px;color:#3A2C26;">
          <strong>${escapeHtml(item.title)}</strong><br />
          <span style="font-size:11px;color:#6E5A51;">SKU: ${escapeHtml(item.sku)} &middot; ${escapeHtml(
        item.colorName
      )} &middot; ${escapeHtml(item.size)} &middot; Qty ${escapeHtml(item.quantity)}</span>
        </td>
        <td align="right" style="padding:10px 0;border-bottom:1px solid #EFEAE2;font-size:13px;font-weight:600;color:#3A2C26;white-space:nowrap;">
          ${escapeHtml(formatMoney(item.price * item.quantity, symbol, code))}
        </td>
      </tr>`
    )
    .join('');

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#3A2C26;color:#F9F7F3;padding:18px 20px;margin-bottom:22px;">
      <tr>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Order Total</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#F9F7F3;">${escapeHtml(
            formatMoney(order.total, symbol, code)
          )}</p>
        </td>
        <td width="33%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Gross Profit</p>
          <p style="margin:0;font-size:18px;font-weight:700;color:#D9A7A7;">${escapeHtml(
            formatMoney(order.grossProfit, symbol, code)
          )}</p>
        </td>
        <td width="34%">
          <p style="margin:0 0 4px 0;font-size:10px;text-transform:uppercase;letter-spacing:0.14em;color:#D7C2A8;">Payment</p>
          <p style="margin:0;font-size:13px;font-weight:700;color:#F9F7F3;">${escapeHtml(
            formatPaymentLabel(order.paymentMethod)
          )}</p>
          ${
            order.paymentReference
              ? `<p style="margin:4px 0 0 0;font-size:11px;color:#D7C2A8;font-family:monospace;">Ref: ${escapeHtml(
                  order.paymentReference
                )}</p>`
              : ''
          }
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:16px 20px;margin-bottom:22px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.14em;color:#8B6F63;">Customer &amp; Delivery Destination</p>
          <p style="margin:0 0 3px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(
            order.customer.fullName
          )}</p>
          <p style="margin:0 0 3px 0;font-size:13px;color:#5A4A42;">Email: <a href="mailto:${escapeHtml(
            order.customer.email
          )}" style="color:#8B6F63;font-weight:600;">${escapeHtml(order.customer.email)}</a></p>
          <p style="margin:0;font-size:13px;color:#5A4A42;">
            ${escapeHtml(order.customer.address)}, ${escapeHtml(order.customer.city)}${
    order.customer.postalCode ? `, ${escapeHtml(order.customer.postalCode)}` : ''
  }, ${escapeHtml(order.customer.country)}
          </p>
        </td>
      </tr>
    </table>

    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="margin-bottom:22px;">
      ${itemRows}
    </table>

    <table role="presentation" cellspacing="0" cellpadding="0" border="0">
      <tr>
        <td style="background-color:#3A2C26;padding:12px 22px;">
          <a href="mailto:${escapeHtml(order.customer.email)}?subject=Your%20AVOR%20Order%20%23${encodeURIComponent(
    order.orderNumber
  )}" style="color:#F9F7F3;font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;text-decoration:none;">
            Email Customer Directly
          </a>
        </td>
      </tr>
    </table>
  `;

  const html = wrapAtelierLayout({
    eyebrow: 'New Store Order',
    heading: `Order #${order.orderNumber} Received`,
    lead: `A new customer order was just completed on AVOR Women's Fashion for ${formatMoney(
      order.total,
      symbol,
      code
    )}. Reply directly to this email to message ${order.customer.fullName}.`,
    bodyHtml,
    supportEmail: ownerEmail,
    footerNote: `Routed to AVOR Owner Inbox (${ownerEmail}) · Fulfillment Status: ${order.fulfillmentStatus.replace(
      /_/g,
      ' '
    )}`,
  });

  const text = [
    `New AVOR Order #${order.orderNumber}`,
    `Total: ${formatMoney(order.total, symbol, code)} | Profit: ${formatMoney(
      order.grossProfit,
      symbol,
      code
    )}`,
    `Customer: ${order.customer.fullName} <${order.customer.email}>`,
    `Ship To: ${order.customer.address}, ${order.customer.city}, ${order.customer.country}`,
    `Items: ${order.items.map((i) => `${i.quantity}x ${i.title} (${i.size})`).join(', ')}`,
  ].join('\n');

  return {
    subject: `New AVOR Order #${order.orderNumber} — ${formatMoney(order.total, symbol, code)} (${
      order.customer.city
    })`,
    html,
    text,
  };
}

export function buildContactInquiryOwnerEmail(
  payload: { name: string; email: string; subject?: string; orderNumber?: string; message: string },
  settings: StoreSettings
): EmailTemplatePayload {
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;margin-bottom:20px;">
      <tr>
        <td>
          <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">Client Details</p>
          <p style="margin:0 0 4px 0;font-size:13px;font-weight:600;color:#3A2C26;">${escapeHtml(payload.name)}</p>
          <p style="margin:0 0 4px 0;font-size:13px;color:#8B6F63;">${escapeHtml(payload.email)}</p>
          ${
            payload.orderNumber
              ? `<p style="margin:4px 0 0 0;font-size:12px;color:#5A4A42;">Order Reference: #${escapeHtml(
                  payload.orderNumber
                )}</p>`
              : ''
          }
        </td>
      </tr>
    </table>
    <div style="background-color:#FBF9F6;padding:18px 20px;font-size:14px;line-height:1.65;color:#3A2C26;white-space:pre-wrap;">${escapeHtml(
      payload.message
    )}</div>
  `;

  return {
    subject: `[AVOR Inquiry] ${payload.subject?.trim() || 'Client Concierge Message'} — ${payload.name}`,
    html: wrapAtelierLayout({
      eyebrow: 'Client Inquiry',
      heading: `New message from ${payload.name}`,
      lead: "A client submitted a concierge inquiry from the AVOR Women's Fashion storefront. Hit reply to respond directly via email.",
      bodyHtml,
      supportEmail: ownerEmail,
    }),
    text: `New AVOR Inquiry from ${payload.name} (${payload.email})\n\n${payload.message}`,
  };
}

export function buildContactInquiryCustomerEmail(
  payload: { name: string; email: string; subject?: string; orderNumber?: string; message: string },
  settings: StoreSettings
): EmailTemplatePayload {
  const supportEmail = resolveStoreSupportEmail(settings);
  const bodyHtml = `
    <div style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;margin-bottom:18px;">
      <p style="margin:0 0 6px 0;font-size:11px;font-weight:700;letter-spacing:0.14em;text-transform:uppercase;color:#8B6F63;">
        Your Message Summary
      </p>
      <p style="margin:0;font-size:13px;line-height:1.6;color:#3A2C26;">
        ${escapeHtml(payload.message)}
      </p>
    </div>
    <p style="margin:0;font-size:13px;line-height:1.6;color:#5A4A42;">
      Our client care desk responds to all inquiries within 4 business hours (Monday–Saturday).
    </p>
  `;

  return {
    subject: 'Thank you for contacting AVOR Atelier',
    html: wrapAtelierLayout({
      eyebrow: 'Message Received',
      heading: `Thank you, ${payload.name}.`,
      lead: `We have received your concierge note and routed it to ${supportEmail}. A member of our team will reply to you shortly.`,
      bodyHtml,
      supportEmail,
    }),
    text: `Thank you for contacting AVOR, ${payload.name}. Our team at ${supportEmail} has received your message and will reply shortly.`,
  };
}

export function buildNewsletterWelcomeEmail(
  subscriberEmail: string,
  settings: StoreSettings
): EmailTemplatePayload {
  const supportEmail = resolveStoreSupportEmail(settings);
  const promoCode = (settings.promoCode || 'AVOR10').trim().toUpperCase();
  const discountPct = settings.promoDiscountPercent || 10;

  const bodyHtml = `
    <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background-color:#3A2C26;color:#F9F7F3;padding:22px 24px;margin-bottom:22px;">
      <tr>
        <td align="center">
          <p style="margin:0 0 6px 0;font-size:10px;letter-spacing:0.2em;text-transform:uppercase;color:#D7C2A8;">
            Private Client Privilege
          </p>
          <p style="margin:0 0 6px 0;font-size:24px;font-weight:700;letter-spacing:0.16em;color:#F9F7F3;">
            ${escapeHtml(promoCode)}
          </p>
          <p style="margin:0;font-size:12px;color:#D9A7A7;">
            Enjoy ${escapeHtml(discountPct)}% off your first AVOR stitched or unstitched selection at checkout
          </p>
        </td>
      </tr>
    </table>
    <p style="margin:0;font-size:13px;line-height:1.65;color:#5A4A42;">
      Registered email: <strong>${escapeHtml(subscriberEmail)}</strong>. You will receive private previews of festive luxury pret drops, embroidered three-piece lawn editions, and seasonal releases.
    </p>
  `;

  return {
    subject: `Welcome to AVOR Women's Fashion — ${discountPct}% Privilege Inside`,
    html: wrapAtelierLayout({
      eyebrow: 'Private Circle',
      heading: 'Thank you for joining AVOR.',
      lead: "Welcome to our women's fashion house. Your email is confirmed for early access to stitched couture and unstitched seasonal releases.",
      bodyHtml,
      supportEmail,
    }),
    text: `Thank you for joining AVOR Women's Fashion (${subscriberEmail}). Use code ${promoCode} for ${discountPct}% off at checkout. Support: ${supportEmail}`,
  };
}

export function buildTestEmail(recipient: string, settings: StoreSettings): EmailTemplatePayload {
  const bodyHtml = `
    <div style="background-color:#F9F7F3;border:1px solid #D7C2A8;padding:18px 20px;font-size:13px;line-height:1.65;color:#3A2C26;">
      <p style="margin:0 0 8px 0;"><strong>Store Inbox:</strong> ${escapeHtml(recipient)}</p>
      <p style="margin:0 0 8px 0;"><strong>Order Alerts:</strong> ${
        settings.orderAlertsEnabled ? 'Enabled' : 'Paused'
      }</p>
      <p style="margin:0;">Customer thank-you receipts and owner order notifications are live and styled in the AVOR Women's Fashion template.</p>
    </div>
  `;

  return {
    subject: 'AVOR Email Integration Active — Test Confirmation',
    html: wrapAtelierLayout({
      eyebrow: 'Verified Active',
      heading: 'AVOR Email Routing Connected.',
      lead: 'This test confirms your storefront can deliver designed HTML thank-you emails to customers and instant order notifications to your inbox.',
      bodyHtml,
      supportEmail: recipient,
    }),
    text: `AVOR Email Integration Active for ${recipient}.`,
  };
}

function formatFriendlyMailerError(rawMsg: string): string {
  const lower = rawMsg.toLowerCase();
  if (lower.includes('invalid login') || lower.includes('username and password not accepted') || lower.includes('535')) {
    return 'Gmail authentication failed. Enable 2-Step Verification on avorclo252@gmail.com and use a 16-character Google App Password as SMTP_PASS (not your regular Gmail login password).';
  }
  if (lower.includes('only send testing emails to your own email address') || lower.includes('verify a domain')) {
    return 'Resend test mode only sends to your Resend account email. Verify avorclo.store in Resend → Domains (and set SMTP_FROM) or switch to Gmail SMTP_PASS.';
  }
  if (lower.includes('econnrefused') || lower.includes('etimedout') || lower.includes('timeout')) {
    return 'Could not reach SMTP mail server (timeout/connection refused). Verify SMTP_HOST/SMTP_PORT or try RESEND_API_KEY.';
  }
  return rawMsg;
}

interface OutboundEmailItem {
  to: string;
  subject: string;
  html: string;
  text: string;
  replyTo?: string;
}

function createSmtpTransporter(
  provider: 'gmail_smtp' | 'custom_smtp',
  portOverride?: number
) {
  const smtpUser = getConfiguredSmtpUser() || STORE_DEFAULT_EMAIL;
  const rawPass = getConfiguredSmtpPass();
  const smtpPass = normalizeSmtpPass(rawPass, provider);

  if (provider === 'custom_smtp') {
    const smtpHost = (process.env.SMTP_HOST || '').trim();
    const smtpPort = portOverride ?? Number(process.env.SMTP_PORT || 465);
    return nodemailer.createTransport({
      host: smtpHost,
      port: smtpPort,
      secure: smtpPort === 465,
      requireTLS: smtpPort === 587,
      auth: { user: smtpUser, pass: smtpPass },
      connectionTimeout: 3500,
      greetingTimeout: 3500,
      socketTimeout: 5000,
    });
  }

  const gmailPort = portOverride ?? Number(process.env.SMTP_PORT || 465);
  return nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: gmailPort,
    secure: gmailPort === 465,
    requireTLS: gmailPort !== 465,
    auth: { user: smtpUser, pass: smtpPass },
    connectionTimeout: 3500,
    greetingTimeout: 3500,
    socketTimeout: 5000,
  });
}

async function sendViaResend(item: OutboundEmailItem, fromAddress: string): Promise<EmailDeliveryResult> {
  const resendKey = getConfiguredResendKey();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 4500);
  try {
    const res = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${resendKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: fromAddress,
        to: [item.to],
        reply_to: item.replyTo || STORE_DEFAULT_EMAIL,
        subject: item.subject,
        html: item.html,
        text: item.text,
      }),
      signal: ctrl.signal,
    });
    if (!res.ok) {
      const msg = await res.text().catch(() => `HTTP ${res.status}`);
      return { sent: false, provider: 'resend', error: formatFriendlyMailerError(msg) };
    }
    return { sent: true, provider: 'resend' };
  } catch (err) {
    return {
      sent: false,
      provider: 'resend',
      error: formatFriendlyMailerError(err instanceof Error ? err.message : 'Resend delivery error'),
    };
  } finally {
    clearTimeout(timer);
  }
}

async function sendSmtpBatch(items: OutboundEmailItem[]): Promise<EmailDeliveryResult[]> {
  const status = getEmailTransportStatus();
  if (!status.configured) {
    return items.map(() => ({
      sent: false,
      provider: 'none',
      error: status.diagnostic,
    }));
  }

  if (status.provider === 'resend') {
    return Promise.all(items.map((item) => sendViaResend(item, status.senderAddress)));
  }

  const smtpUser = getConfiguredSmtpUser() || STORE_DEFAULT_EMAIL;
  const fromHeader = (process.env.SMTP_FROM || '').trim() || `AVOR Atelier <${smtpUser}>`;

  const trySendWithPort = async (portOverride?: number): Promise<EmailDeliveryResult[]> => {
    const transporter = createSmtpTransporter(status.provider as 'gmail_smtp' | 'custom_smtp', portOverride);
    const out: EmailDeliveryResult[] = [];
    try {
      for (const item of items) {
        try {
          await transporter.sendMail({
            from: fromHeader,
            to: item.to,
            replyTo: item.replyTo,
            subject: item.subject,
            html: item.html,
            text: item.text,
          });
          out.push({ sent: true, provider: status.provider });
        } catch (err) {
          const msg = err instanceof Error ? err.message : 'SMTP delivery error';
          out.push({ sent: false, provider: status.provider, error: formatFriendlyMailerError(msg) });
        }
      }
    } finally {
      transporter.close();
    }
    return out;
  };

  const firstAttempt = await trySendWithPort();
  const isGmailHost =
    status.provider === 'gmail_smtp' ||
    (process.env.SMTP_HOST || '').trim().toLowerCase().includes('gmail');
  const hitNetworkPortIssue =
    isGmailHost &&
    !process.env.SMTP_PORT &&
    firstAttempt.every((r) => !r.sent && /timeout|econnrefused|ehostunreach|enetunreach/i.test(r.error || ''));

  if (hitNetworkPortIssue) {
    // Automatic fallback from port 465 SSL to port 587 STARTTLS
    return trySendWithPort(587);
  }

  return firstAttempt;
}

export async function deliverEmail(params: OutboundEmailItem): Promise<EmailDeliveryResult> {
  const [res] = await sendSmtpBatch([params]);
  return res;
}

export async function deliverEmailBatch(items: OutboundEmailItem[]): Promise<EmailDeliveryResult[]> {
  return sendSmtpBatch(items);
}

export async function sendOrderEmails(
  order: Order,
  settings: StoreSettings
): Promise<OrderEmailDispatchSummary> {
  const transport = getEmailTransportStatus();
  const ownerEmail = resolveStoreOwnerEmail(settings);
  const supportEmail = resolveStoreSupportEmail(settings);

  const customerPayload = buildCustomerOrderEmail(order, settings);
  const ownerPayload = buildOwnerOrderEmail(order, settings);

  if (!transport.configured) {
    return {
      configured: false,
      provider: 'none',
      ownerEmail,
      customerEmailSent: false,
      ownerEmailSent: false,
      error: transport.diagnostic,
    };
  }

  const queue: OutboundEmailItem[] = [
    {
      to: order.customer.email,
      replyTo: supportEmail,
      subject: customerPayload.subject,
      html: customerPayload.html,
      text: customerPayload.text,
    },
  ];

  const shouldAlertOwner = settings.orderAlertsEnabled !== false;
  if (shouldAlertOwner) {
    queue.push({
      to: ownerEmail,
      replyTo: order.customer.email,
      subject: ownerPayload.subject,
      html: ownerPayload.html,
      text: ownerPayload.text,
    });
  }

  const results = await sendSmtpBatch(queue);
  const customerRes = results[0];
  const ownerRes = shouldAlertOwner
    ? results[1]
    : { sent: false, provider: transport.provider };

  return {
    configured: true,
    provider: transport.provider,
    ownerEmail,
    customerEmailSent: customerRes.sent,
    ownerEmailSent: ownerRes.sent,
    error: customerRes.error || ownerRes.error,
  };
}

