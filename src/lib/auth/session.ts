import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

const SESSION_DURATION = 60 * 60 * 8; // 8 hours

type SessionPayload = {
  storeId: number;
  expiresAt: number;
};

function getSecret(): string {
  const secret = process.env.SESSION_SECRET;
  if (!secret || Buffer.from(secret, "base64").length < 32) {
    throw new Error("SESSION_SECRET must contain at least 32 random bytes.");
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("base64url");
}

export function createSession(storeId: number): string {
  if (!Number.isInteger(storeId) || storeId <= 0) {
    throw new Error("Invalid store ID.");
  }
  const payload: SessionPayload = {
    storeId,
    expiresAt: Math.floor(Date.now() / 1000) + SESSION_DURATION,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  return `${encodedPayload}.${sign(encodedPayload)}`;
}

export function verifySession(
  token: string | undefined,
): SessionPayload | null {
  if (!token) return null;
  try {
    const [encodedPayload, signature, ...extra] = token.split(".");
    if (!encodedPayload || !signature || extra.length > 0) {
      return null;
    }
    const expectedSignature = Buffer.from(sign(encodedPayload));
    const receivedSignature = Buffer.from(signature);
    if (
      expectedSignature.length !== receivedSignature.length ||
      !timingSafeEqual(expectedSignature, receivedSignature)
    ) {
      return null;
    }
    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as SessionPayload;
    if (
      !Number.isInteger(payload.storeId) ||
      payload.storeId <= 0 ||
      !Number.isInteger(payload.expiresAt) ||
      payload.expiresAt <= Math.floor(Date.now() / 1000)
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export const SESSION_COOKIE = "admin_session";
export const SESSION_MAX_AGE = SESSION_DURATION;
