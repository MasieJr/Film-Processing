import { OrderFormData } from "@/lib/services";
import { forwardRef } from "react";

type OrderPdfProps = {
  order: OrderFormData;
};

const OrderPdfTemplate = forwardRef<HTMLDivElement, OrderPdfProps>(
  ({ order }, ref) => {
    if (!order) return null;

    // Helper component for the square checkboxes
    const Checkbox = ({
      label,
      checked = false,
    }: {
      label: string;
      checked?: boolean;
    }) => (
      <div className="flex items-center space-x-2 mr-6">
        <div className="w-5 h-5 border-[1.5px] border-black flex items-center justify-center shrink-0">
          {checked && <div className="w-3 h-3 bg-black" />}
        </div>
        <span className="text-black whitespace-nowrap">{label}</span>
      </div>
    );

    const formatDateOut = (rawDate: Date | string) => {
      if (!rawDate) return "Unknown Date";

      const safeDateString =
        typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
      const dateObj = new Date(safeDateString);

      if (isNaN(dateObj.getTime())) return "Invalid Date";

      const day = String(dateObj.getDate()).padStart(2, "0");
      const month = dateObj.toLocaleString("en-GB", { month: "short" });
      const year = dateObj.getFullYear();

      return `${day} ${month} ${year}`;
    };

    const formatDate = (rawDate: Date | string) => {
      if (!rawDate) return "Unknown Date";

      const safeDateString =
        typeof rawDate === "string" ? rawDate.replace(" ", "T") : rawDate;
      const dateObj = new Date(safeDateString);

      if (isNaN(dateObj.getTime())) return "Invalid Date";

      const hours = String(dateObj.getHours()).padStart(2, "0");
      const minutes = String(dateObj.getMinutes()).padStart(2, "0");

      const day = String(dateObj.getDate()).padStart(2, "0");
      const month = dateObj.toLocaleString("en-GB", { month: "short" });
      const year = dateObj.getFullYear();

      return `${day} ${month} ${year} ${hours}:${minutes}`;
    };

    return (
      // 1. REF MOVED TO THE OUTERMOST DIV
      // 2. HEIGHT CHANGED TO 209mm (Magic number to prevent page spilling)
      // 3. ADDED overflow-hidden
      <div
        ref={ref}
        className="flex justify-start bg-white w-[297mm] h-[209mm] overflow-hidden box-border"
      >
        {/* The Print Styles MUST be inside the ref so the printer sees them */}
        <style type="text/css" media="print">
          {`
            @page { 
              size: landscape; 
              margin: 0mm !important; 
            }
            html, body {
              margin: 0 !important;
              padding: 5 !important;
              height: 100% !important;
              overflow: hidden !important;
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
          `}
        </style>

        {/* 4. Changed to flex-col and h-full to prevent vertical stretching */}
        {/* 5. Slightly reduced padding (p-10 instead of p-12) to give content breathing room */}
        <div className="p-12 bg-white text-black w-[148mm] h-full font-sans flex flex-col">
          {/* Title */}
          <h1 className="text-[32px] font-bold text-black tracking-tight mb-2">
            FILM DEVELOPMENT ORDER
          </h1>

          {/* Meta Info Row */}
          <div className="flex justify-between items-end mb-1 text-lg shrink-0">
            <p>
              Date In:{" "}
              <span className="font-bold border-b border-black pb-1">
                {formatDate(order.createdAt) || new Date().toLocaleDateString()}
              </span>
            </p>
            <p className="flex items-end">
              Date Out:{" "}
              <span className="font-bold border-b border-black text-red-500">
                {formatDateOut(
                  new Date(
                    new Date(order.createdAt).getTime() +
                      7 * 24 * 60 * 60 * 1000,
                  ),
                )}
              </span>
            </p>
          </div>

          {/* Customer Info */}
          <div className=" mb-1 text-lg shrink-0">
            <p>
              Customer Name:{" "}
              <span className="font-bold border-b border-black pb-1">
                {order.customerName}
              </span>
            </p>
            <p>
              Email:{" "}
              <span className="font-bold border-b border-black pb-1">
                {order.email}
              </span>
            </p>
            <p>
              Phone:{" "}
              <span className="font-bold border-b border-black pb-1">
                {order.phone}
              </span>
            </p>
          </div>

          {/* Film Details Section */}
          <div className="mb-2 flex-grow">
            <h2 className="text-xl font-bold text-black mb-2">Film Details:</h2>

            <div className="space-y-2 text-lg ml-2">
              {/* Film Type Line */}
              <div className="flex items-center">
                <span className="mr-4">- Film Type:</span>
                <div className="flex">
                  <Checkbox label="35mm" />
                  <Checkbox label="120" />
                  <div className="flex items-end">
                    <Checkbox label="Other:" />
                    <span className="inline-block border-b border-black w-24 -ml-4"></span>
                  </div>
                </div>
              </div>

              <p>
                - Number of Rolls:{" "}
                <span className="font-bold italic">{order.quantity}</span>
              </p>

              <p>
                - Scans:{" "}
                <span className="font-bold italic">{order.services}</span>
              </p>

              {/* Conditional rendering for Print sizing */}
              {order.services === "Print and email" ? (
                <p>
                  - Prints Size:{" "}
                  <span className="font-bold italic">
                    {order.selectedSize} {order.selectedFinish}
                  </span>
                </p>
              ) : (
                <p>
                  - Prints Size:{" "}
                  <span className="italic text-gray-400">N/A</span>
                </p>
              )}

              <p>
                - Keep :{" "}
                <span className="font-bold italic">
                  {order.keepNegatives ? "Yes" : "No"}
                </span>
              </p>

              <p>
                - Half-frame :{" "}
                <span
                  className={`font-bold italic ${order.isHalfFrame ? "text-red-500" : ""}`}
                >
                  {order.isHalfFrame
                    ? `Yes -  ${order.halfFrameQty} Rolls`
                    : "No"}
                </span>
              </p>

              <div className="flex items-center pt-2">
                <span className="mr-4">Paid:</span>
                <Checkbox label="Yes" />
                <Checkbox label="No" />
              </div>

              <p className="flex items-end pt-2">
                Staff Notes:{" "}
                <span className="inline-block border-b border-black flex-grow ml-2"></span>
              </p>
            </div>
          </div>

          {/* Footer Logo Area - mt-auto pushes this firmly to the bottom */}
          <div className="mt-auto shrink-0">
            <img
              src="/banner.jpg"
              alt="Company Logo"
              className="w-full h-auto object-contain"
              style={{ maxWidth: "650px", maxHeight: "205px" }}
            />
          </div>
        </div>
      </div>
    );
  },
);

OrderPdfTemplate.displayName = "OrderPdfTemplate";
export default OrderPdfTemplate;
