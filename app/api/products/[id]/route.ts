import { prisma } from "@/lib/prisma";
import { NextResponse } from 'next/server';

// 1. جلب منتج واحد (GET)
export async function GET(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const product = await prisma.product.findUnique({
            where: { id: Number(id) },
            include: { category: true }
        });
        if (!product) {
            return NextResponse.json({ error: "Ürün bulunamadı" }, { status: 404 });
        }
        
        // Flatten category for frontend compatibility if needed
        const formattedProduct = {
            ...product,
            category: product.category?.name || "skincare"
        };
        
        return NextResponse.json(formattedProduct);
    } catch (e: any) {
        return NextResponse.json({ error: e.message || "Ürün getirilemedi" }, { status: 500 });
    }
}

// 2. تعديل منتج موجود (PUT)
export async function PUT(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        const data = await request.json();
        
        // find or create category
        const categoryRecord = await prisma.category.upsert({
            where: { name: data.category || "skincare" },
            update: {},
            create: { name: data.category || "skincare" },
        });
        
        const updateData: any = {};
        if (data.name !== undefined) updateData.name = data.name;
        if (data.price !== undefined) updateData.price = parseFloat(data.price);
        if (data.category !== undefined) updateData.categoryId = categoryRecord.id;
        if (data.image !== undefined) updateData.image = data.image;
        if (data.description !== undefined) updateData.description = data.description || "";
        if (data.shortDescription !== undefined) updateData.shortDescription = data.shortDescription || "";
        if (data.stock !== undefined) updateData.stock = parseInt(data.stock);
        if (data.brand !== undefined) updateData.brand = data.brand;
        if (data.tags !== undefined) updateData.tags = data.tags;
        if (data.discountActive !== undefined) updateData.discountActive = Boolean(data.discountActive);
        if (data.discountPercentage !== undefined) {
            const pct = parseInt(data.discountPercentage);
            if (Number.isNaN(pct) || pct < 0 || pct > 100) {
                return NextResponse.json({ error: "İndirim oranı 0 ile 100 arasında olmalıdır" }, { status: 400 });
            }
            updateData.discountPercentage = pct;
        }

        const product = await prisma.product.update({
            where: { id: Number(id) },
            data: updateData
        });
        
        return NextResponse.json({ success: true, data: product });
    } catch (e: any) {
        console.error("UPDATE ERROR:", e);
        return NextResponse.json({ error: e.message || "Güncelleme hatası" }, { status: 500 });
    }
}

// 3. حذف منتج (DELETE)
export async function DELETE(request: Request, { params }: { params: Promise<{ id: string }> }) {
    try {
        const { id } = await params;
        await prisma.product.delete({
            where: { id: Number(id) }
        });
        return NextResponse.json({ success: true });
    } catch (e: any) {
        return NextResponse.json({ error: e.message || "Silme hatası" }, { status: 500 });
    }
}   