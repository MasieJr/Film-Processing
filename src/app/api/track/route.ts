import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const email = searchParams.get("email")?.trim().toLowerCase();
    if (!email || email.length > 254) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 },
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address" },
        { status: 400 },
      );
    }
    const orders = await prisma.order.findMany({
      where: {
        email: email,
      },
      take: 50,
      orderBy: {
        createdAt: "desc",
      },
      select: {
        customerName: true,
        services: true,
        status: true,
        createdAt: true,
      },
    });
    if (orders.length === 0) {
      return NextResponse.json(
        { error: "No orders found for this email address." },
        { status: 404 },
      );
    }
    return NextResponse.json(orders, {
      headers: { "Cache-Control": "private, no-store" },
    });
  } catch (error) {
    console.error("Tracking API Error:", error);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
