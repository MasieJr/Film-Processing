import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";
import { getStoreSession } from "@/lib/auth/store-session";
import { Prisma } from "@prisma/client";

const ALLOWED_STATUSES = [
  "Pending",
  "Waiting",
  "Completed",
  "Downloaded",
  "Blank",
] as const;

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }
    const data = body as Record<string, unknown>;
    const { id: orderId } = await params;
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId, store_id: session.storeId },
      select: { status: true },
    });
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    const allowedFields = ["customerName", "email", "phone", "status"];
    if (Object.keys(data).some((key) => !allowedFields.includes(key))) {
      return NextResponse.json(
        { error: "Unexpected field provided" },
        { status: 400 },
      );
    }
    const updateData: Prisma.OrderUpdateInput = {};
    if ("customerName" in data) {
      if (
        typeof data.customerName !== "string" ||
        !data.customerName.trim() ||
        data.customerName.trim().length > 100
      ) {
        return NextResponse.json(
          { error: "Invalid customer name" },
          { status: 400 },
        );
      }
      updateData.customerName = data.customerName.trim();
    }
    if ("email" in data) {
      const email = typeof data.email === "string" ? data.email.trim() : "";
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(email) || email.length > 254) {
        return NextResponse.json(
          { error: "Invalid email address provided" },
          { status: 400 },
        );
      }
      updateData.email = email;
    }
    if ("phone" in data) {
      if (typeof data.phone !== "string") {
        return NextResponse.json(
          { error: "Invalid phone number provided" },
          { status: 400 },
        );
      }
      const phone = data.phone.trim();
      const phoneRegex = /^\+?[0-9\s\-()]{10,15}$/;
      if (phone && !phoneRegex.test(phone)) {
        return NextResponse.json(
          { error: "Invalid phone number provided" },
          { status: 400 },
        );
      }
      updateData.phone = phone;
    }
    if ("status" in data) {
      if (
        typeof data.status !== "string" ||
        !ALLOWED_STATUSES.includes(
          data.status as (typeof ALLOWED_STATUSES)[number],
        )
      ) {
        return NextResponse.json(
          { error: "Invalid order status" },
          { status: 400 },
        );
      }
      updateData.status = data.status as (typeof ALLOWED_STATUSES)[number];
    }
    if (Object.keys(updateData).length === 0) {
      return NextResponse.json(
        { error: "No valid fields provided for update" },
        { status: 400 },
      );
    }
    const updated = await prisma.order.update({
      where: { id: orderId, store_id: session.storeId },
      data: updateData,
    });
    return NextResponse.json(updated);
  } catch (error) {
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    console.error("API Update Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
