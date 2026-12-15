import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();

  try {
    const { data: cityData, error: cityError } = await supabase
      .from("properties")
      .select("city")
      .neq("city", null);

    const { data: typeData, error: typeError } = await supabase
      .from("properties")
      .select("property_type")
      .neq("property_type", null);

    if (cityError) throw cityError;
    if (typeError) throw typeError;

    const cities = [...new Set(cityData?.map((d) => d.city).filter(Boolean))];
    const types = [...new Set(typeData?.map((d) => d.property_type).filter(Boolean))];

    return NextResponse.json({ message: "ok", data: { city: cities, property_type: types } }, { status: 200 });
  } catch (error) {
    console.error("Filter items error:", error);
    return NextResponse.json({ message: "fail", error: "Internal server error" }, { status: 500 });
  }
}