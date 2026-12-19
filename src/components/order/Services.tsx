import { useState } from "react";
import RadioGroup from "../RadioGroup";
import SectionButton from "./sections/SectionButtons";
import {
  services,
  prices,
  printPrices,
  printsSizes,
  finishes,
  surcharges,
  devSurcharge,
  OrderFormData,
  RadioIndexes,
} from "@/lib/services";
import SectionHeader from "./sections/SectionHeader";

type ServicesProps = {
  form: OrderFormData;
  indexes: RadioIndexes;
  isSubmitting: boolean;
  currentSection: number;
  price: number;
  changeSection: (section: number) => void;
  changeIndex: (fields: Partial<RadioIndexes>) => void;
  updateFields: (fields: Partial<OrderFormData>) => void;
};
export default function Services({
  form,
  indexes,
  currentSection,
  price,
  updateFields,
  changeSection,
  changeIndex,
}: ServicesProps) {
  // const service = services[indexes.service];
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const PRINTING_SERVICES = ["Print and email", "Print Only"] as const;
  const isPrinting =
    form.services === "Print Only" || form.services === "Print and email";

  const handleNext = () => {
    //user can select email and leave the other nulls since no printing
    if (!form.services) {
      setShowErrors(true);
      alert("Please select a service for your film");
      return;
    } else if (
      // if service has printing in it check if size and finish are not null
      isPrinting &&
      (form.selectedSize === null || form.selectedFinish === null)
    ) {
      setShowErrors(true);
      //temp alerts fix ui later
      alert("Please select the printing sizes or the paper finish");
      return;
    }
    changeSection(currentSection + 1);
  };

  const selectService = (index: number, type: string) => {
    switch (type) {
      case "size":
        changeIndex({ size: index });
        updateFields({ selectedSize: printsSizes[index] });
        break;
      case "service": {
        const selectedService = services[index];
        changeIndex({ service: index });
        updateFields({
          services: selectedService,
          ...(selectedService !== "Print Only" &&
          selectedService !== "Print and email"
            ? {
                selectedSize: null,
                selectedFinish: null,
              }
            : {}),
        });
        if (
          selectedService !== "Print Only" &&
          selectedService !== "Print and email"
        ) {
          changeIndex({ size: -1, finish: -1 });
        }
        break;
      }
      case "finish":
        changeIndex({ finish: index });
        updateFields({ selectedFinish: finishes[index] });
        break;
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto px-5 py-6 flex flex-col flex-1">
      <SectionHeader
        heading="3. Services"
        subHeading="
        Please selected the services you want us to do."
      />
      {/* redo the radio buttons into cards after  */}
      <div className="space-y-3 min-h-0">
        <RadioGroup
          type="service"
          label="Select Service"
          options={services}
          selectedIndex={indexes.service}
          onChange={selectService}
          price={prices}
        />
        {/* Prints Sizes */}
        {isPrinting && (
          <RadioGroup
            type="size"
            label="Print Size"
            options={printsSizes}
            selectedIndex={indexes.size}
            onChange={selectService}
            price={printPrices}
          />
        )}
        {/** --- Paper Finish --- **/}
        {isPrinting && (
          <RadioGroup
            type="finish"
            label="Paper Finish"
            options={finishes}
            selectedIndex={indexes.finish}
            onChange={selectService}
          />
        )}
      </div>
      <div className="mt-auto pt-8">
        <div className="rounded-md bg-ffblue/50 dark:bg-ffgreen/50 p-3 flex items-center justify-between mt-4">
          <span className="text-lg font-medium">Total Price</span>
          <span className="text-2xl font-bold">R{price}</span>
        </div>
        <SectionButton
          changeSection={changeSection}
          currentSection={currentSection}
          onNext={handleNext}
        />
      </div>
    </div>
  );
}
