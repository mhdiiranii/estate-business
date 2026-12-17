import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { searchRateLimiter } from "@/app/lib/rateLimit";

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

type SuggestionCategory = "city" | "type" | "sale" | "name" | "price" | "rent";

interface Suggestion {
  value: string;
  label: string;
  category: SuggestionCategory;
  score: number;
}

const categoryPriority: Record<SuggestionCategory, number> = {
  city: 0,
  type: 1,
  sale: 2,
  name: 3,
  price: 4,
  rent: 5,
};

export async function GET(req: NextRequest) {
  const supabase = await createClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = searchRateLimiter(clientIp);
  if (!rateLimitInfo.allowed) {
    const response = NextResponse.json(
      { error: "Too many search requests. Please try again later." },
      { status: 429 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  }

  try {
    const q = req.nextUrl.searchParams.get("q")?.trim();

    if (!q || q.length < 2) {
      return NextResponse.json({ suggestions: [] }, { status: 200 });
    }

    const { data, error } = await supabase
      .from("properties")
      .select("name, city, property_type, sale_type, price, rent");

    if (error) throw error;

    const lower = q.toLowerCase();
    const seen = new Set<string>();
    const suggestions: Suggestion[] = [];

    const add = (value: string | null | undefined, label: string | null | undefined, category: SuggestionCategory) => {
      if (!value || !label) return;
      const key = `${category}:${value}`;
      if (seen.has(key)) return;

      const valueLower = value.toLowerCase();
      const score = valueLower.startsWith(lower) ? 0 : valueLower.includes(lower) ? 1 : -1;
      if (score === -1) return;

      seen.add(key);
      suggestions.push({ value, label, category, score });
    };

    for (const item of data || []) {
      add(item.city, item.city, "city");
      add(item.property_type, item.property_type, "type");
      add(item.sale_type, item.sale_type, "sale");
      add(item.name, item.name, "name");
      if (item.price != null) {
        add(String(item.price), `$${Number(item.price).toLocaleString("en-US")}`, "price");
      }
      if (item.rent != null) {
        add(String(item.rent), `$${Number(item.rent).toLocaleString("en-US")} / month`, "rent");
      }
    }

    suggestions.sort((a, b) => {
      if (a.score !== b.score) return a.score - b.score;
      if (categoryPriority[a.category] !== categoryPriority[b.category]) {
        return categoryPriority[a.category] - categoryPriority[b.category];
      }
      return a.label.localeCompare(b.label);
    });

    const result = suggestions.slice(0, 12).map(({ value, label, category }) => ({ value, label, category }));

    const response = NextResponse.json({ suggestions: result }, { status: 200 });
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    console.error("Search suggestions error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}