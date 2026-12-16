"use client";

import { useMemo, useState } from "react";
import RadioGroup from "@/components/RadioGroup";
import TextInput from "@/components/TextInput";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { stores } from "@/lib/stores";
import Details from "@/components/order/Details";
import Sections from "@/components/order/Sections";
import FilmOptions from "@/components/order/FilmOptions";
import Services from "@/components/order/Services";
import Review from "@/components/order/Review";
import {
  devSurcharge,
  OrderFormData,
  prices,
  printPrices,
  RadioIndexes,
  surcharges,
} from "@/lib/services";

export default function OrderStorePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedSection, setSelectedSection] = useState(1);
  const router = useRouter();

  const params = useParams<{ store: string }>();
  const store = stores[params.store as keyof typeof stores];
  if (!store) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Store not found</h1>
      </main>
    );
  }
  {
    const [indexes, setIndexes] = useState<RadioIndexes>({
      service: -1,
      size: -1,
      finish: -1,
    });

    const [form, setForm] = useState<OrderFormData>({
      customerName: "",
      email: "",
      phone: "",
      quantity: 0,
      salesPerson: "",
      services: null,
      selectedSize: null,
      selectedFinish: null,
      keepNegatives: null,
      filmtype: "35mm",
      isHalfFrame: null,
      halfFrameQty: 0,
    });
    const isPrintService =
      form.services === "Print Only" || form.services === "Print and email";

    const totalPrice = useMemo(() => {
      const qty = form.quantity || 0;
      const hfQty = form.halfFrameQty || 0;

      if (isPrintService) {
        const printUnitPrice = printPrices[indexes.size] ?? 0;
        const extraPrints = hfQty * (surcharges[indexes.size] ?? 0);

        return printUnitPrice * qty + extraPrints;
      }

      if (form.services === "Develop only") {
        const devPrice = prices[indexes.service] ?? 0;
        return devPrice * qty;
      }

      const devUnitPrice = prices[indexes.service] ?? 0;

      return devSurcharge * hfQty + devUnitPrice * qty;
    }, [
      form.quantity,
      form.halfFrameQty,
      form.services,
      indexes.size,
      indexes.service,
      isPrintService,
    ]);

    const updateFields = (fields: Partial<OrderFormData>) => {
      setForm((prev) => ({ ...prev, ...fields }));
    };

    const updateIndexes = (fields: Partial<RadioIndexes>) => {
      setIndexes((prev) => ({ ...prev, ...fields }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
      setIsSubmitting(true);
      try {
        const response = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...form,
            store: params.store,
          }),
        });

        const data = await response.json();

        if (data.success || response.ok) {
          router.push(`/${params.store}/thank-you`);
        } else {
          alert("Failed to submit order: " + data.error);
        }
      } catch (error) {
        console.error("Error submitting order:", error);
        alert("Something went wrong connecting to the server.");
      } finally {
        setIsSubmitting(false);
      }
    };
    return (
      <main className="bg-white dark:bg-[#1e1e1e] ">
        <Sections selectedSection={selectedSection} />
        {selectedSection === 1 && (
          <Details
            form={form}
            salesPersons={store.salesPersons}
            currentSection={selectedSection}
            updateFields={updateFields}
            changeSection={setSelectedSection}
          />
        )}
        {selectedSection === 2 && (
          <FilmOptions
            quantity={form.quantity}
            isHalfFrame={form.isHalfFrame}
            keepNegatives={form.keepNegatives}
            currentSection={selectedSection}
            updateFields={updateFields}
            changeSection={setSelectedSection}
          />
        )}
        {selectedSection === 3 && (
          <Services
            form={form}
            indexes={indexes}
            price={totalPrice}
            handleSubmit={() => handleSubmit}
            isSubmitting={isSubmitting}
            changeSection={setSelectedSection}
            updateFields={updateFields}
            currentSection={selectedSection}
            changeIndex={updateIndexes}
          />
        )}
        {selectedSection === 4 && (
          <Review
            order={form}
            price={totalPrice}
            changeSection={setSelectedSection}
            currentSection={selectedSection}
          />
        )}
      </main>
    );
  }
}
