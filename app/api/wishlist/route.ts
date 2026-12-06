// POST /api/wishlist — simulate adding item to wishlist
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId } = body;

    if (!productId) {
      return Response.json(
        { success: false, error: "Ürün ID gereklidir" },
        { status: 400 }
      );
    }

    return Response.json({
      success: true,
      message: "Ürün istek listesine başarıyla eklendi",
      data: { productId },
    });
  } catch {
    return Response.json(
      { success: false, error: "Geçersiz istek gövdesi" },
      { status: 400 }
    );
  }
}
