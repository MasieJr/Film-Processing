import { NextResponse } from "next/server";
import { Prisma } from "@prisma/client";
import { prisma } from "@/configs/prisma";
import { resend } from "@/configs/resend";
import { createDownloadToken } from "@/lib/auth/download-token";
import { getStoreSession } from "@/lib/auth/store-session";

const FROM_EMAIL = "Foto First Cresta <film@masieseremu.co.za>";
const STORE_BCC = "fotocresta@gmail.com";
const ALLOWED_STATUSES = [
  "Pending",
  "Waiting",
  "Completed",
  "Downloaded",
  "Blank",
] as const;

const ALLOWED_TYPES = ["Print", "Blank"] as const;

function escapeHtml(value: unknown): string {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

function wrapEmailTemplate(bodyHtml: string): string {
  const baseUrl = process.env.NEXT_PUBLIC_BASE_URL ?? "";
  return `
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
                        <img alt="Foto First Icon" src="${baseUrl}/icon.png" style="display:block;outline:none;border:none;text-decoration:none;max-width:100%;border-radius:8px" width="100" />
                      </td>
                    </tr>
                  </tbody>
                </table>
                ${bodyHtml}
                <table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
                  <tbody style="width:100%">
                    <tr style="width:100%">
                      <td align="center" data-id="__react-email-column">
                        <img alt="Welcome to the Bigger Picture" src="${baseUrl}/banner.jpg" style="display:block;outline:none;border:none;text-decoration:none;max-width:100%;border-radius:8px" width="100%" />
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
</table>`;
}

function handleRouteError(error: unknown) {
  if (
    error instanceof Prisma.PrismaClientKnownRequestError &&
    error.code === "P2025"
  ) {
    return NextResponse.json({ error: "Order not found" }, { status: 404 });
  }
  console.error("Database Update Error:", error);
  return NextResponse.json(
    { error: "Failed to update order" },
    { status: 500 },
  );
}

// Upload customer order and email download link
export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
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
    const data = body as Record<string, unknown>;
    if (data.status === undefined && data.fileUrl === undefined) {
      return NextResponse.json(
        { error: "No valid fields provided for update" },
        { status: 400 },
      );
    }
    if (
      data.status !== undefined &&
      (typeof data.status !== "string" ||
        !ALLOWED_STATUSES.includes(
          data.status as (typeof ALLOWED_STATUSES)[number],
        ))
    ) {
      return NextResponse.json(
        { error: "Invalid order status" },
        { status: 400 },
      );
    }
    const fileKeyPattern =
      /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.zip$/;
    if (data.fileUrl !== undefined && data.fileUrl !== null) {
      if (
        typeof data.fileUrl !== "string" ||
        !fileKeyPattern.test(data.fileUrl.trim())
      ) {
        return NextResponse.json(
          { error: "Invalid file key" },
          { status: 400 },
        );
      }
    }
    const { id: orderId } = await params;
    const updateData: Prisma.OrderUpdateInput = {};
    if (data.status !== undefined) updateData.status = data.status;
    if (typeof data.fileUrl === "string") {
      updateData.fileUrl = data.fileUrl.trim();
      updateData.uploadedAt = new Date();
    } else if (data.fileUrl === null) {
      updateData.fileUrl = null;
      updateData.uploadedAt = null;
    }
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
    });
    if (data.fileUrl) {
      const token = createDownloadToken(updatedOrder);
      const downloadLink = `${process.env.NEXT_PUBLIC_BASE_URL}/download/${orderId}?token=${token}`;
      const customerName = escapeHtml(updatedOrder.customerName);
      const { error: emailError } = await resend.emails.send({
        from: FROM_EMAIL,
        to: updatedOrder.email,
        bcc: STORE_BCC,
        subject: `Hi ${updatedOrder.customerName} Your photos are ready to download! 🎞️`,
        html: wrapEmailTemplate(`
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            <strong>Good day ${customerName}</strong>
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            Great news. Your order is ready to be downloaded.
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            Please note the download link is available for <span style="color:#ff0000">7 Days</span>. Please download it as soon as possible.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <table align="center" width="100%" border="0" cellpadding="0" cellspacing="0" role="presentation">
            <tbody style="width:100%">
              <tr style="width:100%">
                <td align="center" data-id="__react-email-column">
                  <a href="${downloadLink}" style="background-color:#10a400; border-radius:10px; color:#ffffff; display:inline-block; font-family:-apple-system, BlinkMacSystemFont, sans-serif; font-size:22px; font-weight:bold; line-height:55px; text-align:center; text-decoration:none; width:280px; -webkit-text-size-adjust:none;" target="_blank">
                    Download Files
                  </a>
                </td>
              </tr>
            </tbody>
          </table>
          <p style="margin:0;padding:0;font-size:14px;padding-top:1.5em;padding-bottom:0.5em;color:#666666;text-align:center;">
            If the button above doesn't work, copy and paste this link into your browser:<br/>
            <a href="${downloadLink}" style="color:#10a400;word-break:break-all;">${downloadLink}</a>
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <p style="margin:0;padding:0;font-size:19px;padding-top:0.5em;padding-bottom:0.5em">
            Thank You for choosing Foto First Cresta to develop your Film.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
        `),
      });
      if (emailError) {
        console.error("Resend Error:", emailError);
        return NextResponse.json(
          {
            error: "Order updated, but email failed to send",
            order: updatedOrder,
          },
          { status: 502 },
        );
      }
    }
    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    return handleRouteError(error);
  }
}

// Update customer order and send Print / Blank notification email
export async function POST(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const session = await getStoreSession();
    if (!session) {
      return NextResponse.json({ error: "Unauthorised" }, { status: 401 });
    }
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
    const data = body as Record<string, unknown>;
    if (
      data.status !== undefined &&
      (typeof data.status !== "string" ||
        !ALLOWED_STATUSES.includes(
          data.status as (typeof ALLOWED_STATUSES)[number],
        ))
    ) {
      return NextResponse.json(
        { error: "Invalid order status" },
        { status: 400 },
      );
    }
    if (
      typeof data.type !== "string" ||
      !ALLOWED_TYPES.includes(data.type as (typeof ALLOWED_TYPES)[number])
    ) {
      return NextResponse.json(
        { error: "Invalid order type" },
        { status: 400 },
      );
    }
    const { id: orderId } = await params;
    const existingOrder = await prisma.order.findUnique({
      where: { id: orderId },
      select: { quantity: true },
    });
    if (!existingOrder) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (
      data.type === "Blank" &&
      (!Number.isSafeInteger(data.blankCount) ||
        (data.blankCount as number) <= 0 ||
        (data.blankCount as number) > existingOrder.quantity)
    ) {
      return NextResponse.json(
        { error: "Invalid blank count" },
        { status: 400 },
      );
    }
    const updateData: Prisma.OrderUpdateInput = {};
    if (data.status !== undefined) updateData.status = data.status;
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: updateData,
    });
    const customerName = escapeHtml(updatedOrder.customerName);
    if (data.type === "Print") {
      const services = escapeHtml(updatedOrder.services);
      const totalPrice = escapeHtml(updatedOrder.totalPrice);
      const { error: emailError } = await resend.emails.send({
        from: FROM_EMAIL,
        to: updatedOrder.email,
        bcc: STORE_BCC,
        subject: `Hi ${updatedOrder.customerName} Your photos are ready for Collection 🎞️`,
        html: wrapEmailTemplate(`
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            <strong>Good day ${customerName}</strong>
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            Great news! Your film has been processed and your physical prints are ready for collection.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            You can pop into <strong>Foto First Cresta</strong> at your earliest convenience to pick them up. Just provide your name at the counter.
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            You selected: ${services}.
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            The total cost of your order is R${totalPrice}
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            We look forward to seeing you in-store soon!
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
        `),
      });
      if (emailError) {
        console.error("Resend Error:", emailError);
        return NextResponse.json(
          {
            error: "Order updated, but email failed to send",
            order: updatedOrder,
          },
          { status: 502 },
        );
      }
    }
    if (data.type === "Blank") {
      const blankCount = escapeHtml(data.blankCount);
      const { error: emailError } = await resend.emails.send({
        from: FROM_EMAIL,
        to: updatedOrder.email,
        bcc: STORE_BCC,
        subject: `Hi ${updatedOrder.customerName} Your film came out blank`,
        html: wrapEmailTemplate(`
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            <strong>Good day ${customerName}</strong>
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            We have finished processing your recent film order, but unfortunately, we have some bad news.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            During development, we discovered that <span style="color:#ff0000;font-weight:bold;">${blankCount} of your rolls</span> came out completely blank.
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            Blank film is usually caused by the film not catching properly on the camera's take-up spool, meaning it never advanced through the camera while you were shooting. It can also be caused by a faulty shutter or severely expired film.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
          <p style="margin:0;padding:0;font-size:18px;padding-top:0.5em;padding-bottom:0.5em">
            Please feel free to bring your camera into Foto First Cresta! Our lab technicians would be more than happy to inspect it and show you how to safely load your next roll to ensure this doesn't happen again.
          </p>
          <p style="margin:0;padding:0;font-size:1em;padding-top:0.5em;padding-bottom:0.5em">
            <br />
          </p>
        `),
      });
      if (emailError) {
        console.error("Resend Error:", emailError);
        return NextResponse.json(
          {
            error: "Order updated, but email failed to send",
            order: updatedOrder,
          },
          { status: 502 },
        );
      }
    }
    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (error) {
    return handleRouteError(error);
  }
}
