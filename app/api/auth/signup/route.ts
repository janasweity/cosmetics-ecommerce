import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import bcrypt from "bcrypt";

export async function POST(req: Request) {
  try {
    const { name, email, password } = await req.json();

    // Validate input
    if (!name || !email || !password) {
      return NextResponse.json({ error: "Eksik alanlar" }, { status: 400 });
    }

    // Check if email already exists
    const existingUser = await prisma.users.findUnique({
      where: { email: email.toLowerCase() },
    });

    if (existingUser) {
      return NextResponse.json({ error: "Bu e-posta zaten kullanılıyor" }, { status: 400 });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

const user = await prisma.users.create({
  data: {
    name: name,
    email: email.toLowerCase(),
    password: hashedPassword,
    role: "user",
  },
});

    // On success
return NextResponse.json({
  success: true,
  user: {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role
  }
});

  } catch (error: any) {
    console.error("SIGNUP ERROR:", error);
    return NextResponse.json({ error: "Sunucu hatası" }, { status: 500 });
  }
}