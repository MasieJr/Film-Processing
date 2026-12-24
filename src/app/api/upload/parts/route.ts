import { UploadPartCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { S3 } from "@/configs/cloudflare";
import { getStoreSession } from "@/lib/auth/store-session";
import { verifyUploadToken } from "@/lib/auth/upload-token";

const PART_SIZE = 64 * 1024 * 1024; // 64 MiB

const MAX_PARTS_PER_REQUEST = 4;

export async function POST(request: Request) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    let body;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Invalid JSON request body" },
        { status: 400 },
      );
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }
    const { uploadToken, partNumbers } = body;
    if (typeof uploadToken !== "string" || uploadToken.length > 4096) {
      return NextResponse.json(
        { error: "Invalid upload token" },
        { status: 400 },
      );
    }

    const token = verifyUploadToken(uploadToken);

    if (!token || token.storeId !== session.storeId) {
      return NextResponse.json(
        { error: "Invalid or expired upload token" },
        { status: 403 },
      );
    }
    if (
      !Array.isArray(partNumbers) ||
      partNumbers.length === 0 ||
      partNumbers.length > MAX_PARTS_PER_REQUEST
    ) {
      return NextResponse.json(
        { error: "Invalid number of upload parts requested" },
        { status: 400 },
      );
    }

    const expectedPartCount = Math.ceil(token.fileSize / PART_SIZE);
    const validPartNumbers = partNumbers.every(
      (partNumber) =>
        Number.isInteger(partNumber) &&
        partNumber >= 1 &&
        partNumber <= expectedPartCount,
    );
    if (!validPartNumbers || new Set(partNumbers).size !== partNumbers.length) {
      return NextResponse.json(
        { error: "Invalid part numbers" },
        { status: 400 },
      );
    }
    const bucketName = process.env.R2_BUCKET_NAME;
    if (!bucketName) {
      console.error("R2_BUCKET_NAME is not configured");
      return NextResponse.json(
        { error: "Upload service is not configured" },
        { status: 500 },
      );
    }
    const signedParts = await Promise.all(
      partNumbers.map(async (partNumber: number) => {
        const expectedPartSize = Math.min(
          PART_SIZE,
          token.fileSize - (partNumber - 1) * PART_SIZE,
        );
        const command = new UploadPartCommand({
          Bucket: bucketName,
          Key: token.fileKey,
          UploadId: token.uploadId,
          PartNumber: partNumber,
          ContentLength: expectedPartSize,
        });
        const url = await getSignedUrl(S3, command, {
          expiresIn: 3600,
          signableHeaders: new Set(["content-length"]),
        });
        return {
          partNumber,
          url,
        };
      }),
    );
    return NextResponse.json({
      parts: signedParts,
    });
  } catch (error) {
    console.error("Error generating multipart URLs:", error);
    return NextResponse.json(
      { error: "Failed to generate upload URLs" },
      { status: 500 },
    );
  }
}
