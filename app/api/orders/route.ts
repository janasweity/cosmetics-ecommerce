import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { customerName, customerEmail, totalAmount, items } = body;

    const newOrder = await prisma.order.create({
      data: {
        customerName: customerName || "Misafir",
        customerEmail: customerEmail || "",
        totalAmount: parseFloat(totalAmount),
        items: items, // JSON
      },
    });

    return NextResponse.json({ success: true, data: newOrder }, { status: 201 });
  } catch (error: any) {
    console.error("Order Creation Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);
    const email = searchParams.get("email");

    let orders;
    if (email) {
      orders = await prisma.order.findMany({
        where: { customerEmail: email },
        orderBy: { createdAt: "desc" },
      });
    } else {
      orders = await prisma.order.findMany({
        orderBy: { createdAt: "desc" },
      });
    }

    return NextResponse.json({ success: true, data: orders });
  } catch (error: any) {
    console.error("Fetch Orders Error:", error);
    return NextResponse.json({ success: false, error: error.message }, { status: 500 });
  }
}
