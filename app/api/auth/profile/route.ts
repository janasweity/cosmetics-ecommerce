import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { email, name, phone, address } = body;

    if (!email) {
      return NextResponse.json({ success: false, error: "Kimlik doğrulama hatası: E-posta eksik" }, { status: 400 });
    }

    // 1. Validation Logic
    if (!name || name.trim().split(" ").length < 2) {
      return NextResponse.json({
        success: false,
        error: "Doğrulama başarısız: Lütfen tam adınızı (ad ve soyad) girin."
      }, { status: 400 });
    }

    if (phone && !/^\+?[\d\s-]{10,}$/.test(phone)) {
      return NextResponse.json({
        success: false,
        error: "Doğrulama başarısız: Lütfen geçerli bir telefon numarası girin."
      }, { status: 400 });
    }

    // 3. Update User
    const updatedUser = await prisma.users.update({
      where: { email },
      data: {
        name: name.trim(),
        phone: phone || null,
        address: address || null,
      },
    });

    // Remove password from response
    const { password: _, ...userWithoutPassword } = updatedUser;

    return NextResponse.json({
      success: true,
      user: {
        ...userWithoutPassword,
        id: userWithoutPassword.id.toString(),
      },
    });
  } catch (error: any) {
    console.error("Profile Update Error:", error);
    return NextResponse.json({
      success: false,
      error: error.message || "Profil güncellenirken beklenmedik bir hata oluştu."
    }, { status: 500 });
  }
}
