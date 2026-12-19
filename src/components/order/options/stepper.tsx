type StepperProps = {
  quantity: number;
  increment: () => void;
  decrement: () => void;
  half?: number;
};

export default function Stepper({
  quantity,
  increment,
  decrement,
  half,
}: StepperProps) {
  return (
    <div className="flex w-full items-center">
      <button
        type="button"
        onClick={decrement}
        disabled={half ? quantity <= 1 : quantity <= 0}
        aria-label="Decrease quantity"
        className="flex min-h-12 min-w-14 items-center justify-center rounded-l-xl border border-ffblue bg-ffblue text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-ffgreen dark:bg-ffgreen"
      >
        <span className="text-2xl font-bold">−</span>
      </button>
      <output
        aria-live="polite"
        aria-label={`Quantity: ${quantity}`}
        className="flex min-h-12 min-w-20 flex-1 items-center justify-center border-y border-ffblue bg-white text-xl font-bold dark:border-ffgreen dark:bg-[#1a1a1a]"
      >
        {quantity}
      </output>
      <button
        type="button"
        onClick={increment}
        disabled={half ? quantity === half : false}
        aria-label="Increase quantity"
        className="flex min-h-12 min-w-14 items-center justify-center rounded-r-xl border border-ffblue bg-ffblue text-white transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 dark:border-ffgreen dark:bg-ffgreen"
      >
        <span className="text-2xl font-bold">+</span>
      </button>
    </div>
  );
}
