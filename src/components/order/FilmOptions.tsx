import Image from "next/image";
import Stepper from "./options/stepper";
import Radio from "./options/radio";
import SectionButton from "./sections/SectionButtons";
import { OrderFormData } from "@/lib/services";
import { useState } from "react";

type FilmOptionsProps = {
  quantity: number;
  halfFrameQty: number;
  isHalfFrame: boolean | null;
  keepNegatives: boolean | null;
  currentSection: number;
  updateFields: (fields: Partial<OrderFormData>) => void;
  changeSection: (section: number) => void;
};

export default function FilmOptions({
  quantity,
  halfFrameQty,
  isHalfFrame,
  keepNegatives,
  currentSection,
  updateFields,
  changeSection,
}: FilmOptionsProps) {
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const decrement = (type: string) => {
    switch (type) {
      case "quantity":
        if (quantity <= 0) return;
        updateFields({ quantity: quantity - 1 });
        break;
      case "half":
        if (halfFrameQty <= 1) return;
        updateFields({ halfFrameQty: halfFrameQty - 1 });
        break;
    }
  };

  const increment = (type: string) => {
    switch (type) {
      case "quantity":
        updateFields({ quantity: quantity + 1 });
        break;
      case "half":
        if (halfFrameQty === quantity) return;
        updateFields({ halfFrameQty: halfFrameQty + 1 });
        break;
    }
  };

  const handleNext = () => {
    if (quantity <= 0 || isHalfFrame === null || keepNegatives === null) {
      setShowErrors(true);
      return;
    }
    changeSection(currentSection + 1);
  };
  const quantityError = showErrors && !quantity;
  const negativesError = keepNegatives === null && showErrors;
  const halfFrameError = isHalfFrame === null && showErrors;
  return (
    <div className="w-full max-w-lg mx-auto px-5 py-6 flex flex-col flex-1">
      <div className="space-y-1.5">
        <h1 className="text-4xl font-bold">2. Film Options</h1>
        <p className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
          How many rolls are you developing and select your films options.
        </p>
      </div>
      <div className="flex flex-row items-center justify-around py-2">
        <Image
          alt="film canister"
          src={"/images/colourplus.webp"}
          width={100}
          height={100}
          priority
        />
        <div className="flex flex-col">
          {quantityError && (
            <p className="text-xs font-bold text-red-500 animate-bounce">
              **Please add quantity**
            </p>
          )}
          <p className="font-bold">How many rolls?</p>
          <Stepper
            quantity={quantity}
            decrement={() => decrement("quantity")}
            increment={() => increment("quantity")}
          />
        </div>
      </div>
      <div className="space-y-3">
        <div className="space-y-2">
          <p className="text-xl font-bold">Is Your film half frame?</p>
          <p className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
            Please note: If you{" "}
            <span className="text-amber-500">SELECT NO</span> and your film is
            actually half-frame, it will be{" "}
            <span className="text-amber-500">
              PROCESSED AS A STANDARD 36-EXPOSURE ROLL
            </span>
            .
          </p>
          {halfFrameError && (
            <p className="text-xs text-red-500 font-bold animate-bounce">
              **Please select an option**
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Radio
              isSelected={isHalfFrame === true}
              option="Yes"
              description="Half-frame exposures(~72)"
              select={() =>
                updateFields({ isHalfFrame: true, halfFrameQty: 1 })
              }
              error={halfFrameError}
            />
            <Radio
              isSelected={isHalfFrame === false}
              option="No"
              description="Standard exposures(~36)"
              select={() =>
                updateFields({ isHalfFrame: false, halfFrameQty: 0 })
              }
              error={halfFrameError}
            />
          </div>
          {isHalfFrame && quantity > 1 && (
            <div className="flex flex-row">
              <p className="text-sm font-semibold text-gray-700 dark:text-gray-400">
                How many of the {quantity} rolls are half-frame
              </p>
              <Stepper
                decrement={() => decrement("half")}
                increment={() => increment("half")}
                quantity={halfFrameQty}
                half={quantity}
              />
            </div>
          )}
        </div>
        <div className="space-y-2">
          <p className="text-xl font-bold">Do you want your negatives back?</p>
          <p className="text-sm text-gray-700 dark:text-gray-400 font-semibold">
            No extra charge to keep. If you want your negatives cut into sleeves
            please request at collection.
          </p>
          {negativesError && (
            <p className="text-xs text-red-500 font-bold animate-bounce">
              **Please select an option**
            </p>
          )}
          <div className="grid grid-cols-2 gap-3">
            <Radio
              isSelected={keepNegatives === true}
              option="Yes"
              description="Please collect within 3 weeks"
              select={() => updateFields({ keepNegatives: true })}
              error={negativesError}
            />
            <Radio
              isSelected={keepNegatives === false}
              option="No"
              description="Discarded after developemnt"
              select={() => updateFields({ keepNegatives: false })}
              error={negativesError}
            />
          </div>
        </div>
      </div>
      <div className="mt-auto pt-8">
        <SectionButton
          changeSection={changeSection}
          currentSection={currentSection}
          onNext={handleNext}
        />
      </div>
    </div>
  );
}
