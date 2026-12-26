import { createHmac, timingSafeEqual } from "node:crypto";

type ScanOrder = {
  id: string;
  email: string;
  fileUrl: string | null;
  uploadedAt: Date | null;
};

const DOWNLOAD_WINDOW_MS = 7 * 24 * 60 * 60 * 1000;

export function isDownloadToken(token: unknown): token is string {
  return typeof token === "string" && /^[A-Za-z0-9_-]{43}$/.test(token);
}

export function createDownloadToken(order: ScanOrder): string {
  const secret = process.env.UPLOAD_TOKEN_SECRET;
  if (!secret || secret.length < 64) {
    throw new Error("UPLOAD_TOKEN_SECRET is missing or invalid");
  }
  if (!order.fileUrl || !order.uploadedAt) {
    throw new Error("Order has no scan upload");
  }
  return createHmac("sha256", secret)
    .update(
      JSON.stringify([
        "scan-download-v1",
        order.id,
        order.email,
        order.fileUrl,
        order.uploadedAt.getTime(),
      ]),
    )
    .digest("base64url");
}

export function authorizedDownloadTimeRemaining(
  order: ScanOrder,
  token: unknown,
): number | null {
  if (!isDownloadToken(token) || !order.fileUrl || !order.uploadedAt) {
    return null;
  }
  const remainingMs = order.uploadedAt.getTime() + DOWNLOAD_WINDOW_MS - Date.now();
  if (remainingMs <= 0) return null;

  try {
    return timingSafeEqual(
      Buffer.from(token),
      Buffer.from(createDownloadToken(order)),
    ) ? remainingMs : null;
  } catch {
    return null;
  }
}
