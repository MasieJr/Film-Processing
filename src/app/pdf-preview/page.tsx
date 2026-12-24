"use client";

import OrderPdfTemplate from "@/components/OrderPdfTemplate";
import { OrderFormData } from "@/lib/services";

export default function PdfPreviewPage() {
  const mockOrder: OrderFormData = {
    customerName: "Jane Doe",
    email: "jane.doe@example.com",
    phone: "082 123 4567",
    quantity: 4,
    services: "Print and email",
    selectedSize: "10x15 cm",
    selectedFinish: "Matte",
    keepNegatives: true,
    createdAt: new Date(),
    filmtype: "35mm",
    halfFrameQty: 2,
    isHalfFrame: true,
    salesPerson: "masie",
  };

  return (
    <div className="min-h-screen bg-neutral-800 p-8 flex justify-center overflow-auto pb-24">
      <div className="shadow-2xl">
        <OrderPdfTemplate order={mockOrder} />
      </div>
    </div>
  );
}
