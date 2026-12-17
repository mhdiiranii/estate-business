import DynamicFilter from "@/app/lib/dynamicFilter";
import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { propertyFilterSchema, paginationSchema } from "@/app/lib/validation";
import { filterRateLimiter } from "@/app/lib/rateLimit";
import { ZodError } from "zod";

function getClientIp(req: NextRequest): string {
  return req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
         req.headers.get("x-real-ip") ||
         "unknown";
}

function addRateLimitHeaders(res: NextResponse, rateLimitInfo: { allowed: boolean; remaining: number; resetTime: number }) {
  res.headers.set("X-RateLimit-Remaining", rateLimitInfo.remaining.toString());
  res.headers.set("X-RateLimit-Reset", Math.ceil(rateLimitInfo.resetTime / 1000).toString());
  if (!rateLimitInfo.allowed) {
    res.headers.set("Retry-After", Math.ceil((rateLimitInfo.resetTime - Date.now()) / 1000).toString());
  }
}

interface FilterValue {
  gte?: string | number;
  lte?: string | number;
}

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = filterRateLimiter(clientIp);
  if (!rateLimitInfo.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  }

  if (req.method !== "POST") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const body = await req.json();
    const validatedFilter = propertyFilterSchema.parse(body);
    const filter = DynamicFilter(validatedFilter);

    let query = supabase.from("properties").select("*");
    Object.entries(filter).forEach(([key, value]) => {
      if (value && typeof value === "object" && "gte" in value) {
        query = query.gte(key, (value as FilterValue).gte as string | number);
      }
      if (value && typeof value === "object" && "lte" in value) {
        query = query.lte(key, (value as FilterValue).lte as string | number);
      }
      if (value && typeof value !== "object") {
        query = query.eq(key, value);
      }
    });

    const { data: filterItems, error } = await query;

    if (error) throw error;

    const response = NextResponse.json(
      {
        message: "ok",
        data: filterItems,
        length: filterItems?.length || 0,
      },
      { status: 200 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid filter parameters", details: error.issues },
        { status: 400 }
      );
    }
    console.error("Filter error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  const supabase = await createClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = filterRateLimiter(clientIp);
  if (!rateLimitInfo.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  }

  if (req.method !== "GET") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const searchParams = req.nextUrl.searchParams;
    const pageParam = searchParams.get("page");
    const limitParam = searchParams.get("limit");
    const searchParam = searchParams.get("search")?.trim();

    const { page, limit } = paginationSchema.parse({
      page: pageParam || "1",
      limit: limitParam || "10",
    });

    const skip = (page - 1) * limit;

    const city = searchParams.get("city")?.trim();
    const propertyType = searchParams.get("property_type")?.trim();
    const yearBuilt = searchParams.get("year_built")?.trim();
    const priceMin = searchParams.get("price_min")?.trim();
    const priceMax = searchParams.get("price_max")?.trim();
    const areaMin = searchParams.get("area_min")?.trim();
    const areaMax = searchParams.get("area_max")?.trim();

    let query = supabase.from("properties").select("*", { count: "exact" });

    if (searchParam) {
      const safe = searchParam.replace(/[,()%]/g, " ").trim();
      if (safe) {
        const orFilters = [
          `name.ilike.%${safe}%`,
          `city.ilike.%${safe}%`,
          `property_type.ilike.%${safe}%`,
          `sale_type.ilike.%${safe}%`,
        ];
        if (/^\d+$/.test(safe)) {
          orFilters.push(`price.eq.${safe}`, `rent.eq.${safe}`);
        }
        query = query.or(orFilters.join(","));
      }
    }

    if (city) query = query.eq("city", city);
    if (propertyType) query = query.eq("property_type", propertyType);
    if (yearBuilt && /^\d{4}$/.test(yearBuilt)) query = query.eq("year_built", Number(yearBuilt));
    if (priceMin && /^\d+$/.test(priceMin)) query = query.gte("price", Number(priceMin));
    if (priceMax && /^\d+$/.test(priceMax)) query = query.lte("price", Number(priceMax));
    if (areaMin && /^\d+$/.test(areaMin)) query = query.gte("area", Number(areaMin));
    if (areaMax && /^\d+$/.test(areaMax)) query = query.lte("area", Number(areaMax));

    const { data: properties, error, count: totalItems } = await query
      .range(skip, skip + limit - 1)
      .order("created_at", { ascending: false });

    if (error) throw error;

    const totalPages = Math.ceil((totalItems || 0) / limit);

    const response = NextResponse.json(
      { data: properties, length: totalPages, totalItems, operation: true },
      { status: 200 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      return NextResponse.json(
        { error: "Invalid pagination parameters", details: error.issues },
        { status: 400 }
      );
    }
    const errorMessage = error instanceof Error ? error.message : JSON.stringify(error);
    const errObj = error && typeof error === 'object' ? error as Record<string, unknown> : null;
    const errorCode = errObj && 'code' in errObj ? String(errObj.code) : 'unknown';
    const errorDetails = errObj && 'details' in errObj ? String(errObj.details) : 'none';
    const errorHint = errObj && 'hint' in errObj ? String(errObj.hint) : 'none';
    console.error("GET properties error:", { message: errorMessage, code: errorCode, details: errorDetails, hint: errorHint });
    return NextResponse.json({ error: "Internal server error", details: { message: errorMessage, code: errorCode, details: errorDetails, hint: errorHint } }, { status: 500 });
  }
}