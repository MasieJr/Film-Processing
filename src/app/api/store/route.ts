import { NextResponse } from "next/server";
import { getStoreSession } from "@/lib/auth/store-session";

export async function GET() {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    return NextResponse.json({ store: session.storeName });
  } catch (error) {
    console.error("Failed to get store session:", error);
    return NextResponse.json(
      { error: "Failed to fetch store" },
      { status: 500 },
    );
  }
}
