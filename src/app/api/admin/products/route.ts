// Admin Products API — create/list products (Admin only)
import { NextRequest, NextResponse } from "next/server";
import { getToken } from "next-auth/jwt";
import { prisma } from "@/lib/prisma";

async function requireAdmin(req: NextRequest) {
  const token = await getToken({ req, secret: process.env.NEXTAUTH_SECRET });
  if (!token) return false;
  const role = (token as any).role;
  return role === "ADMIN" || role === "STAFF";
}

export async function POST(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json();
  const { name, slug, brand, sport, description, price, mrp, stock, skillLevel, isFeatured, images, features, tags } = body;

  if (!name || !slug || !brand || !sport || !description || !price || !mrp) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  if (price > mrp) {
    return NextResponse.json({ error: "Selling price cannot be greater than MRP" }, { status: 400 });
  }

  try {
    const product = await prisma.product.create({
      data: {
        name,
        slug,
        brand,
        sport,
        description,
        price: parseFloat(price),
        mrp: parseFloat(mrp),
        stock: parseInt(stock) || 0,
        skillLevel: skillLevel || "BEGINNER",
        isFeatured: isFeatured || false,
        images: images || [],
        features: features || [],
        tags: tags || [],
      },
    });
    return NextResponse.json({ success: true, product }, { status: 201 });
  } catch (err: any) {
    if (err.code === "P2002") {
      return NextResponse.json({ error: "A product with this name/slug already exists" }, { status: 409 });
    }
    console.error("Admin create product error:", err);
    return NextResponse.json({ error: "Failed to create product" }, { status: 500 });
  }
}

export async function GET(req: NextRequest) {
  if (!(await requireAdmin(req))) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  try {
    const products = await prisma.product.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, name: true, brand: true, sport: true, price: true, stock: true, isFeatured: true, skillLevel: true, images: true, createdAt: true },
    });
    return NextResponse.json({ products });
  } catch {
    return NextResponse.json({ error: "Failed to fetch products" }, { status: 500 });
  }
}
