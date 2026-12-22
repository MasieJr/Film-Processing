import { createHmac, timingSafeEqual } from "node:crypto";

const MAX_FILE_SIZE = 2.5 * 1024 * 1024 * 1024;
const TOKEN_EXPIRY = 24 * 60 * 60; // 24 hours

export type UploadTokenPayload = {
  uploadId: string;
  fileKey: string;
  fileSize: number;
  storeId: number;
  exp: number;
};

type NewUploadToken = Omit<UploadTokenPayload, "exp">;

const getSecret = () => {
  const secret = process.env.UPLOAD_TOKEN_SECRET;
  if (!secret || secret.length < 64) {
    throw new Error("UPLOAD_TOKEN_SECRET is missing or invalid");
  }
  return secret;
};

const sign = (payload: string) => {
  return createHmac("sha256", getSecret()).update(payload).digest("base64url");
};
export function createUploadToken(data: NewUploadToken): string {
  if (
    typeof data.uploadId !== "string" ||
    data.uploadId.trim().length === 0 ||
    data.uploadId.length > 1024 ||
    !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.zip$/i.test(
      data.fileKey,
    ) ||
    !Number.isSafeInteger(data.fileSize) ||
    data.fileSize <= 0 ||
    data.fileSize > MAX_FILE_SIZE ||
    !Number.isSafeInteger(data.storeId) ||
    data.storeId <= 0
  ) {
    throw new Error("Invalid upload token data");
  }
  const payload: UploadTokenPayload = {
    ...data,
    exp: Math.floor(Date.now() / 1000) + TOKEN_EXPIRY,
  };
  const encodedPayload = Buffer.from(JSON.stringify(payload)).toString(
    "base64url",
  );
  const signature = sign(encodedPayload);
  return `${encodedPayload}.${signature}`;
}

function verifyToken(
  token: string,
  allowExpired = false,
): UploadTokenPayload | null {
  try {
    if (typeof token !== "string" || token.length > 4096) {
      return null;
    }
    const [encodedPayload, suppliedSignature, ...extra] = token.split(".");
    if (!encodedPayload || !suppliedSignature || extra.length > 0) {
      return null;
    }
    const expectedSignature = sign(encodedPayload);
    const expectedBuffer = Buffer.from(expectedSignature, "base64url");
    const suppliedBuffer = Buffer.from(suppliedSignature, "base64url");

    if (
      expectedBuffer.length !== suppliedBuffer.length ||
      !timingSafeEqual(expectedBuffer, suppliedBuffer)
    ) {
      return null;
    }

    const payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    ) as UploadTokenPayload;

    if (
      typeof payload.uploadId !== "string" ||
      payload.uploadId.trim().length === 0 ||
      payload.uploadId.length > 1024 ||
      typeof payload.fileKey !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.zip$/i.test(
        payload.fileKey,
      ) ||
      !Number.isSafeInteger(payload.fileSize) ||
      payload.fileSize <= 0 ||
      payload.fileSize > MAX_FILE_SIZE ||
      !Number.isSafeInteger(payload.storeId) ||
      payload.storeId <= 0 ||
      !Number.isSafeInteger(payload.exp) ||
      (!allowExpired && payload.exp <= Math.floor(Date.now() / 1000))
    ) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function verifyUploadToken(token: string) {
  return verifyToken(token);
}

export function verifyUploadTokenForAbort(token: string) {
  return verifyToken(token, true);
}
