import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { averageRating } from "@/lib/reviews";
import ProductDetailClient from "./ProductDetailClient";

export default async function ProductPage({ params }: { params: Promise<{ id: string }> }) {
  // 1. تحويل الـ ID لرقم
  const { id } = await params;
  const productId = parseInt(id);

  // 2. جلب المنتج من الداتابيز (مع التقييمات والمستخدم صاحب كل تقييم)
  const product = await prisma.product.findUnique({
    where: { id: productId },
    include: {
      category: true,
      reviews: {
        include: { user: true },
        orderBy: { createdAt: "desc" },
      },
    },
  });

  if (!product) {
    notFound();
  }

  // تحويل التقييمات لشكل بسيط وقابل للتمرير لمكوّن العميل
  const reviews = product.reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    title: r.title ?? null,
    comment: r.comment,
    createdAt: r.createdAt.toISOString(),
    // Guest reviews carry their own name; logged-in reviews use the user's name.
    userName: r.authorName?.trim() || r.user?.name?.trim() || "Anonim Kullanıcı",
  }));

  const reviewCount = reviews.length;

  const formattedProduct = {
    ...product,
    category: product.category.name,
    reviews,
    reviewCount,
    rating: averageRating(reviews),
  };

  // 3. جلب منتجات ذات صلة (نفس الفئة)
  const relatedProducts = await prisma.product.findMany({
    where: {
      categoryId: product.categoryId,
      NOT: { id: product.id }, // استثناء المنتج الحالي
    },
    include: { category: true },
    take: 4, // عرض 4 منتجات فقط
  });

  // 4. تمرير البيانات للكود اللي إنتِ بعتيه
  const formattedRelatedProducts = relatedProducts.map(p => ({
    ...p,
    category: (p as any).category?.name || product.category.name
  }));

  return (
    <ProductDetailClient 
      product={formattedProduct as any} 
      relatedProducts={formattedRelatedProducts as any} 
    />
  );
}