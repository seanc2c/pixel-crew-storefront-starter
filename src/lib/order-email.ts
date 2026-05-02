import sgMail from "@sendgrid/mail";

interface OrderEmailItem {
  name: string;
  quantity: number;
  lineTotalCents: number;
}

interface OrderEmailInput {
  to: string;
  customerName: string | null;
  orderId: string;
  totalCents: number;
  currency: string;
  items: OrderEmailItem[];
}

export async function sendOrderEmails(input: OrderEmailInput): Promise<void> {
  const apiKey = process.env.SENDGRID_API_KEY;
  if (!apiKey) return;

  const fromEmail = process.env.STORE_FROM_EMAIL ?? "orders@example.com";
  const fromName = process.env.STORE_FROM_NAME ?? "Storefront";
  const ownerEmail = process.env.STORE_OWNER_EMAIL ?? "";

  sgMail.setApiKey(apiKey);

  const lines = input.items
    .map(
      (i) =>
        `<tr><td style="padding:8px 0">${i.quantity}× ${escape(i.name)}</td><td style="padding:8px 0;text-align:right;font-family:ui-monospace,Menlo,monospace">$${(
          i.lineTotalCents / 100
        ).toFixed(2)}</td></tr>`
    )
    .join("");

  const total = `$${(input.totalCents / 100).toFixed(2)} ${input.currency.toUpperCase()}`;

  const customerHtml = `<!doctype html><html><body style="margin:0;padding:32px 16px;background:#F4EFE6;font-family:-apple-system,Inter,sans-serif;color:#0A0B0F">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:520px;margin:0 auto;background:#fff;border-radius:24px;overflow:hidden;border:1px solid #e8e0d4">
  <tr><td style="padding:32px 32px 0">
    <div style="font-size:11px;letter-spacing:0.18em;text-transform:uppercase;color:#828282;font-family:ui-monospace,monospace">${escape(fromName)} · Order received</div>
  </td></tr>
  <tr><td style="padding:24px 32px">
    <h1 style="font-size:32px;line-height:1.05;font-weight:800;letter-spacing:-0.025em;margin:0">Thanks${input.customerName ? `, ${escape(input.customerName.split(" ")[0])}` : ""}.</h1>
    <p style="margin:16px 0 24px;color:#4a4a52;line-height:1.55">Your order is in. We'll email you again when it ships.</p>

    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-collapse:collapse;border-top:1px solid #e8e0d4;border-bottom:1px solid #e8e0d4;font-size:14px">
      ${lines}
    </table>
    <table role="presentation" width="100%" style="margin-top:12px;font-size:14px">
      <tr><td style="padding:6px 0"><strong>Total</strong></td><td style="padding:6px 0;text-align:right;font-family:ui-monospace,monospace"><strong>${escape(total)}</strong></td></tr>
    </table>

    <p style="margin:24px 0 0;font-size:12px;color:#828282;line-height:1.5">Order ID: <span style="font-family:ui-monospace,monospace">${input.orderId}</span></p>
  </td></tr>
</table></body></html>`;

  const ownerHtml = `<!doctype html><html><body style="margin:0;padding:24px;font-family:-apple-system,Inter,sans-serif;color:#0A0B0F">
<h1 style="font-size:24px">New order — ${escape(total)}</h1>
<p>From: ${escape(input.customerName ?? "")} &lt;${escape(input.to)}&gt;</p>
<table role="presentation" cellpadding="0" cellspacing="0" style="border-collapse:collapse;font-size:14px;margin-top:12px">
  ${lines}
</table>
<p style="margin-top:16px;font-size:12px;color:#828282">Order ID: <code>${input.orderId}</code></p>
</body></html>`;

  const messages = [
    {
      to: input.to,
      from: { email: fromEmail, name: fromName },
      subject: `Your order — ${total}`,
      html: customerHtml,
    },
  ];
  if (ownerEmail) {
    messages.push({
      to: ownerEmail,
      from: { email: fromEmail, name: fromName },
      subject: `New order · ${total}`,
      html: ownerHtml,
    });
  }

  await Promise.allSettled(messages.map((m) => sgMail.send(m)));
}

function escape(s: string): string {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
