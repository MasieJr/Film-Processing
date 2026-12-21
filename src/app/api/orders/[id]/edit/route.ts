import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";
import { getStoreSession } from "@/lib/auth/store-session";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const { id: orderId } = await params;
    const body = await request.json();
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { status: true },
    });

    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    const updated = await prisma.order.update({
      where: { id: orderId },
      data: {
        ...(body.customerName !== undefined && {
          customerName: body.customerName,
        }),
        ...(body.email !== undefined && { email: body.email }),
        ...(body.phone !== undefined && { phone: body.phone }),
        // Only allow changing status if the order is currently Pending
        ...(existingOrder.status === "Pending" &&
          body.status !== undefined && {
            status:
              body.status === true || body.status === "Completed"
                ? "Completed"
                : "Pending",
          }),
      },
    });

    return NextResponse.json(updated);
  } catch (error) {
    console.error("API Update Error:", error);
    return NextResponse.json(
      { error: "Internal Server Error" },
      { status: 500 },
    );
  }
}
