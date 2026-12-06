import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma"; // Import prisma from the dedicated lib file
import { averageRating } from "@/lib/reviews";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const {
      name, price, category, image, fullDescription, stock, brand,
      isFeatured, isBestSeller, isNewArrival, tags,
      discountActive, discountPercentage
    } = body;

    // Validate the discount rate server-side: must be 0-100 when provided.
    let discountPct = 0;
    if (discountPercentage !== undefined && discountPercentage !== null && discountPercentage !== "") {
      discountPct = parseInt(discountPercentage);
      if (Number.isNaN(discountPct) || discountPct < 0 || discountPct > 100) {
        return NextResponse.json(
          { success: false, error: "İndirim oranı 0 ile 100 arasında olmalıdır" },
          { status: 400 }
        );
      }
    }

    // find or create category
    const categoryRecord = await prisma.category.upsert({
      where: { name: category || "skincare" },
      update: {},
      create: { name: category || "skincare" },
    });

    const newProduct = await prisma.product.create({
      data: {
        name,
        price: parseFloat(price),
        categoryId: categoryRecord.id,
        image,
        description: fullDescription || "",
        brand: brand || "Glamour",
        stock: parseInt(stock) || 10,
        rating: 5.0,
        isFeatured: !!isFeatured,
        isBestSeller: !!isBestSeller,
        isNewArrival: !!isNewArrival,
        tags: tags || "",
        discountActive: !!discountActive,
        discountPercentage: discountPct,
      },
    });

    return NextResponse.json({ success: true, data: newProduct }, { status: 201 });
  } catch (error: any) {
    console.error("DETAILED ERROR:", error);
    return NextResponse.json(
      { success: false, error: error.message },
      { status: 500 }
    );
  }
}

// GET Handler
export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "100"); // Default to large if not specified
    const isBestSeller = searchParams.get("isBestSeller") === "true";
    
    const skip = (page - 1) * limit;

    const where = isBestSeller ? { isBestSeller: true } : {};

    let products = await prisma.product.findMany({
      where,
      include: {
        category: true,
        reviews: { select: { rating: true } },
        _count: { select: { reviews: true } },
      },
      orderBy: { id: 'desc' },
      take: limit,
      skip: skip,
    });

    let total = await prisma.product.count({ where });

    // Fallback logic for Best Sellers if none are found in the DB
    if (isBestSeller && products.length === 0 && page === 1) {
      products = await prisma.product.findMany({
        include: {
          category: true,
          reviews: { select: { rating: true } },
          _count: { select: { reviews: true } },
        },
        orderBy: { id: 'asc' },
        take: limit,
        skip: skip,
      });
      total = await prisma.product.count();
    }

    // Flatten category + compute the review rating/count for the cards
    const formattedProducts = products.map(({ reviews, _count, category, ...p }) => ({
      ...p,
      category: category.name,
      rating: averageRating(reviews),
      reviewCount: _count.reviews,
    }));

    return NextResponse.json({ 
      success: true, 
      data: formattedProducts,
      pagination: {
        total,
        page,
        limit,
        hasMore: skip + products.length < total
      }
    });
  } catch (error) {
    console.error("GET PRODUCTS ERROR:", error);
    return NextResponse.json({ success: false }, { status: 500 });
  }
}