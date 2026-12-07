import { getTransporter, getTestMessageUrl } from "../config/mailer.js";
import { getEnv } from "../config/env.js";
import { logger } from "../config/logger.js";

// ── Core send helper ──────────────────────────────────────────────────────────

interface MailOptions {
  to: string;
  subject: string;
  text: string;
  html: string;
}

export interface SendEmailResult {
  sent: boolean;
  previewUrl?: string;
}

function escapeHtml(value: string): string {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

async function sendEmail(opts: MailOptions): Promise<SendEmailResult> {
  try {
    const transporter = await getTransporter();
    const env = getEnv();
    const from = `"${env.EMAIL_FROM_NAME}" <${env.EMAIL_USER ?? "noreply@shopsphere.dev"}>`;

    const info = await transporter.sendMail({ from, ...opts });

    logger.info({ messageId: info.messageId, to: opts.to }, "Email sent");

    // In dev, log the Ethereal preview URL so you can inspect the email
    const previewUrl = getTestMessageUrl(info) || undefined;
    if (previewUrl) {
      logger.info({ previewUrl }, "Email preview (Ethereal)");
    }

    return { sent: true, ...(previewUrl ? { previewUrl } : {}) };
  } catch (err) {
    // Email failures are non-fatal — log and continue
    logger.error({ err, to: opts.to, subject: opts.subject }, "Failed to send email");
    return { sent: false };
  }
}

function renderOtpEmailHtml(params: {
  heading: string;
  name: string;
  intro: string;
  code: string;
  footerNote: string;
}): string {
  const safeName = escapeHtml(params.name);
  const safeHeading = escapeHtml(params.heading);
  const safeIntro = escapeHtml(params.intro);
  const safeCode = escapeHtml(params.code);
  const safeFooter = escapeHtml(params.footerNote);

  return `
    <div style="background:#f6f5f3;padding:32px 16px;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#14141e;">
      <div style="max-width:520px;margin:0 auto;background:#ffffff;border-radius:12px;overflow:hidden;border:1px solid #e7e5e4;">
        <div style="background:#14141e;padding:20px 28px;text-align:center;">
          <span style="color:#ffffff;font-size:18px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;">
            ShopSphere
          </span>
        </div>
        <div style="padding:32px 28px;">
          <h1 style="margin:0 0 12px;font-size:22px;font-weight:600;color:#14141e;">
            ${safeHeading}
          </h1>
          <p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#44444f;">
            Hello <strong>${safeName}</strong>,
          </p>
          <p style="margin:0 0 24px;font-size:15px;line-height:1.6;color:#44444f;">
            ${safeIntro}
          </p>
          <div style="margin:0 0 24px;padding:18px 24px;background:#f6f5f3;border:1px dashed #d6d3d1;border-radius:10px;text-align:center;">
            <span style="display:inline-block;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:34px;font-weight:700;letter-spacing:0.28em;color:#14141e;">
              ${safeCode}
            </span>
          </div>
          <p style="margin:0 0 12px;font-size:13px;line-height:1.6;color:#71717a;">
            This one-time verification code expires in <strong>30 seconds</strong>. Never share this code with anyone.
          </p>
          <p style="margin:0;font-size:13px;line-height:1.6;color:#71717a;">
            ${safeFooter}
          </p>
        </div>
        <div style="background:#faf9f7;padding:16px 28px;border-top:1px solid #e7e5e4;text-align:center;font-size:12px;color:#8a8a94;">
          &copy; ${new Date().getFullYear()} ShopSphere. All rights reserved.
        </div>
      </div>
    </div>
  `;
}

// ── Email templates ───────────────────────────────────────────────────────────

/**
 * Sent after registration — delivers the 6-digit email verification OTP.
 */
export async function sendVerificationEmail(
  to: string,
  name: string,
  code: string,
): Promise<SendEmailResult> {
  return sendEmail({
    to,
    subject: `${code} is your ShopSphere verification code`,
    text: [
      `Hello ${name},`,
      ``,
      `Your ShopSphere email verification OTP is: ${code}`,
      ``,
      `This code expires in 30 seconds. If you did not create an account, you can safely ignore this email.`,
      ``,
      `Best regards,`,
      `The ShopSphere Team`,
    ].join("\n"),
    html: renderOtpEmailHtml({
      heading: "Verify your email address",
      name,
      intro: "Use the one-time verification code below to complete your ShopSphere registration.",
      code,
      footerNote: "If you did not create an account, you can safely ignore this email.",
    }),
  });
}

/**
 * Sent when signing in with email — delivers the 6-digit sign-in OTP.
 */
export async function sendLoginOtpEmail(
  to: string,
  name: string,
  code: string,
): Promise<SendEmailResult> {
  return sendEmail({
    to,
    subject: `${code} is your ShopSphere sign-in OTP`,
    text: [
      `Hello ${name},`,
      ``,
      `Your ShopSphere sign-in OTP is: ${code}`,
      ``,
      `This code expires in 30 seconds. If you did not try to sign in, please change your password immediately.`,
      ``,
      `Best regards,`,
      `The ShopSphere Team`,
    ].join("\n"),
    html: renderOtpEmailHtml({
      heading: "Your sign-in verification code",
      name,
      intro: "Enter the one-time password (OTP) below to finish signing in to your ShopSphere account.",
      code,
      footerNote:
        "If you did not attempt to sign in, you can ignore this email and consider updating your password.",
    }),
  });
}

/**
 * Sent after the email is verified and the account is fully activated.
 */
export async function sendWelcomeEmail(to: string, name: string): Promise<void> {
  await sendEmail({
    to,
    subject: "Welcome to ShopSphere!",
    text: [
      `Hello ${name},`,
      ``,
      `Thank you for registering at ShopSphere. We're excited to have you on board!`,
      ``,
      `Best regards,`,
      `The ShopSphere Team`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
        <h2 style="color:#111">Welcome to ShopSphere!</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Thank you for joining ShopSphere. Your account is now active and ready to use.</p>
        <a href="http://localhost:5173/shop"
           style="display:inline-block;margin-top:16px;padding:12px 28px;background:#111;
                  color:#fff;border-radius:50px;text-decoration:none;font-size:14px;font-weight:600">
          Start Shopping
        </a>
        <p style="margin-top:28px;color:#888;font-size:13px">— The ShopSphere Team</p>
      </div>
    `,
  });
}

/**
 * Sent when an order is successfully placed.
 */
export async function sendOrderConfirmationEmail(
  to: string,
  name: string,
  orderNumber: string,
  totalAmount: number,
): Promise<void> {
  await sendEmail({
    to,
    subject: `Order confirmed — ${orderNumber}`,
    text: [
      `Hello ${name},`,
      ``,
      `Your order ${orderNumber} has been confirmed. Total: $${totalAmount.toFixed(2)}.`,
      ``,
      `We will notify you once your order has shipped.`,
      ``,
      `Best regards,`,
      `The ShopSphere Team`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
        <h2 style="color:#111">Order Confirmed ✓</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>Your order <strong>${orderNumber}</strong> has been confirmed.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0">
          <tr>
            <td style="padding:8px 0;color:#888;font-size:13px">Order number</td>
            <td style="padding:8px 0;font-weight:600;text-align:right">${orderNumber}</td>
          </tr>
          <tr style="border-top:1px solid #eee">
            <td style="padding:8px 0;color:#888;font-size:13px">Total</td>
            <td style="padding:8px 0;font-weight:600;text-align:right">$${totalAmount.toFixed(2)}</td>
          </tr>
        </table>
        <p style="color:#888;font-size:13px">We will notify you once your order ships.</p>
        <p style="color:#888;font-size:13px">— The ShopSphere Team</p>
      </div>
    `,
  });
}

/**
 * Sent when an order fails (insufficient stock, payment error, etc.).
 */
export async function sendOrderFailedEmail(
  to: string,
  name: string,
  reason: string,
): Promise<void> {
  await sendEmail({
    to,
    subject: "Your order could not be completed",
    text: [
      `Hello ${name},`,
      ``,
      `We regret to inform you that your order could not be completed.`,
      `Reason: ${reason}`,
      ``,
      `Please try again or contact our support team if the issue persists.`,
      ``,
      `Best regards,`,
      `The ShopSphere Team`,
    ].join("\n"),
    html: `
      <div style="font-family:sans-serif;max-width:480px;margin:0 auto">
        <h2 style="color:#c0392b">Order Failed</h2>
        <p>Hello <strong>${name}</strong>,</p>
        <p>We regret to inform you that your order could not be completed.</p>
        <p style="background:#fff5f5;border-left:3px solid #c0392b;padding:10px 14px;
                   border-radius:4px;color:#c0392b;font-size:13px">
          ${reason}
        </p>
        <p>Please try again or <a href="mailto:support@shopsphere.dev">contact support</a>
           if the issue persists.</p>
        <p style="color:#888;font-size:13px">— The ShopSphere Team</p>
      </div>
    `,
  });
}

export const sendRegistrationEmail = sendWelcomeEmail;

export async function sendTransactionEmail(
  userEmail: string,
  name: string,
  amount: number,
  toAccount: string,
): Promise<SendEmailResult> {
  return sendEmail({
    to: userEmail,
    subject: "Transaction Successful!",
    text: `Hello ${name},\n\nYour transaction of $${amount} to account ${toAccount} was successful.\n\nBest regards,\nThe ShopSphere Team`,
    html: `<p>Hello ${escapeHtml(name)},</p><p>Your transaction of $${amount} to account ${escapeHtml(toAccount)} was successful.</p><p>Best regards,<br>The ShopSphere Team</p>`,
  });
}

export async function sendTransactionFailureEmail(
  userEmail: string,
  name: string,
  amount: number,
  toAccount: string,
): Promise<SendEmailResult> {
  return sendEmail({
    to: userEmail,
    subject: "Transaction Failed",
    text: `Hello ${name},\n\nWe regret to inform you that your transaction of $${amount} to account ${toAccount} has failed. Please try again later.\n\nBest regards,\nThe ShopSphere Team`,
    html: `<p>Hello ${escapeHtml(name)},</p><p>We regret to inform you that your transaction of $${amount} to account ${escapeHtml(toAccount)} has failed. Please try again later.</p><p>Best regards,<br>The ShopSphere Team</p>`,
  });
}
