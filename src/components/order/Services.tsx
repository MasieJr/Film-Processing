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
  handleSubmit: () => void;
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
  const service = services[indexes.service];
  const [showErrors, setShowErrors] = useState<boolean>(false);
  const PRINTING_SERVICES = ["Print and email", "Print Only"] as const;
  const isPrinting = PRINTING_SERVICES.some((service) =>
    form.services?.includes(service),
  );

  const handleNext = () => {
    //user can select email and leave the other nulls since no printing
    if (form.services === null || form.services.length === 0) {
      setShowErrors(true);
      alert("please select a service for your film");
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
        changeIndex({ [type]: index });
        updateFields({ selectedSize: printsSizes[index] });
        break;
      case "service":
        changeIndex({ [type]: index });
        updateFields({ services: services[index] });
        break;
      case "finish":
        changeIndex({ [type]: index });
        updateFields({ selectedFinish: finishes[index] });
        break;
    }
  };

  return (
    <div className="min-h-screen mt-2 max-w-lg mx-auto p-5 space-y-3">
      <SectionHeader
        heading="3. Services"
        subHeading="
        Please selected the services you want us to do."
      />
      {/* redo the radio buttons into cards after  */}
      <div className="space-y-3">
        <RadioGroup
          type="service"
          label="Select Service"
          options={services}
          selectedIndex={indexes.service}
          onChange={selectService}
          price={prices}
        />
        {/* Prints Sizes */}
        {(service === "Print Only" || service === "Print and email") && (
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
        {(form.services === "Print Only" ||
          form.services === "Print and email") && (
          <RadioGroup
            type="finish"
            label="Paper Finish"
            options={finishes}
            selectedIndex={indexes.finish}
            onChange={selectService}
          />
        )}
      </div>
      <div className="fixed w-[90%] bottom-0 z-10 py-3 border-t bg-white dark:bg-[#1e1e1e] ">
        <div className="flex items-baseline space-x-2">
          <span className="text-xl font-bold">Total:</span>
          <span className="text-2xl font-bold text-red-500">R{price}</span>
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
