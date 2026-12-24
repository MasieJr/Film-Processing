import Link from "next/link";

type ThankYouProps = {
  orderNumber: string;
};

export default function ThankYou({ orderNumber }: ThankYouProps) {
  const steps = [
    {
      icon: "📦",
      title: "Order confirmation",
      description: "Your order details have been received.",
    },
    {
      icon: "📷",
      title: "Film processing",
      description:
        "Our team will process your film and prepare your selected services.",
    },
    {
      icon: "🏬",
      title: "Ready for collection",
      description: "We'll notify you when your order is ready.",
    },
  ];

  return (
    <main className="min-h-dvh bg-[#F6F4ED] px-5 py-8">
      <div className="mx-auto flex w-full max-w-lg flex-col gap-8">
        <section className="flex flex-col items-center gap-4 text-center pt-6">
          <h2 className="text-3xl font-bold text-[#253D32]">Thank you!</h2>
          <p className="text-xl font-semibold text-[#253D32]">
            Your order has been submitted successfully
          </p>

          <p className="text-sm leading-relaxed text-[#657166]">
            Your film processing order has been successfully submitted. We're
            looking forward to bringing your memories back to life.
          </p>
        </section>

        {/* Order reference */}
        <section className="rounded-xl bg-[#E9E7DC] p-5">
          <p className="text-xs font-semibold tracking-wider text-[#526052]">
            YOUR ORDER REFERENCE
          </p>

          <p className="mt-2 text-xl font-bold text-[#253D32]">{orderNumber}</p>

          <div className="my-4 border-t border-[#D3D2C7]" />

          <p className="text-xs text-[#526052]">
            We'll notify you when your order progresses.
          </p>
        </section>

        {/* Next steps */}
        <section className="space-y-5">
          <h3 className="text-lg font-bold text-[#253D32]">
            What happens next?
          </h3>

          {steps.map((step, index) => (
            <div key={step.title} className="flex gap-4">
              <div className="flex size-11 shrink-0 items-center justify-center rounded-full bg-[#DDE8DA] text-xl">
                {step.icon}
              </div>

              <div className="space-y-1">
                <h4 className="font-semibold text-[#253D32]">{step.title}</h4>

                <p className="text-sm leading-relaxed text-[#657166]">
                  {step.description}
                </p>
              </div>
            </div>
          ))}
        </section>

        {/* Closing message */}
        <section className="rounded-xl bg-[#253D32] p-6 text-center">
          <h3 className="text-lg font-bold text-white">
            Every photo tells a story.
          </h3>

          <p className="mt-2 text-sm text-[#D8E1D6]">
            Thank you for trusting Foto First with yours.
          </p>
        </section>

        <Link
          href="/"
          className="rounded-xl bg-[#52785B] px-5 py-4 text-center font-semibold text-white transition hover:bg-[#3F6549]"
        >
          Back to home
        </Link>

        <p className="text-center text-xs text-[#8A8B7E]">
          Foto First · Keeping memories alive.
        </p>
      </div>
    </main>
  );
}
