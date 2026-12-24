import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";
import { getStoreSession } from "@/lib/auth/store-session";

// mark waiting order tp collected for the store
export async function PATCH() {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const orders = await prisma.order.updateMany({
      where: {
        status: "Waiting",
        store_id: session.storeId,
      },
      data: {
        status: "Collected",
      },
    });
    return NextResponse.json(orders);
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}
