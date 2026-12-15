/**
 * Bounded In-Memory Sliding-Window Rate Limiter
 * Platform: Pujya Shree Raghu Dada
 *
 * Protects public write and lookup API endpoints from abuse/enumeration without
 * requiring an external Redis dependency. Automatically sweeps expired windows
 * and caps tracked keys so memory stays strictly bounded in long-lived workers.
 */

import type { NextRequest } from "next/server";

export interface RateLimitConfig {
  bucket: string;
  identifier: string;
  maxRequests: number;
  windowMs: number;
}

export interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfterSeconds: number;
  resetAtMs: number;
}

interface BucketEntry {
  timestamps: number[];
  windowMs: number;
  lastSeenAt: number;
}

const MAX_TRACKED_ENTRIES = 5_000;
const SWEEP_INTERVAL_MS = 60_000;

const bucketStore = new Map<string, BucketEntry>();
let lastSweepAtMs = 0;

function sweepExpiredEntries(now: number): void {
  if (
    now - lastSweepAtMs < SWEEP_INTERVAL_MS &&
    bucketStore.size < MAX_TRACKED_ENTRIES
  ) {
    return;
  }

  lastSweepAtMs = now;

  for (const [key, entry] of bucketStore.entries()) {
    const cutoff = now - entry.windowMs;
    const valid = entry.timestamps.filter((ts) => ts > cutoff);
    if (valid.length === 0) {
      bucketStore.delete(key);
    } else if (valid.length !== entry.timestamps.length) {
      entry.timestamps = valid;
    }
  }

  // Hard cap: evict oldest entries if a distributed burst fills the map
  if (bucketStore.size > MAX_TRACKED_ENTRIES) {
    const sortedByAge = Array.from(bucketStore.entries()).sort(
      (a, b) => a[1].lastSeenAt - b[1].lastSeenAt
    );
    const removeCount = bucketStore.size - Math.floor(MAX_TRACKED_ENTRIES * 0.8);
    for (let i = 0; i < removeCount; i += 1) {
      const targetKey = sortedByAge[i]?.[0];
      if (targetKey) {
        bucketStore.delete(targetKey);
      }
    }
  }
}

/**
 * Extracts a bounded client IP identifier from standard proxy/CDN headers.
 */
export function getRequestClientIp(request: NextRequest | Request): string {
  const headers = request.headers;
  const candidateHeaders = [
    headers.get("x-vercel-forwarded-for"),
    headers.get("cf-connecting-ip"),
    headers.get("x-forwarded-for"),
    headers.get("x-real-ip"),
  ];

  for (const raw of candidateHeaders) {
    if (!raw) continue;
    const first = raw.split(",")[0]?.trim();
    if (first) {
      return first.slice(0, 64);
    }
  }

  return "local";
}

/**
 * Evaluates and records a request against a sliding window `[now - windowMs, now]`.
 */
export function checkSlidingWindowRateLimit(
  config: RateLimitConfig
): RateLimitResult {
  const now = Date.now();
  sweepExpiredEntries(now);

  const safeWindowMs = Math.max(1_000, config.windowMs);
  const safeMax = Math.max(1, config.maxRequests);
  const key = `${config.bucket}:${config.identifier}`;
  const cutoff = now - safeWindowMs;

  const existing = bucketStore.get(key);
  const activeTimestamps = existing
    ? existing.timestamps.filter((ts) => ts > cutoff)
    : [];

  if (activeTimestamps.length >= safeMax) {
    const oldestInWindow = activeTimestamps[0] ?? now;
    const resetAtMs = oldestInWindow + safeWindowMs;
    const retryAfterSeconds = Math.max(
      1,
      Math.ceil((resetAtMs - now) / 1000)
    );

    bucketStore.set(key, {
      timestamps: activeTimestamps,
      windowMs: safeWindowMs,
      lastSeenAt: now,
    });

    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds,
      resetAtMs,
    };
  }

  activeTimestamps.push(now);
  bucketStore.set(key, {
    timestamps: activeTimestamps,
    windowMs: safeWindowMs,
    lastSeenAt: now,
  });

  const oldestInWindow = activeTimestamps[0] ?? now;
  return {
    allowed: true,
    remaining: Math.max(0, safeMax - activeTimestamps.length),
    retryAfterSeconds: 0,
    resetAtMs: oldestInWindow + safeWindowMs,
  };
}
