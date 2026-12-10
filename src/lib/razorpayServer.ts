import { createHmac, timingSafeEqual } from "node:crypto";

export interface RazorpayOrderRequest {
  amountSubunit: number;
  currency: "INR" | "USD";
  receipt: string;
  notes?: Record<string, string>;
}

export interface RazorpayOrderResponse {
  id: string;
  amount: number;
  currency: string;
  receipt: string;
  status: string;
}

function getRazorpayKeyId(): string {
  return (process.env.RAZORPAY_KEY_ID ?? "").trim();
}

function getRazorpayKeySecret(): string {
  return (process.env.RAZORPAY_KEY_SECRET ?? "").trim();
}

function getRazorpayWebhookSecret(): string {
  return (process.env.RAZORPAY_WEBHOOK_SECRET ?? "").trim();
}

/**
 * Returns true when both RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are set.
 */
export function isRazorpayConfigured(): boolean {
  return Boolean(getRazorpayKeyId() && getRazorpayKeySecret());
}

/**
 * Returns true when RAZORPAY_WEBHOOK_SECRET is configured.
 */
export function isRazorpayWebhookConfigured(): boolean {
  return Boolean(getRazorpayWebhookSecret());
}

/**
 * Returns public RAZORPAY_KEY_ID for initializing Razorpay Checkout on the client,
 * or null when running in demo mode.
 */
export function getRazorpayPublicKeyId(): string | null {
  return getRazorpayKeyId() || null;
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string): boolean {
  const expectedBuf = Buffer.from(expectedHex.trim().toLowerCase(), "utf8");
  const receivedBuf = Buffer.from(receivedHex.trim().toLowerCase(), "utf8");
  if (expectedBuf.length === 0 || expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

/**
 * Creates a live order on Razorpay Orders API using server-only Basic Auth.
 */
export async function createRazorpayOrder(
  params: RazorpayOrderRequest
): Promise<RazorpayOrderResponse> {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured.");
  }

  const basicAuth = Buffer.from(`${keyId}:${keySecret}`, "utf8").toString(
    "base64"
  );

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: `Basic ${basicAuth}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      amount: params.amountSubunit,
      currency: params.currency,
      receipt: params.receipt,
      notes: params.notes ?? {},
    }),
  });

  if (!response.ok) {
    const statusCode = response.status;
    console.error("Razorpay order creation failed with HTTP status:", statusCode);
    throw new Error("Unable to create payment order with gateway.");
  }

  const data = (await response.json()) as Partial<RazorpayOrderResponse>;
  if (!data.id || typeof data.amount !== "number" || !data.currency) {
    throw new Error("Unexpected response structure from payment gateway.");
  }

  return {
    id: data.id,
    amount: data.amount,
    currency: data.currency,
    receipt: data.receipt ?? params.receipt,
    status: data.status ?? "created",
  };
}

/**
 * Verifies Razorpay checkout signature: HMAC-SHA256(keySecret, `${orderId}|${paymentId}`).
 */
export function verifyRazorpayPaymentSignature(
  orderId: string,
  paymentId: string,
  signature: string
): boolean {
  const keySecret = getRazorpayKeySecret();
  if (!keySecret || !orderId || !paymentId || !signature) {
    return false;
  }

  const expected = createHmac("sha256", keySecret)
    .update(`${orderId}|${paymentId}`)
    .digest("hex");

  return timingSafeHexEqual(expected, signature);
}

/**
 * Verifies Razorpay webhook `x-razorpay-signature`: HMAC-SHA256(webhookSecret, rawBody).
 */
export function verifyRazorpayWebhookSignature(
  rawBody: string,
  signature: string
): boolean {
  const webhookSecret = getRazorpayWebhookSecret();
  if (!webhookSecret || !rawBody || !signature) {
    return false;
  }

  const expected = createHmac("sha256", webhookSecret)
    .update(rawBody)
    .digest("hex");

  return timingSafeHexEqual(expected, signature);
}
