import { createClient } from "@/app/lib/supabase/server";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import { paginationSchema } from "@/app/lib/validation";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const query = request.nextUrl.searchParams;

  try {
    const { page, limit } = paginationSchema.parse({
      page: query.get("page") || "1",
      limit: query.get("limit") || "10",
    });

    const skip = (page - 1) * limit;

    const { count: totalItems, error: countError } = await supabase
      .from("companies")
      .select("*", { count: "exact", head: true });

    if (countError) throw countError;

    const totalPages = Math.ceil((totalItems || 0) / limit);

    const { data: companies, error } = await supabase
      .from("companies")
      .select("*")
      .range(skip, skip + limit - 1)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ data: companies, length: totalPages, totalItems }, { status: 200 });
  } catch (error) {
    console.error("GET companies error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}