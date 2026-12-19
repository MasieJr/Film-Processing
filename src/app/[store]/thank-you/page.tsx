import Link from "next/link";
import { CheckCircle, Mail, ArrowRight, Clock } from "lucide-react";
import ThankYouNote from "@/components/ThankYouNote";
import { getStore } from "@/lib/stores";
import { notFound } from "next/navigation";
import Image from "next/image";

type Props = {
  params: Promise<{
    store: string;
  }>;
};

export default async function ThankYouPage({ params }: Props) {
  const { store: slug } = await params;

  const store = getStore(slug);

  if (!store) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-white dark:bg-[#1e1e1e] flex p-5 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="p-5 space-y-4 max-w-lg mx-auto">
        <div className="space-y-2">
          <h2 className="text-4xl font-bold">Order Received!</h2>
          <p className="text-base text-gray-700 dark:text-gray-400 font-semibold">
            Thank you! Your order has been successfully placed.
          </p>
        </div>
        <div className="w-full dark:bg-[#252525] bg-gray-50 rounded-2xl p-4 text-left mb-4 space-y-3 border border-ffblue dark:border-ffgreen">
          <h3 className="font-bold text-sm text-gray-700 dark:text-gray-400 uppercase tracking-wider">
            What happens next?
          </h3>
          <ThankYouNote
            icon={Mail}
            heading="Check Your Email"
            text="We have sent a confirmation email with your full order details. (Don't forget to check your spam folder!)"
          />
          <ThankYouNote
            icon={Clock}
            heading="Turnaround Time"
            text={
              <>
                Please note it takes{" "}
                <span className="text-red-500">7 Days</span> to process the film
                unless stated otherwise. Please ask the sales Person for an{" "}
                <span className="text-red-500">ESTIMATE TURNAROUND</span>
              </>
            }
          />
        </div>
        <div className="relative w-full overflow-hidden rounded-lg">
          <Image
            alt="Film rolls ready for processing"
            src="/images/banner.webp"
            width={400}
            height={300}
            className="w-full h-auto object-cover"
            priority
          />
        </div>
        <Link
          href={`/${slug}`}
          className="w-full px-8 py-4 flex items-center justify-center gap-2 bg-ffgreen text-2xl font-bold rounded-lg transition-transform active:scale-[0.98] active:opacity-90 text-white"
        >
          Done
        </Link>
      </div>
    </div>
  );
}
