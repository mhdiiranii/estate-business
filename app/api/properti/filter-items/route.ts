import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";

export async function GET(req: NextRequest) {
  const supabase = await createClient();

  try {
    const { data: cityData, error: cityError } = await supabase
      .from("properties")
      .select("city")
      .not("city", "is", null);

    const { data: typeData, error: typeError } = await supabase
      .from("properties")
      .select("property_type")
      .not("property_type", "is", null);

    const { data: yearData, error: yearError } = await supabase
      .from("properties")
      .select("year_built")
      .not("year_built", "is", null);

    if (cityError) throw cityError;
    if (typeError) throw typeError;
    if (yearError) throw yearError;

    const cities = [...new Set(cityData?.map((d) => d.city).filter(Boolean))];
    const types = [...new Set(typeData?.map((d) => d.property_type).filter(Boolean))];
    const years = [...new Set(yearData?.map((d) => d.year_built).filter((y) => y != null))].sort((a, b) => Number(b) - Number(a));

    return NextResponse.json({ message: "ok", data: { city: cities, property_type: types, year_built: years } }, { status: 200 });
  } catch (error) {
    console.error("Filter items error:", error);
    return NextResponse.json({ message: "fail", error: "Internal server error" }, { status: 500 });
  }
}