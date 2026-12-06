import { prisma } from "@/lib/prisma";

// POST /api/cart — validate a "sepete ekle" / quantity change against real stock.
// The cart itself lives in the browser (localStorage), so the client tells us how
// many of this product are ALREADY in the cart (`cartQuantity`) and how many more
// it wants to add (`quantity`). We are the source of truth for stock, so this check
// cannot be bypassed by disabling buttons on the client.
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { productId, quantity, cartQuantity } = body;

    if (productId === undefined || productId === null) {
      return Response.json(
        { success: false, error: "Ürün ID gereklidir" },
        { status: 400 }
      );
    }

    const requested = Number(quantity) || 1;
    const inCart = Number(cartQuantity) || 0;

    const product = await prisma.product.findUnique({
      where: { id: Number(productId) },
      select: { stock: true },
    });

    if (!product) {
      return Response.json(
        { success: false, error: "Ürün bulunamadı" },
        { status: 404 }
      );
    }

    // Completely out of stock
    if (product.stock <= 0) {
      return Response.json(
        { success: false, error: "Stokta yok" },
        { status: 409 }
      );
    }

    // Would exceed available stock
    if (inCart + requested > product.stock) {
      return Response.json(
        { success: false, error: `Stoğumuzda yalnızca ${product.stock} adet kalmıştır.` },
        { status: 409 }
      );
    }

    return Response.json({
      success: true,
      message: "Ürün sepete başarıyla eklendi",
      data: { productId, quantity: requested },
    });
  } catch {
    return Response.json(
      { success: false, error: "Geçersiz istek gövdesi" },
      { status: 400 }
    );
  }
}
