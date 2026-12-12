import { createHmac, timingSafeEqual } from "node:crypto";
import type { PaymentMethod } from "./types";

export type RazorpayKeyMode = "live" | "test" | "demo";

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

export interface RazorpayPaymentEntity {
  id: string;
  amount: number;
  currency: string;
  status: string;
  order_id: string | null;
  method: string;
  captured?: boolean;
  email?: string;
  contact?: string;
  error_code?: string | null;
  error_description?: string | null;
}

/**
 * Typed error raised when Razorpay gateway returns an actionable error.
 */
export class RazorpayGatewayError extends Error {
  readonly status: number;
  readonly code: string;

  constructor(message: string, status = 502, code = "PAYMENT_ORDER_ERROR") {
    super(message);
    this.name = "RazorpayGatewayError";
    this.status = status;
    this.code = code;
  }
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

function buildRazorpayBasicAuthHeader(): string | null {
  const keyId = getRazorpayKeyId();
  const keySecret = getRazorpayKeySecret();
  if (!keyId || !keySecret) {
    return null;
  }
  const token = Buffer.from(`${keyId}:${keySecret}`, "utf8").toString(
    "base64"
  );
  return `Basic ${token}`;
}

/**
 * Inspects `RAZORPAY_KEY_ID` prefix to determine runtime gateway mode.
 */
export function getRazorpayKeyMode(): RazorpayKeyMode {
  const keyId = getRazorpayKeyId();
  if (keyId.startsWith("rzp_live_")) {
    return "live";
  }
  if (keyId.startsWith("rzp_test_")) {
    return "test";
  }
  return "demo";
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

const RAZORPAY_METHOD_MAP: Record<string, PaymentMethod> = {
  upi: "upi",
  card: "card",
  netbanking: "netbanking",
  wallet: "wallet",
  apple_pay: "apple_pay",
  google_pay: "google_pay",
  bank_transfer: "wire_transfer",
  wire_transfer: "wire_transfer",
  cash: "cash",
};

/**
 * Maps Razorpay payment method strings (`upi`, `card`, `netbanking`, `wallet`, etc.)
 * into our canonical domain `PaymentMethod`.
 */
export function normalizeRazorpayMethod(
  rawMethod?: string | null,
  fallback: PaymentMethod = "upi"
): PaymentMethod {
  const normalized = (rawMethod ?? "").trim().toLowerCase();
  if (!normalized) {
    return fallback;
  }
  return RAZORPAY_METHOD_MAP[normalized] ?? fallback;
}

function timingSafeHexEqual(expectedHex: string, receivedHex: string): boolean {
  const expectedBuf = Buffer.from(expectedHex.trim().toLowerCase(), "utf8");
  const receivedBuf = Buffer.from(receivedHex.trim().toLowerCase(), "utf8");
  if (expectedBuf.length === 0 || expectedBuf.length !== receivedBuf.length) {
    return false;
  }
  return timingSafeEqual(expectedBuf, receivedBuf);
}

interface RazorpayApiErrorShape {
  error?: {
    code?: string;
    description?: string;
    reason?: string;
  };
}

async function parseRazorpayErrorBody(
  response: Response
): Promise<{ code?: string; description?: string; reason?: string }> {
  try {
    const rawText = await response.text();
    if (!rawText) return {};
    const parsed = JSON.parse(rawText) as RazorpayApiErrorShape;
    return {
      code:
        typeof parsed.error?.code === "string" ? parsed.error.code : undefined,
      description:
        typeof parsed.error?.description === "string"
          ? parsed.error.description
          : undefined,
      reason:
        typeof parsed.error?.reason === "string"
          ? parsed.error.reason
          : undefined,
    };
  } catch {
    return {};
  }
}

/**
 * Creates a live order on Razorpay Orders API using server-only Basic Auth.
 */
export async function createRazorpayOrder(
  params: RazorpayOrderRequest
): Promise<RazorpayOrderResponse> {
  const authHeader = buildRazorpayBasicAuthHeader();
  if (!authHeader) {
    throw new Error("Razorpay credentials are not configured.");
  }

  const response = await fetch("https://api.razorpay.com/v1/orders", {
    method: "POST",
    headers: {
      Authorization: authHeader,
      "Content-Type": "application/json",
    },
    cache: "no-store",
    body: JSON.stringify({
      amount: params.amountSubunit,
      currency: params.currency,
      receipt: params.receipt,
      notes: params.notes ?? {},
    }),
  });

  if (!response.ok) {
    const statusCode = response.status;
    const rzpError = await parseRazorpayErrorBody(response);
    console.error("Razorpay order creation failed:", {
      status: statusCode,
      code: rzpError.code ?? null,
      description: rzpError.description ?? null,
    });

    const combinedText = `${rzpError.description ?? ""} ${rzpError.reason ?? ""}`;
    if (
      /international payments are not enabled/i.test(combinedText) ||
      /international_payments_disabled/i.test(combinedText)
    ) {
      throw new RazorpayGatewayError(
        "International USD checkout is not yet enabled on the payment gateway. Please switch to INR (₹) or contact Pujya Shree Raghu Dada's Seva Desk on WhatsApp (+91 63555 80770) for direct NRI payment assistance.",
        400,
        "INTERNATIONAL_PAYMENTS_DISABLED"
      );
    }

    throw new RazorpayGatewayError(
      "Unable to create payment order with gateway.",
      502,
      "PAYMENT_ORDER_ERROR"
    );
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
 * Fetches verified payment details from Razorpay (`GET /v1/payments/{id}`)
 * using server-only Basic Auth to cross-check `status`, `amount`, `currency`,
 * `order_id`, and exact `method` (`upi`, `card`, `netbanking`, `wallet`).
 */
export async function fetchRazorpayPayment(
  paymentId: string
): Promise<RazorpayPaymentEntity | null> {
  const cleanPaymentId = paymentId.trim();
  if (!cleanPaymentId || cleanPaymentId.startsWith("pay_demo_")) {
    return null;
  }

  const authHeader = buildRazorpayBasicAuthHeader();
  if (!authHeader) {
    return null;
  }

  try {
    const response = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(cleanPaymentId)}`,
      {
        method: "GET",
        headers: {
          Authorization: authHeader,
        },
        cache: "no-store",
      }
    );

    if (!response.ok) {
      const rzpError = await parseRazorpayErrorBody(response);
      console.error("Razorpay payment fetch failed:", {
        status: response.status,
        code: rzpError.code ?? null,
        description: rzpError.description ?? null,
      });
      return null;
    }

    const data = (await response.json()) as Partial<RazorpayPaymentEntity>;
    if (
      !data.id ||
      typeof data.amount !== "number" ||
      typeof data.currency !== "string" ||
      typeof data.status !== "string"
    ) {
      return null;
    }

    return {
      id: data.id,
      amount: data.amount,
      currency: data.currency,
      status: data.status,
      order_id: typeof data.order_id === "string" ? data.order_id : null,
      method: typeof data.method === "string" ? data.method : "upi",
      captured: typeof data.captured === "boolean" ? data.captured : undefined,
      email: typeof data.email === "string" ? data.email : undefined,
      contact: typeof data.contact === "string" ? data.contact : undefined,
      error_code: data.error_code ?? null,
      error_description: data.error_description ?? null,
    };
  } catch (err) {
    console.error("Razorpay payment fetch exception:", err);
    return null;
  }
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
