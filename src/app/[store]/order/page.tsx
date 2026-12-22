"use client";

import { useMemo, useRef, useState } from "react";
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
  const submissionLock = useRef(false);
  const router = useRouter();

  const params = useParams<{ store: string }>();
  const store = stores[params.store as keyof typeof stores];

  const [indexes, setIndexes] = useState<RadioIndexes>({
    service: -1,
    size: -1,
    finish: -1,
  });

  const [form, setForm] = useState<OrderFormData>({
    createdAt: "",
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
    const serviceNotSelected = !form.services;
    const qty = form.quantity || 0;
    const hfQty = serviceNotSelected ? 0 : form.halfFrameQty || 0;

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

  const submitOrder = async () => {
    if (submissionLock.current) return;
    submissionLock.current = true;
    setIsSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...form,
          totalPrice,
          store: params.store,
        }),
      });
      const data = await response.json();
      if (response.ok && data.success) {
        router.replace(`/${params.store}/thank-you`);
        return;
      }

      alert("Failed to submit order: " + (data.error ?? "Unknown error"));
    } catch (error) {
      console.error("Error submitting order:", error);
      alert("Something went wrong connecting to the server.");
    }
    submissionLock.current = false;
    setIsSubmitting(false);
  };

  if (!store) {
    return (
      <main className="min-h-screen flex items-center justify-center">
        <h1 className="text-2xl font-bold">Store not found</h1>
      </main>
    );
  }
  return (
    <main className="flex flex-col min-h-dvh w-full bg-white dark:bg-[#1e1e1e]">
      <Sections selectedSection={selectedSection} />
      <div className="flex-1 flex flex-col">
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
            halfFrameQty={form.halfFrameQty}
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
            submitOrder={submitOrder}
            isSubmitting={isSubmitting}
          />
        )}
      </div>
    </main>
  );
}
