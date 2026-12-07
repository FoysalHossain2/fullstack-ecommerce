import { createRequire } from "node:module";
import { getEnv } from "./env.js";
import { logger } from "./logger.js";

// nodemailer ships a broken ESM package.json — load it via CJS require to
// bypass Node's ESM resolver entirely.
const require = createRequire(import.meta.url);
// eslint-disable-next-line @typescript-eslint/no-require-imports
const nodemailer = require("nodemailer") as typeof import("nodemailer");

type Transporter = ReturnType<typeof nodemailer.createTransport>;

let _transporter: Transporter | null = null;

/**
 * Returns a lazily-created nodemailer transporter.
 *
 * - Gmail OAuth2 when all four EMAIL_* vars are set.
 * - Ethereal (free disposable inbox, preview URL logged) in development
 *   when credentials are not configured.
 */
export async function getTransporter(): Promise<Transporter> {
  if (_transporter) return _transporter;

  const env = getEnv();
  const clientId = env.EMAIL_CLIENT_ID ?? env.CLIENT_ID;
  const clientSecret = env.EMAIL_CLIENT_SECRET ?? env.CLIENT_SECRET;
  const refreshToken = env.EMAIL_REFRESH_TOKEN ?? env.REFRESH_TOKEN;

    if (env.EMAIL_USER && clientId && clientSecret && refreshToken) {
      _transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          type: "OAuth2",
          user: env.EMAIL_USER,
          clientId,
          clientSecret,
          refreshToken,
        },
      });
    } else if (env.EMAIL_USER && env.EMAIL_HOST) {
      const port = env.EMAIL_PORT ?? 587;
      _transporter = nodemailer.createTransport({
        host: env.EMAIL_HOST,
        port,
        secure: port === 465,
        auth: {
          user: env.EMAIL_USER,
          pass: env.EMAIL_PASS,
        },
      });
    } else if (env.EMAIL_USER && env.EMAIL_PASS) {
      _transporter = nodemailer.createTransport({
        service: "gmail",
        auth: {
          user: env.EMAIL_USER,
          pass: env.EMAIL_PASS,
        },
      });
    } else {
      const testAccount = await nodemailer.createTestAccount();
      _transporter = nodemailer.createTransport({
        host: "smtp.ethereal.email",
        port: 587,
        secure: false,
        auth: { user: testAccount.user, pass: testAccount.pass },
      });
      logger.warn(
        { hint: "https://ethereal.email/login" },
        "EMAIL_USER not set — using Ethereal. Emails are not delivered to real inboxes.",
      );
      return _transporter;
    }

    _transporter.verify((err) => {
      if (err) {
        logger.error({ err }, "Email transporter — connection failed");
      } else {
        logger.info("Email server is ready to send messages");
      }
    });

    return _transporter;
  }

  /** Expose getTestMessageUrl without re-importing nodemailer elsewhere. */
  export function getTestMessageUrl(info: { messageId?: string }): string | false {
    return nodemailer.getTestMessageUrl(info as Parameters<typeof nodemailer.getTestMessageUrl>[0]);
  }
