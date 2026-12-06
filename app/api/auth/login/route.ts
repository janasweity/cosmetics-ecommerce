import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { success: false, error: "E-posta ve şifre gereklidir" },
        { status: 400 }
      );
    }

    // Find the user (Ensure model name is prisma.users)
    const user = await prisma.users.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (!user) {
      return NextResponse.json(
        { success: false, error: "Geçersiz e-posta veya şifre" },
        { status: 401 }
      );
    }

    // Compare passwords
    const passwordMatch = await bcrypt.compare(password, user.password);

    if (!passwordMatch) {
      return NextResponse.json(
        { success: false, error: "Geçersiz e-posta veya şifre" },
        { status: 401 }
      );
    }

    // Return user data with role and name
    return NextResponse.json({
      success: true,
      message: "Giriş başarılı",
      user: {
        id: String(user.id),
        name: user.name || "Kullanıcı",
        email: user.email,
        role: user.role,
      },
    });
  } catch (error: any) {
    console.error("LOGIN ERROR:", error?.message || error);
    return NextResponse.json(
      { success: false, error: "Sunucu hatası" },
      { status: 500 }
    );
  }
}