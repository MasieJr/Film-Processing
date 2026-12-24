import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";

export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;

    // 1. Fetch the order FIRST to make sure it's valid
    const order = await prisma.order.findUnique({
      where: { id: id },
      select: {
        fileUrl: true,
        status: true,
        uploadedAt: true,
      },
    });

    // 2. If no order, or no file attached, gracefully redirect to home
    if (!order || !order.fileUrl || !order.uploadedAt) {
      return NextResponse.redirect(new URL("/", request.url));
    }
    const EXPIRATION_DAYS = 7;
    const expirationTime =
      order.uploadedAt.getTime() + EXPIRATION_DAYS * 24 * 60 * 60 * 1000;
    if (Date.now() >= expirationTime) {
      return NextResponse.redirect(new URL("/", request.url));
    }

    if (order.status !== "Downloaded") {
      await prisma.order.update({
        where: { id: id },
        data: { status: "Downloaded" },
      });
    }
    const redirectUrl = `https://storage.film-process.masieseremu.co.za/${order.fileUrl}`;
    return NextResponse.redirect(redirectUrl);
  } catch (error) {
    console.error("Download Route Error:", error);
    return new NextResponse("Internal Server Error", { status: 500 });
  }
}
