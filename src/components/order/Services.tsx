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
  servicesObj,
  printsSizesObj,
  finishesObj,
} from "@/lib/services";
import SectionHeader from "./sections/SectionHeader";
import RadioCard from "./services/RadioCard";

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
  const isPrinting =
    form.services === "Print Only" || form.services === "Print and email";

  const handleNext = () => {
    //user can select email and leave the other nulls since no printing
    if (!form.services) {
      setShowErrors(true);
      return;
    } else if (
      // if service has printing in it check if size and finish are not null
      isPrinting &&
      (form.selectedSize === null || form.selectedFinish === null)
    ) {
      setShowErrors(true);
      return;
    }
    changeSection(currentSection + 1);
  };

  const selectService = (index: number, type: string) => {
    setShowErrors(false);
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
          ...(selectedService !== "Print and email"
            ? {
                selectedSize: null,
                selectedFinish: null,
              }
            : {}),
        });
        if (selectedService !== "Print and email") {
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
  const serviceError = showErrors && form.services == null;
  const sizeError = showErrors && form.selectedSize == null;
  const finishError = showErrors && form.selectedFinish == null;
  return (
    <div className="w-full max-w-lg mx-auto px-5 py-6 flex flex-col flex-1">
      <SectionHeader
        heading="3. Services"
        subHeading="
        Please selected the services you want us to do."
      />
      <div className="space-y-3 min-h-0">
        <RadioCard
          type="service"
          label="Select Service"
          object={servicesObj}
          selectedIndex={indexes.service}
          onChange={selectService}
          gridColumns={"grid-cols-2"}
          error={serviceError}
        />
        {isPrinting && (
          <RadioCard
            type="size"
            label="Print Size"
            object={printsSizesObj}
            selectedIndex={indexes.size}
            onChange={selectService}
            gridColumns="grid-cols-1"
            error={sizeError}
          />
        )}
        {isPrinting && (
          <RadioCard
            type="finish"
            label="Paper Finish"
            object={finishesObj}
            selectedIndex={indexes.finish}
            onChange={selectService}
            gridColumns="grid-cols-2"
            error={finishError}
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
