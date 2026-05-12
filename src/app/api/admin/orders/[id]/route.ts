// Admin Order Status Update API
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";
import { notifyOrderStatusChange } from "@/lib/notifications";

async function requireAdmin(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return false;
  const role = (token as any).role;
  return role === "ADMIN" || role === "STAFF";
}

export async function PATCH(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const { id } = await params;
  const body = await req.json();
  const { status } = body;

  const validStatuses = ["PROCESSING", "PACKED", "IN_TRANSIT", "OUT_FOR_DELIVERY", "DELIVERED", "CANCELLED", "RTO"];
  if (!validStatuses.includes(status)) {
    return NextResponse.json({ error: "Invalid status" }, { status: 400 });
  }

  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: { user: { select: { name: true, email: true, phone: true } }, items: { take: 1, include: { product: { select: { name: true } } } } },
    });

    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });

    // Prevent updates on already delivered/cancelled orders
    if (["DELIVERED", "CANCELLED"].includes(order.status) && order.status !== status) {
      return NextResponse.json({ error: `Cannot change status of a ${order.status} order` }, { status: 400 });
    }

    // If cancelling, restock items
    if (status === "CANCELLED" && order.status !== "CANCELLED") {
      const items = await prisma.orderItem.findMany({ where: { orderId: id } });
      for (const item of items) {
        await prisma.product.update({
          where: { id: item.productId },
          data: { stock: { increment: item.quantity } },
        });
      }
    }

    // If flagging as RTO, create an RTOFlag record
    if (status === "RTO") {
      await prisma.rTOFlag.create({
        data: { userId: order.userId, orderId: id, reason: "COD delivery rejected" },
      });
    }

    const updatedOrder = await prisma.order.update({
      where: { id },
      data: { status },
    });

    // Trigger mock notification
    notifyOrderStatusChange({
      orderId: id,
      status,
      customerName: order.user?.name || "Customer",
      customerEmail: order.user?.email || "",
      customerPhone: order.user?.phone || "",
      total: order.total,
      firstItem: order.items[0]?.product?.name || "your order",
    });

    return NextResponse.json({ success: true, order: updatedOrder });
  } catch (err) {
    console.error("Order update error:", err);
    return NextResponse.json({ error: "Failed to update order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await params;
  try {
    const order = await prisma.order.findUnique({
      where: { id },
      include: {
        user: { select: { name: true, email: true, phone: true } },
        items: { include: { product: { select: { name: true, images: true, brand: true } } } },
      },
    });
    if (!order) return NextResponse.json({ error: "Order not found" }, { status: 404 });
    return NextResponse.json({ order });
  } catch {
    return NextResponse.json({ error: "Failed to fetch order" }, { status: 500 });
  }
}
