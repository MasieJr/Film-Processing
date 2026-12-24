import { Store } from "@/lib/stores";
import { ArrowRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export default function Header({ store }: { store: Store }) {
  return (
    <header className="sticky top-0 z-50 backdrop-blur">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-20 flex items-center justify-center">
        <h1 className="uppercase text-3xl font-bold tracking-tight text-ffgreen dark:text-ffblue">
          {store.name}
        </h1>
      </div>
    </header>
  );
}
