// Orders API - Place order with inventory reservation
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = await req.json();
  const { items, total, address } = body;

  if (!items?.length || !total || !address) {
    return NextResponse.json({ error: "Invalid order data" }, { status: 400 });
  }

  try {
    // Use a transaction to reserve stock atomically
    const order = await prisma.$transaction(async (tx) => {
      // Check & reserve stock for each item
      for (const item of items) {
        const product = await tx.product.findUnique({
          where: { id: item.productId },
          select: { id: true, stock: true, name: true },
        });
        if (!product) throw new Error(`Product not found`);
        if (product.stock < item.quantity) throw new Error(`Insufficient stock for ${product.name}`);

        // Decrement stock
        await tx.product.update({
          where: { id: item.productId },
          data: { stock: { decrement: item.quantity } },
        });
      }

      // Create the order
      const userId = (session.user as any).id;
      const newOrder = await tx.order.create({
        data: {
          userId,
          total,
          address,
          status: "PROCESSING",
          items: {
            create: items.map((item: any) => ({
              productId: item.productId,
              quantity: item.quantity,
              price: item.price,
              variant: item.variant,
            })),
          },
        },
      });

      return newOrder;
    });

    return NextResponse.json({ success: true, orderId: order.id }, { status: 201 });
  } catch (err: any) {
    console.error("Order error:", err);
    return NextResponse.json({ error: err.message || "Failed to place order" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  const session = await auth();
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const userId = (session.user as any).id;
  const isAdmin = (session.user as any).role === "ADMIN";

  try {
    const orders = await prisma.order.findMany({
      where: isAdmin ? {} : { userId },
      include: { items: { include: { product: { select: { name: true, images: true } } } }, user: { select: { name: true, email: true, phone: true } } },
      orderBy: { createdAt: "desc" },
    });
    return NextResponse.json({ orders });
  } catch (err) {
    return NextResponse.json({ error: "Failed to fetch orders" }, { status: 500 });
  }
}
