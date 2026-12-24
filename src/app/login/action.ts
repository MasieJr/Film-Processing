"use server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/configs/prisma";
import { verifyPassword } from "@/lib/auth/password";
import {
  createSession,
  SESSION_COOKIE,
  SESSION_MAX_AGE,
} from "@/lib/auth/session";

type LoginState = {
  error: string;
};

export async function authenticateAdmin(
  _prevState: LoginState,
  formData: FormData,
): Promise<LoginState> {
  const slugValue = formData.get("slug");
  const passwordValue = formData.get("password");
  if (typeof slugValue !== "string" || typeof passwordValue !== "string") {
    return { error: "Invalid login details." };
  }
  const slug = slugValue.trim().toLowerCase();
  const password = passwordValue;
  if (!slug || slug.length > 100 || !password || password.length > 1024) {
    return { error: "Invalid store identifier or password." };
  }

  const store = await prisma.store.findUnique({
    where: { slug },
    select: {
      id: true,
      passwordHash: true,
    },
  });

  if (!store?.passwordHash) {
    return { error: "Invalid store identifier or password." };
  }

  const isValid = await verifyPassword(store.passwordHash, password);

  if (!isValid) {
    return { error: "Invalid store identifier or password." };
  }
  const sessionToken = createSession(store.id);
  const cookieStore = await cookies();

  cookieStore.set(SESSION_COOKIE, sessionToken, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: SESSION_MAX_AGE,
    path: "/",
  });
  redirect(`/admin`);
}
