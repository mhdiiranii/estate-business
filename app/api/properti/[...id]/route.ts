import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string[] }> }) {
  const supabase = await createClient();
  const { id } = await params;

  if (req.method !== "POST") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const propertiesCode = id[0];

    const { data: detail, error } = await supabase
      .from("properties")
      .select("*")
      .eq("properties_code", propertiesCode)
      .single();

    if (error) {
      if (error.code === "PGRST116") {
        return NextResponse.json({ message: "not-found" }, { status: 404 });
      }
      throw error;
    }

    return NextResponse.json({ data: detail }, { status: 200 });
  } catch (error) {
    console.error("Property detail error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}