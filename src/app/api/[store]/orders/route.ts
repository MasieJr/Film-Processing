import { NextResponse } from "next/server";
import { prisma } from "@/configs/prisma";
import { getStoreSession } from "@/lib/auth/store-session";

export async function GET(request: Request) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    console.log(session.storeId);
    const orders = await prisma.order.findMany({
      where: {
        store_id: session.storeId,
      },
      orderBy: {
        createdAt: "desc",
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
