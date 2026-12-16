import Image from "next/image";
import EditSection from "./review/EditSection";
import SectionHeader from "./sections/SectionHeader";
import SectionButton from "./sections/SectionButtons";
import { OrderFormData } from "@/lib/services";

type reviewProps = {
  changeSection: (section: number) => void;
  price: number;
  order: OrderFormData;
  currentSection: number;
  submitOrder: () => void;
  isSubmitting: boolean;
};

export default function Review({
  changeSection,
  price,
  order,
  currentSection,
  submitOrder,
  isSubmitting,
}: reviewProps) {
  return (
    <div className="min-h-screen mt-2 max-w-lg mx-auto p-5 space-y-3">
      <SectionHeader
        heading="4. Review"
        subHeading="Please check and verify your order details"
      />
      <div className="border rounded-md p-3 space-y-2 border-ffblue dark:border-ffgreen">
        <div>
          <EditSection
            title="Your Details"
            goToSection={() => changeSection(1)}
          />
          <p className="ml-5">
            Name & Surname:{" "}
            <span className="font-bold">{order.customerName}</span>
            <br />
            Email address: <span className="font-bold">{order.email}</span>{" "}
            <br />
            Phone number: <span className="font-bold">{order.phone}</span>
          </p>
        </div>
        <hr className="border-ffblue dark:border-ffgreen" />
        <div>
          <EditSection title="Film" goToSection={() => changeSection(2)} />
          <div className="flex flex-row gap-3 items-center">
            <Image
              alt="film canister"
              //will make image update to the type of film later on
              src={"/images/colourplus.webp"}
              width={80}
              height={80}
            />
            <p>
              Type: <span className="font-bold">{order.filmtype}</span> <br />
              Quantity: <span className="font-bold">{order.quantity}</span>
              <br />
              Negative:{" "}
              <span className="font-bold">
                {order.keepNegatives
                  ? "Keep for collection."
                  : "Discard/Throw Away"}{" "}
              </span>{" "}
              <br />
              Half-frame:
              <span className="font-bold">
                {order.isHalfFrame ? "Yes" : "No"}
              </span>
            </p>
          </div>
        </div>
        <hr className="border-ffblue dark:border-ffgreen" />
        <div>
          <EditSection title="Services" goToSection={() => changeSection(3)} />
          <p className="ml-5">
            Service: <span className="font-bold">{order.services}</span> <br />
            Print Size:{" "}
            <span className="font-bold">
              {order.selectedSize ? order.selectedSize : "N/A"}
            </span>{" "}
            <br />
            Finish:{" "}
            <span className="font-bold">
              {order.selectedFinish ? order.selectedFinish : "N/A"}
            </span>{" "}
            <br />
          </p>
        </div>
      </div>
      <div className="rounded-md bg-ffblue/50 dark:bg-ffgreen/50 p-3">
        <p className="text-3xl">
          Total Price: <span className="font-bold">R{price}</span>
        </p>
      </div>
      <SectionButton
        changeSection={changeSection}
        currentSection={currentSection}
        onSubmit={submitOrder}
        isSubmitting={isSubmitting}
      />
    </div>
  );
}
