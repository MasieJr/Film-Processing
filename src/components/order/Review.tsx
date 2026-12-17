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
    <div className="w-full max-w-lg mx-auto px-5 py-6 flex flex-col flex-1">
      <SectionHeader
        heading="4. Review"
        subHeading="Please check and verify your order details"
      />
      <div className="border rounded-md p-3 space-y-3 border-ffblue dark:border-ffgreen">
        <div>
          <EditSection
            title="Your Details"
            goToSection={() => changeSection(1)}
          />
          <div className="ml-5 space-y-1 text-sm">
            <p>
              Name & Surname:{" "}
              <span className="font-semibold">{order.customerName}</span>
            </p>
            <p>
              Email address:{" "}
              <span className="font-semibold break-all">{order.email}</span>
            </p>
            <p>
              Phone number: <span className="font-semibold">{order.phone}</span>
            </p>
          </div>
        </div>
        <hr className="border-ffblue dark:border-ffgreen" />
        <div>
          <EditSection title="Film" goToSection={() => changeSection(2)} />
          <div className="flex flex-row gap-3 items-start">
            <Image
              alt="film canister"
              src="/images/colourplus.webp"
              width={80}
              height={80}
              className="shrink-0 object-contain"
            />

            <div className="min-w-0 flex-1 space-y-1 text-sm">
              <p>
                Type: <span className="font-semibold">{order.filmtype}</span>
              </p>
              <p>
                Quantity:{" "}
                <span className="font-semibold">{order.quantity}</span>
              </p>
              <p>
                Negatives:{" "}
                <span className="font-semibold">
                  {order.keepNegatives ? "Keep for collection" : "Discard"}
                </span>
              </p>
              <p>
                Half-frame:{" "}
                <span className="font-semibold">
                  {order.isHalfFrame ? "Yes" : "No"}
                </span>
              </p>
            </div>
          </div>
        </div>
        <hr className="border-ffblue dark:border-ffgreen" />
        <div>
          <EditSection title="Services" goToSection={() => changeSection(3)} />
          <div className="ml-5 space-y-1 text-sm">
            <p>
              Service: <span className="font-semibold">{order.services}</span>
            </p>
            {(order.services === "Print Only" ||
              order.services === "Print and email") && (
              <>
                <p>
                  Print Size:{" "}
                  <span className="font-semibold">
                    {order.selectedSize ?? "Not selected"}
                  </span>
                </p>
                <p>
                  Finish:{" "}
                  <span className="font-semibold">
                    {order.selectedFinish ?? "Not selected"}
                  </span>
                </p>
              </>
            )}
          </div>
        </div>
      </div>
      <div className="rounded-md bg-ffblue/50 dark:bg-ffgreen/50 p-3 flex items-center justify-between mt-4">
        <span className="text-lg font-medium">Total Price</span>
        <span className="text-2xl font-bold">R{price}</span>
      </div>
      <div className="mt-auto pt-8">
        <SectionButton
          changeSection={changeSection}
          currentSection={currentSection}
          onSubmit={submitOrder}
          isSubmitting={isSubmitting}
        />
      </div>
    </div>
  );
}
