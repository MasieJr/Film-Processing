import { AbortMultipartUploadCommand } from "@aws-sdk/client-s3";
import { NextResponse } from "next/server";
import { S3 } from "@/configs/cloudflare";
import { getStoreSession } from "@/lib/auth/store-session";
import { verifyUploadTokenForAbort } from "@/lib/auth/upload-token";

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
    const token = verifyUploadTokenForAbort(uploadToken);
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
    await S3.send(
      new AbortMultipartUploadCommand({
        Bucket: bucketName,
        Key: token.fileKey,
        UploadId: token.uploadId,
      }),
    );
    return NextResponse.json({
      success: true,
      message: "Multipart upload aborted",
    });
  } catch (error) {
    console.error("Error aborting multipart upload:", error);
    return NextResponse.json(
      { error: "Failed to abort upload" },
      { status: 500 },
    );
  }
}
