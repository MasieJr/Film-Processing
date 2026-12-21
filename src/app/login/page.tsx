"use client";

import { useActionState } from "react";
import { authenticateAdmin } from "./action";
import Image from "next/image";

const initialState = { error: "" };

export default function LoginPage() {
  const [state, formAction, isPending] = useActionState(
    authenticateAdmin,
    initialState,
  );
  return (
    <main className="min-h-screen bg-white dark:bg-[#1e1e1e] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-[#F3F4F6] dark:bg-[#2c2c2c] rounded-3xl shadow-xl border border-[#41B544] overflow-hidden">
        <div className="p-8 pb-6 flex flex-col items-center border-b border-[#41B544]">
          <div className="relative w-48 h-16 mb-4">
            <Image
              src="/logo.png"
              alt="Foto First Lab"
              fill
              className="object-contain"
            />
          </div>

          <h1 className="text-xl font-bold text-gray-900 dark:text-white">
            Store Dashboard Login
          </h1>
        </div>

        <form action={formAction} className="p-8 space-y-6">
          <div>
            <label
              htmlFor="slug"
              className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2"
            >
              Store identifier
            </label>

            <input
              id="slug"
              name="slug"
              type="text"
              required
              autoComplete="username"
              className="dark:bg-[#252525] bg-gray-50 w-full px-4 py-3 rounded-xl border border-[#41B544]"
              placeholder="e.g. cresta"
            />
          </div>

          <div>
            <label
              htmlFor="password"
              className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2"
            >
              Store password
            </label>

            <input
              id="password"
              name="password"
              type="password"
              required
              autoComplete="current-password"
              className="dark:bg-[#252525] bg-gray-50 w-full px-4 py-3 text-center text-xl rounded-xl border border-[#41B544]"
            />
          </div>

          {state?.error && (
            <p className="text-sm text-red-500 font-medium text-center">
              {state.error}
            </p>
          )}

          <button
            type="submit"
            disabled={isPending}
            className="w-full py-4 rounded-xl bg-[#41B544] text-white font-bold text-lg hover:bg-brand/90 active:scale-[0.98] transition-all shadow-lg shadow-brand/20 disabled:opacity-50"
          >
            {isPending ? "Signing in..." : "Access Dashboard"}
          </button>
        </form>
      </div>
    </main>
  );
}
