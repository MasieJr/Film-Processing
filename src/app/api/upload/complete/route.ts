import {
  CompleteMultipartUploadCommand,
  ListPartsCommand,
} from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { S3 } from "@/configs/cloudflare";
import { getStoreSession } from "@/lib/auth/store-session";
import { verifyUploadToken } from "@/lib/auth/upload-token";

const MAX_PARTS = 40;
const PART_SIZE = 64 * 1024 * 1024;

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
    const { uploadToken } = body;
    if (typeof uploadToken !== "string") {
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
    const bucketName = process.env.R2_BUCKET_NAME;
    if (!bucketName) {
      console.error("R2_BUCKET_NAME is not configured");
      return NextResponse.json(
        { error: "Upload service is not configured" },
        { status: 500 },
      );
    }
    // Retrieve the parts that actually exist in R2.
    const listParts = await S3.send(
      new ListPartsCommand({
        Bucket: bucketName,
        Key: token.fileKey,
        UploadId: token.uploadId,
      }),
    );
    const uploadedParts = listParts.Parts ?? [];
    const expectedPartCount = Math.ceil(token.fileSize / PART_SIZE);
    if (
      uploadedParts.length !== expectedPartCount ||
      uploadedParts.length > MAX_PARTS ||
      listParts.IsTruncated
    ) {
      return NextResponse.json(
        { error: "Invalid uploaded parts" },
        { status: 400 },
      );
    }
    // Validate and prepare parts in ascending order.
    const parts = uploadedParts.sort(
      (a, b) => (a.PartNumber ?? 0) - (b.PartNumber ?? 0),
    );
    let totalSize = 0;
    for (let i = 0; i < parts.length; i++) {
      const part = parts[i];
      if (
        part.PartNumber !== i + 1 ||
        !part.ETag ||
        !part.Size ||
        !Number.isSafeInteger(part.Size) ||
        part.Size <= 0 ||
        part.Size !== Math.min(PART_SIZE, token.fileSize - i * PART_SIZE)
      ) {
        return NextResponse.json(
          { error: "Invalid uploaded part metadata" },
          { status: 400 },
        );
      }
      totalSize += part.Size;
    }

    if (totalSize !== token.fileSize) {
      return NextResponse.json(
        { error: "Uploaded file size does not match the expected size" },
        { status: 400 },
      );
    }

    await S3.send(
      new CompleteMultipartUploadCommand({
        Bucket: bucketName,
        Key: token.fileKey,
        UploadId: token.uploadId,
        MultipartUpload: {
          Parts: parts.map((part) => ({
            PartNumber: part.PartNumber!,
            ETag: part.ETag!,
          })),
        },
      }),
    );

    return NextResponse.json({
      success: true,
      fileKey: token.fileKey,
    });
  } catch (error) {
    console.error("Error completing multipart upload:", error);

    return NextResponse.json(
      { error: "Failed to complete upload" },
      { status: 500 },
    );
  }
}
