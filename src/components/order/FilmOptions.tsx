import Image from "next/image";
import Strepper from "./options/stepper";
import Radio from "./options/radio";
import SectionButton from "./sections/SectionButtons";
import { OrderFormData } from "@/lib/services";

type FilmOptionsProps = {
  quantity: number;
  isHalfFrame: boolean | null;
  keepNegatives: boolean | null;
  currentSection: number;
  updateFields: (fields: Partial<OrderFormData>) => void;
  changeSection: (section: number) => void;
};

export default function FilmOptions({
  quantity,
  isHalfFrame,
  keepNegatives,
  currentSection,
  updateFields,
  changeSection,
}: FilmOptionsProps) {
  const decrement = () => {
    if (quantity <= 0) return;
    updateFields({ quantity: quantity - 1 });
  };

  const increment = () => {
    updateFields({ quantity: quantity + 1 });
  };

  const handleNext = () => {
    if (quantity <= 0 || isHalfFrame === null || keepNegatives === null) {
      ///temp alert might keep might not :)
      alert("Please complete all film options.");
      return;
    }
    changeSection(currentSection + 1);
  };

  return (
    <div className="min-h-screen mt-2 max-w-lg mx-auto p-5 space-y-3">
      <h1 className="text-4xl font-bold">2. Film Options</h1>
      <p className="text-xs text-gray-400">
        How many rolls are you developing and select your films options.
      </p>
      <div className="flex flex-row items-center justify-around">
        <Image
          alt="film canister"
          src={"/images/colourplus.webp"}
          width={100}
          height={100}
        />
        <div className="flex flex-col gap-2">
          <p>How many rolls?</p>
          <Strepper
            quantity={quantity}
            decrement={decrement}
            increment={increment}
          />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xl font-bold">Is Your film half frame?</p>
        <p className="text-xs text-gray-400">
          Please note if you select no and your film is indeed half frame it
          will be processed or printed as a single frame i.e two prints on one
          frame
        </p>
        <div className="grid grid-cols-2 gap-3">
          <Radio
            isSelected={isHalfFrame === true}
            option="Yes"
            description="Half-frame exposures(~72)"
            select={() => updateFields({ isHalfFrame: true })}
          />
          <Radio
            isSelected={isHalfFrame === false}
            option="No"
            description="Standard exposures(~36)"
            select={() => updateFields({ isHalfFrame: false })}
          />
        </div>
      </div>
      <div className="space-y-2">
        <p className="text-xl font-bold">Do you want your negatives back?</p>
        <div className="grid grid-cols-2 gap-3">
          <Radio
            isSelected={keepNegatives === true}
            option="Yes"
            description="Collect your negatives within 3 weeks after development"
            select={() => updateFields({ keepNegatives: true })}
          />
          <Radio
            isSelected={keepNegatives === false}
            option="No"
            description="Your negatives will be discarded after developemnt"
            select={() => updateFields({ keepNegatives: false })}
          />
        </div>
      </div>
      <SectionButton
        changeSection={changeSection}
        currentSection={currentSection}
        onNext={handleNext}
      />
    </div>
  );
}
