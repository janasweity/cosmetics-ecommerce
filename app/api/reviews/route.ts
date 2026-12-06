import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// POST /api/reviews — create a product review.
// Reviews can be posted by a logged-in user (userId) or a guest (name only).
export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { productId, rating, title, comment, name, userId } = body ?? {};

    // --- Validation (Turkish messages) ---
    const numericProductId = Number(productId);
    if (!productId || Number.isNaN(numericProductId)) {
      return NextResponse.json(
        { success: false, error: "Geçersiz ürün." },
        { status: 400 }
      );
    }

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { success: false, error: "Lütfen bir puan seçin." },
        { status: 400 }
      );
    }

    if (!comment || !String(comment).trim()) {
      return NextResponse.json(
        { success: false, error: "Yorum alanı boş bırakılamaz." },
        { status: 400 }
      );
    }

    // A guest (no userId) must provide a name.
    const numericUserId =
      userId === null || userId === undefined || userId === ""
        ? null
        : Number(userId);

    if (numericUserId === null && (!name || !String(name).trim())) {
      return NextResponse.json(
        { success: false, error: "Lütfen adınızı girin." },
        { status: 400 }
      );
    }

    // Make sure the product actually exists before writing.
    const product = await prisma.product.findUnique({
      where: { id: numericProductId },
      select: { id: true },
    });
    if (!product) {
      return NextResponse.json(
        { success: false, error: "Ürün bulunamadı." },
        { status: 404 }
      );
    }

    // --- Create (field names match the Review model; rating is an Int) ---
    const review = await prisma.review.create({
      data: {
        productId: numericProductId,
        rating: Math.round(numericRating),
        comment: String(comment).trim(),
        title: title && String(title).trim() ? String(title).trim() : null,
        authorName: name && String(name).trim() ? String(name).trim() : null,
        userId: numericUserId,
      },
    });

    return NextResponse.json(
      { success: true, message: "Yorumunuz başarıyla gönderildi.", review },
      { status: 201 }
    );
  } catch (error: any) {
    // P2002 = unique constraint failed → logged-in user already reviewed this product.
    if (error?.code === "P2002") {
      return NextResponse.json(
        { success: false, error: "Bu ürünü zaten değerlendirdiniz." },
        { status: 409 }
      );
    }
    console.error("CREATE REVIEW ERROR:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Sunucu hatası. Yorum kaydedilemedi." },
      { status: 500 }
    );
  }
}
