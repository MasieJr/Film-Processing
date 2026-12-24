import {
  AbortMultipartUploadCommand,
  CreateMultipartUploadCommand,
} from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { S3 } from "@/configs/cloudflare";
import { getStoreSession } from "@/lib/auth/store-session";
import { randomUUID } from "node:crypto";
import { createUploadToken } from "@/lib/auth/upload-token";

const MAX_FILE_SIZE = 2.5 * 1024 * 1024 * 1024; // 2.5 GiB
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
    const { filename, contentType, fileSize } = body;
    if (
      typeof filename !== "string" ||
      filename.trim().length === 0 ||
      filename.length > 255 ||
      !filename.trim().toLowerCase().endsWith(".zip")
    ) {
      return NextResponse.json(
        { error: "A valid ZIP filename is required" },
        { status: 400 },
      );
    }
    if (
      contentType !== "application/zip" &&
      contentType !== "application/x-zip-compressed"
    ) {
      return NextResponse.json(
        { error: "Only ZIP files are allowed" },
        { status: 400 },
      );
    }

    if (
      typeof fileSize !== "number" ||
      !Number.isSafeInteger(fileSize) ||
      fileSize <= 0 ||
      fileSize > MAX_FILE_SIZE
    ) {
      return NextResponse.json(
        { error: "File size must be between 1 byte and 2.5 GiB" },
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
    const fileKey = `${randomUUID()}.zip`;
    const command = new CreateMultipartUploadCommand({
      Bucket: bucketName,
      Key: fileKey,
      ContentType: contentType,
    });
    const result = await S3.send(command);
    if (!result.UploadId) {
      throw new Error("R2 did not return a multipart upload ID");
    }
    let uploadToken: string;

    try {
      uploadToken = createUploadToken({
        uploadId: result.UploadId,
        fileKey,
        fileSize,
        storeId: session.storeId,
      });
    } catch (error) {
      try {
        await S3.send(
          new AbortMultipartUploadCommand({
            Bucket: bucketName,
            Key: fileKey,
            UploadId: result.UploadId,
          }),
        );
      } catch (abortError) {
        console.error("Failed to clean up multipart upload:", abortError);
      }
      throw error;
    }

    return NextResponse.json({
      uploadToken,
      fileKey,
    });
  } catch (error) {
    console.error("Error initiating multipart upload:", error);
    return NextResponse.json(
      { error: "Failed to initiate upload" },
      { status: 500 },
    );
  }
}
