import { NextResponse } from "next/server";
import { resend } from "@/configs/resend";
import { prisma } from "@/configs/prisma";
import { getStoreSession } from "@/lib/auth/store-session";
import {
  services as availableServices,
  printsSizes,
  finishes,
  printPrices,
  surcharges,
  prices,
  devSurcharge,
} from "@/lib/services";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (char) => {
    const entities: Record<string, string> = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[char];
  });
}

//get orders for that store
export async function GET() {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
    const orders = await prisma.order.findMany({
      where: {
        store_id: session.storeId,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(orders);
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 },
    );
  }
}

// 2. POST: Customer submits a new order
export async function POST(request: Request) {
  try {
    let body: unknown;
    try {
      body = await request.json();
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Invalid request body" },
        { status: 400 },
      );
    }
    const orderData = body as Record<string, unknown>;
    const storeSlug =
      typeof orderData.store === "string" ? orderData.store.trim() : "";
    if (!/^[a-z0-9-]{1,50}$/.test(storeSlug)) {
      return NextResponse.json({ error: "Invalid store" }, { status: 400 });
    }
    const store = await prisma.store.findUnique({
      where: {
        slug: storeSlug,
      },
    });
    if (!store) {
      return NextResponse.json({ error: "Invalid store" }, { status: 400 });
    }
    const customerName =
      typeof orderData.customerName === "string"
        ? orderData.customerName.trim()
        : "";
    const email =
      typeof orderData.email === "string" ? orderData.email.trim() : "";
    const phone =
      typeof orderData.phone === "string" ? orderData.phone.trim() : "";
    if (!customerName || customerName.length > 100) {
      return NextResponse.json(
        { error: "Invalid customer name" },
        { status: 400 },
      );
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    const phoneRegex = /^\+?[0-9\s\-()]{10,15}$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email address provided" },
        { status: 400 },
      );
    }
    if (!phoneRegex.test(phone)) {
      return NextResponse.json(
        { error: "Invalid phone number provided" },
        { status: 400 },
      );
    }
    const quantity = orderData.quantity;
    const halfFrameQty = orderData.halfFrameQty;
    if (
      !Number.isSafeInteger(quantity) ||
      (quantity as number) <= 0 ||
      (quantity as number) > 100
    ) {
      return NextResponse.json({ error: "Invalid quantity" }, { status: 400 });
    }
    if (
      typeof orderData.keepNegatives !== "boolean" ||
      typeof orderData.isHalfFrame !== "boolean"
    ) {
      return NextResponse.json(
        { error: "Invalid film options" },
        { status: 400 },
      );
    }
    if (
      !Number.isSafeInteger(halfFrameQty) ||
      (halfFrameQty as number) < 0 ||
      (halfFrameQty as number) > (quantity as number)
    ) {
      return NextResponse.json(
        { error: "Invalid half-frame quantity" },
        { status: 400 },
      );
    }
    if (
      (orderData.isHalfFrame === true && (halfFrameQty as number) < 1) ||
      (orderData.isHalfFrame === false && halfFrameQty !== 0)
    ) {
      return NextResponse.json(
        { error: "Half-frame quantity does not match film selection" },
        { status: 400 },
      );
    }
    const salesPerson =
      typeof orderData.salesPerson === "string"
        ? orderData.salesPerson.trim()
        : "";
    const services =
      typeof orderData.services === "string" ? orderData.services.trim() : "";
    const selectedSize =
      typeof orderData.selectedSize === "string"
        ? orderData.selectedSize.trim()
        : null;
    const selectedFinish =
      typeof orderData.selectedFinish === "string"
        ? orderData.selectedFinish.trim()
        : null;
    if (!salesPerson || salesPerson.length > 100) {
      return NextResponse.json(
        { error: "Invalid salesperson" },
        { status: 400 },
      );
    }
    if (
      (orderData.selectedSize !== null &&
        orderData.selectedSize !== undefined &&
        selectedSize === null) ||
      (orderData.selectedFinish !== null &&
        orderData.selectedFinish !== undefined &&
        selectedFinish === null)
    ) {
      return NextResponse.json(
        { error: "Invalid order options" },
        { status: 400 },
      );
    }
    if (
      (selectedSize !== null && selectedSize.length > 100) ||
      (selectedFinish !== null && selectedFinish.length > 100)
    ) {
      return NextResponse.json(
        { error: "Order options are too long" },
        { status: 400 },
      );
    }
    if (!availableServices.includes(services)) {
      return NextResponse.json(
        { error: "Invalid service selected" },
        { status: 400 },
      );
    }
    const isPrinting = services === "Print and email";
    if (
      isPrinting &&
      (!printsSizes.includes(selectedSize ?? "") ||
        !finishes.includes(selectedFinish ?? ""))
    ) {
      return NextResponse.json(
        { error: "Invalid print options" },
        { status: 400 },
      );
    }
    if (!isPrinting && (selectedSize !== null || selectedFinish !== null)) {
      return NextResponse.json(
        { error: "Unexpected print options" },
        { status: 400 },
      );
    }
    const serviceIndex = availableServices.indexOf(services);
    let calculatedTotal: number;
    if (services === "Print and email") {
      const sizeIndex = printsSizes.indexOf(selectedSize!);
      calculatedTotal =
        printPrices[sizeIndex] * (quantity as number) +
        surcharges[sizeIndex] * (halfFrameQty as number);
    } else if (services === "Develop only") {
      calculatedTotal = prices[serviceIndex] * (quantity as number);
    } else {
      calculatedTotal =
        prices[serviceIndex] * (quantity as number) +
        devSurcharge * (halfFrameQty as number);
    }
    const newOrder = await prisma.order.create({
      data: {
        store: {
          connect: {
            id: store.id,
          },
        },
        customerName,
        email,
        phone,
        quantity: quantity as number,
        salesPerson,
        services,
        selectedSize,
        selectedFinish,
        keepNegatives: orderData.keepNegatives === true,
        totalPrice: calculatedTotal,
        filmType: "FilmRoll",
        isHalfFrame: orderData.isHalfFrame === true,
        halfFrameQty: halfFrameQty as number,
      },
    });
    const safeCustomerName = escapeHtml(customerName);
    const safeServices = escapeHtml(services);
    const safeTotalPrice = escapeHtml(String(calculatedTotal));
    try {
      await resend.emails.send({
        from: "Foto First Cresta <film@masieseremu.co.za>",
        to: email,
        bcc: "fotocresta@gmail.com",
        subject: `Hi ${safeCustomerName} Thank you for submitting your film! 🎞️`,
        html: `
    <table border="0" width="100%" cellpadding="0" cellspacing="0" role="presentation" align="center">
      <tbody>
        <tr>
          <td style="font-family:-apple-system, BlinkMacSystemFont, 'Segoe UI', 'Roboto', 'Oxygen', 'Ubuntu', 'Cantarell', 'Fira Sans', 'Droid Sans', 'Helvetica Neue', sans-serif;font-size:1em;min-height:100%;line-height:155%;background-color:#ffffff">
            <table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation" style="max-width:600px;align:center;width:100%;color:#000000;background-color:#ffffff;padding-top:20px;padding-right:20px;padding-bottom:20px;padding-left:20px;border-radius:20px;border-color:#000000;line-height:155%">
              <tbody>
                <tr style="width:100%">
                  <td>
                    <table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
                      <tbody style="width:100%">
                        <tr style="width:100%">
                          <td align="center" data-id="__react-email-column">
                            <img alt='The words "FOTO FIRST" are displayed in large, bold, blue letters with a green outline and a 3D effect.' src="${process.env.NEXT_PUBLIC_BASE_URL}/icon.png" style="display:block;outline:none;border:none;text-decoration:none;max-width:100%;border-radius:8px" width="100" />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      <strong>Good day </strong><strong>${safeCustomerName}</strong>
                    </p>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      Thank You for submitting your film with us.
                    </p>
                    <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
                      <br />
                    </p>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      Please note it takes <span style="color:#ff0000">7 Days</span> to process the film unless stated otherwise. Please ask the sales Person for an <span style="color:#ff0000">ESTIMATE TURNAROUND</span>.
                    </p>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      You have selected to have your film ${safeServices}.
                    </p>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      The total cost of your order is R${safeTotalPrice}
                    </p>
                    <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
                      <br />
                    </p>
                    <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
                      Feel free to contact us if you have any questions.
                    </p>
                    <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
                      <br />
                    </p>
                    <table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
                      <tbody style="width:100%">
                        <tr style="width:100%">
                          <td align="center" data-id="__react-email-column">
                            <img alt='Logo for Foto First, a photographic and digital printing company, with the tagline "Welcome to the Bigger Picture."' src="${process.env.NEXT_PUBLIC_BASE_URL}/banner.jpg" style="display:block;outline:none;border:none;text-decoration:none;max-width:100%;border-radius:8px" width="100%" />
                          </td>
                        </tr>
                      </tbody>
                    </table>
                    <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
                      <br />
                    </p>
                  </td>
                </tr>
              </tbody>
            </table>
          </td>
        </tr>
      </tbody>
    </table>
  `,
      });
    } catch (emailError) {
      console.error("Order confirmation email failed:", emailError);
    }
    return NextResponse.json({ success: true, order: newOrder });
  } catch (error) {
    console.error("Database Error:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 },
    );
  }
}
