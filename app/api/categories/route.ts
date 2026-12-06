import { categories } from "@/lib/data";

// GET /api/categories — return all categories
export async function GET() {
  return Response.json({ success: true, data: categories });
}
