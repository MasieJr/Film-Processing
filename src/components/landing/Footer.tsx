import Link from "next/link";

export default function Footer() {
  return (
    <footer className="border-t border-ffblue dark:border-ffgreen py-12 ">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-6 text-sm text-gray-700 dark:text-gray-400">
        <p>
          © {new Date().getFullYear()}{" "}
          <a href="masieseremu.co.za" target="_blank">
            Masie Seremu
          </a>
          . All rights reserved.
        </p>
        <div className="flex gap-6">
          <Link
            href="/privacy"
            className="dark:hover:text-white hover:text-black transition-colors"
          >
            Privacy Policy
          </Link>
          <Link
            href="/terms"
            className="dark:hover:text-white hover:text-black transition-colors"
          >
            Terms of Service
          </Link>
        </div>
      </div>
    </footer>
  );
}
