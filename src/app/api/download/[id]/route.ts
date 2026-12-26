import { GetObjectCommand } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { NextResponse } from "next/server";
import { S3 } from "@/configs/cloudflare";
import { prisma } from "@/configs/prisma";
import {
  authorizedDownloadTimeRemaining,
  isDownloadToken,
} from "@/lib/auth/download-token";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const token = new URL(request.url).searchParams.get("token");
    const unavailable = () => NextResponse.redirect(new URL("/", request.url));
    if (!isDownloadToken(token)) return unavailable();

    const order = await prisma.order.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fileUrl: true,
        status: true,
        uploadedAt: true,
      },
    });

    if (!order?.fileUrl || !order.uploadedAt) return unavailable();
    const remainingMs = authorizedDownloadTimeRemaining(order, token);
    if (remainingMs === null) return unavailable();
    const expiresIn = Math.min(300, Math.floor(remainingMs / 1000));
    if (expiresIn < 1) return unavailable();

    const bucket = process.env.R2_BUCKET_NAME;
    if (!bucket) throw new Error("R2_BUCKET_NAME is not configured");
    const redirectUrl = await getSignedUrl(
      S3,
      new GetObjectCommand({ Bucket: bucket, Key: order.fileUrl }),
      { expiresIn },
    );

    if (order.status !== "Downloaded") {
      const result = await prisma.order.updateMany({
        where: {
          id,
          email: order.email,
          fileUrl: order.fileUrl,
          uploadedAt: order.uploadedAt,
        },
        data: { status: "Downloaded" },
      });
      if (result.count === 0) return unavailable();
    }
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("Download Route Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
