import type { IncomingHttpHeaders } from "node:http";

export type ProviderName = "sslcommerz" | "bkash" | "stripe" | "cod";

export interface CheckoutSession {
  providerReference: string;
  redirectUrl?: string;
}

export interface NormalizedWebhook {
  providerEventId: string;
  providerReference: string;
  orderNumber: string;
  amountMinor: number;
  currency: string;
  status: "paid" | "failed" | "pending";
}

export interface WebhookRequest {
  headers: IncomingHttpHeaders;
  rawBody: Buffer;
}

/**
 * Every gateway adapter implements this contract so order code never
 * touches provider-specific APIs.
 */
export interface PaymentProvider {
  readonly name: ProviderName;
  createCheckoutSession(
    order: { orderNumber: string; totalMinor: number; currency: string },
    returnUrls: { success: string; fail: string; cancel: string },
  ): Promise<CheckoutSession>;
  /** Verify signature/authenticity. Throw if the request is forged. */
  verifyCallback(request: WebhookRequest): Promise<void>;
  /** Server-to-server check of the final transaction state. */
  verifyTransaction(providerReference: string): Promise<NormalizedWebhook>;
  refund(providerReference: string, amountMinor: number): Promise<{ refundReference: string }>;
  normalizeWebhook(request: WebhookRequest): NormalizedWebhook;
}
