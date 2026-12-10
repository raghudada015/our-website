"use client";

export interface OpenRazorpayCheckoutOptions {
  keyId: string;
  orderId: string;
  amountSubunit: number;
  currency: "INR" | "USD";
  serviceTitle: string;
  prefill: {
    name: string;
    email: string;
    contact: string;
  };
}

export interface RazorpayCheckoutResult {
  razorpayOrderId: string;
  razorpayPaymentId: string;
  razorpaySignature: string;
}

interface RazorpayHandlerResponse {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
}

interface RazorpayFailedEvent {
  error?: {
    description?: string;
    reason?: string;
  };
}

interface RazorpayInstance {
  open: () => void;
  on: (
    event: "payment.failed",
    listener: (response: RazorpayFailedEvent) => void
  ) => void;
}

interface RazorpayConstructor {
  new (options: Record<string, unknown>): RazorpayInstance;
}

declare global {
  interface Window {
    Razorpay?: RazorpayConstructor;
  }
}

const RAZORPAY_SCRIPT_SRC = "https://checkout.razorpay.com/v1/checkout.js";
let scriptLoadingPromise: Promise<void> | null = null;

function loadRazorpayScript(): Promise<void> {
  if (typeof window === "undefined") {
    return Promise.reject(new Error("Razorpay checkout requires a browser."));
  }
  if (window.Razorpay) {
    return Promise.resolve();
  }
  if (scriptLoadingPromise) {
    return scriptLoadingPromise;
  }

  scriptLoadingPromise = new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(
      `script[src="${RAZORPAY_SCRIPT_SRC}"]`
    );

    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener(
        "error",
        () => {
          scriptLoadingPromise = null;
          reject(new Error("Unable to load Razorpay payment gateway."));
        },
        { once: true }
      );
      return;
    }

    const script = document.createElement("script");
    script.src = RAZORPAY_SCRIPT_SRC;
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => {
      scriptLoadingPromise = null;
      reject(new Error("Unable to load Razorpay payment gateway."));
    };
    document.body.appendChild(script);
  });

  return scriptLoadingPromise;
}

/**
 * Dynamically loads Razorpay Checkout and opens the modal styled with
 * Pujya Shree Raghu Dada's Warm Traditional kumkum accent (#7A1C1C).
 */
export async function openRazorpayCheckout(
  options: OpenRazorpayCheckoutOptions
): Promise<RazorpayCheckoutResult> {
  await loadRazorpayScript();

  const RazorpayCtor = window.Razorpay;
  if (!RazorpayCtor) {
    throw new Error("Payment gateway failed to initialize. Please try again.");
  }

  return new Promise<RazorpayCheckoutResult>((resolve, reject) => {
    let settled = false;

    const instance = new RazorpayCtor({
      key: options.keyId,
      amount: options.amountSubunit,
      currency: options.currency,
      name: "Pujya Shree Raghu Dada",
      description: options.serviceTitle,
      order_id: options.orderId,
      prefill: {
        name: options.prefill.name,
        email: options.prefill.email,
        contact: options.prefill.contact,
      },
      theme: {
        color: "#7A1C1C",
      },
      modal: {
        ondismiss: () => {
          if (!settled) {
            settled = true;
            reject(
              new Error(
                "Payment window was closed before completing checkout. Your slot has not been charged."
              )
            );
          }
        },
      },
      handler: (response: RazorpayHandlerResponse) => {
        if (!settled) {
          settled = true;
          resolve({
            razorpayOrderId: response.razorpay_order_id,
            razorpayPaymentId: response.razorpay_payment_id,
            razorpaySignature: response.razorpay_signature,
          });
        }
      },
    });

    instance.on("payment.failed", (failedEvent: RazorpayFailedEvent) => {
      if (!settled) {
        settled = true;
        reject(
          new Error(
            failedEvent.error?.description ||
              "Payment could not be completed. Please try again or choose another payment method."
          )
        );
      }
    });

    instance.open();
  });
}
