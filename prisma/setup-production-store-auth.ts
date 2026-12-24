import "dotenv/config";
import { createInterface } from "node:readline";
import { prisma } from "../src/configs/prisma";
import { hashPassword } from "../src/lib/auth/password";

function verifyProductionDatabase() {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error("DATABASE_URL is not configured.");
  }

  const url = new URL(connectionString);

  const isProductionDatabase =
    url.hostname === "aws-0-eu-west-1.pooler.supabase.com" &&
    url.port === "6543" &&
    url.pathname === "/postgres";

  if (!isProductionDatabase) {
    throw new Error(
      "This script only runs against the configured production database.",
    );
  }
}

function ask(question: string): Promise<string> {
  const rl = createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer);
    });
  });
}

function askHidden(question: string): Promise<string> {
  const stdin = process.stdin;

  if (!stdin.isTTY || !stdin.setRawMode) {
    throw new Error("Password input requires an interactive terminal.");
  }

  return new Promise((resolve, reject) => {
    let password = "";

    const cleanup = () => {
      stdin.off("data", onData);
      stdin.setRawMode(false);
      stdin.pause();
    };

    const onData = (data: Buffer) => {
      for (const char of data.toString()) {
        if (char === "\u0003") {
          cleanup();
          process.stdout.write("\n");
          reject(new Error("Password setup cancelled."));
          return;
        }

        if (char === "\r" || char === "\n") {
          cleanup();
          process.stdout.write("\n");
          resolve(password);
          return;
        }

        if (char === "\u007f" || char === "\b") {
          password = password.slice(0, -1);
          continue;
        }

        if (char >= " " && char !== "\u007f") {
          password += char;
        }
      }
    };

    process.stdout.write(question);
    stdin.setRawMode(true);
    stdin.resume();
    stdin.on("data", onData);
  });
}

async function main() {
  verifyProductionDatabase();

  const stores = await prisma.store.findMany({
    select: {
      id: true,
      name: true,
      slug: true,
    },
    orderBy: {
      id: "asc",
    },
  });

  if (stores.length === 0) {
    console.log("No stores found in the database.");
    return;
  }

  console.log("\nAvailable stores:\n");

  for (const store of stores) {
    console.log(`${store.id}. ${store.name} (${store.slug})`);
  }

  const selectedId = Number(await ask("\nEnter the store ID: "));

  if (!Number.isInteger(selectedId)) {
    throw new Error("Invalid store ID.");
  }

  const store = stores.find((item) => item.id === selectedId);

  if (!store) {
    throw new Error("Store not found.");
  }

  const existingStore = await prisma.store.findUnique({
    where: { id: store.id },
    select: { passwordHash: true },
  });

  if (existingStore?.passwordHash) {
    throw new Error(
      "This store already has credentials. No changes were made.",
    );
  }

  const password = await askHidden("Enter new store password: ");

  if (password.length < 4) {
    throw new Error("Password must contain at least 4 characters.");
  }

  const confirmation = await askHidden("Confirm store password: ");

  if (password !== confirmation) {
    throw new Error("Passwords do not match.");
  }

  const passwordHash = await hashPassword(password);

  const result = await prisma.store.updateMany({
    where: {
      id: store.id,
      passwordHash: null,
    },
    data: {
      passwordHash,
    },
  });

  if (result.count !== 1) {
    throw new Error(
      "Credentials were not saved. The store may have been updated elsewhere.",
    );
  }

  console.log(`\nCredentials successfully configured for ${store.name}.`);
}

main()
  .catch((error) => {
    console.error("Store credential setup failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
