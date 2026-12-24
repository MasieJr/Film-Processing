import "server-only";

import { cookies } from "next/headers";
import { prisma } from "@/configs/prisma";

import { verifySession, SESSION_COOKIE } from "@/lib/auth/session";

export async function getStoreSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  const session = verifySession(token);

  if (!session) {
    return null;
  }
  const store = await prisma.store.findUnique({
    where: {
      id: session.storeId,
    },
    select: {
      id: true,
      slug: true,
    },
  });
  if (!store) {
    return null;
  }
  return {
    storeId: store.id,
    storeName: store.slug,
  };
}
