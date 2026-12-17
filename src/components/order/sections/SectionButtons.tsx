import { useEffect, useRef } from "react";
import { ArrowLeft, ArrowRight, LoaderCircle } from "lucide-react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { stores } from "@/lib/stores";

type SectionButtonProps = {
  currentSection: number;
  changeSection: (newSection: number) => void;
  onNext?: () => void;
  onSubmit?: () => void;
  isSubmitting?: boolean;
};

export default function SectionButton({
  currentSection,
  changeSection,
  onNext,
  onSubmit,
  isSubmitting = false,
}: SectionButtonProps) {
  const submitLock = useRef(false);

  useEffect(() => {
    if (!isSubmitting) {
      submitLock.current = false;
    }
  }, [isSubmitting]);

  const params = useParams<{ store: string }>();
  const store = stores[params.store as keyof typeof stores];

  const handleContinue = () => {
    if (isSubmitting) return;
    if (onNext) {
      onNext();
    } else {
      changeSection(currentSection + 1);
    }
  };

  const handleSubmit = () => {
    if (submitLock.current || isSubmitting) return;
    submitLock.current = true;
    onSubmit?.();
  };

  const isLastSection = currentSection === 4;
  const isFirstSection = currentSection === 1;

  return (
    <div className="flex items-center justify-between gap-3 pt-4">
      {isFirstSection && (
        <Link
          href={`/${store.slug}/`}
          className="flex items-center gap-1 text-lg active:scale-95 disabled:opacity-50"
        >
          <ArrowLeft size={20} />
          Back
        </Link>
      )}
      {currentSection > 1 && (
        <button
          type="button"
          disabled={isSubmitting}
          className="flex items-center gap-1 text-lg active:scale-95 disabled:opacity-50"
          onClick={() => changeSection(currentSection - 1)}
        >
          <ArrowLeft size={20} />
          Back
        </button>
      )}

      {!isLastSection ? (
        <button
          type="button"
          disabled={isSubmitting}
          className="text-white ml-auto flex items-center gap-2 rounded-xl bg-ffgreen p-4 text-lg font-bold active:scale-95 disabled:opacity-50 dark:bg-ffblue"
          onClick={handleContinue}
        >
          Continue
          <ArrowRight size={20} />
        </button>
      ) : (
        <button
          type="button"
          disabled={isSubmitting || submitLock.current}
          className="text-white ml-auto flex items-center gap-2 rounded-xl bg-ffgreen p-4 text-lg font-bold active:scale-95 disabled:opacity-50 dark:bg-ffblue"
          onClick={handleSubmit}
        >
          {isSubmitting ? (
            <>
              Placing order...
              <LoaderCircle size={20} className="animate-spin" />
            </>
          ) : (
            <>
              Place order
              <ArrowRight size={20} />
            </>
          )}
        </button>
      )}
    </div>
  );
}
