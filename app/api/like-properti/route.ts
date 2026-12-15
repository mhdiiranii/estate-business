import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { authRateLimiter } from "@/app/lib/rateLimit";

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

export async function POST(req: NextRequest) {
  const supabase = await createClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = authRateLimiter(clientIp);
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
    const { liked, userId, propertiId } = await req.json();

    if (!userId || !propertiId) {
      return NextResponse.json({ error: "Missing userId or propertiId" }, { status: 400 });
    }

    const { data: existingLike, error: findError } = await supabase
      .from("likes")
      .select("id")
      .eq("user_id", userId)
      .eq("properti_id", propertiId)
      .single();

    if (findError && findError.code !== "PGRST116") throw findError;

    if (existingLike) {
      return NextResponse.json({ operation: false, message: "Already liked" }, { status: 400 });
    }

    const { data: newLike, error: insertError } = await supabase
      .from("likes")
      .insert({ user_id: userId, properti_id: propertiId, liked: liked ?? true })
      .select()
      .single();

    if (insertError) throw insertError;

    const response = NextResponse.json(
      { operation: true, message: "Liked!", data: newLike },
      { status: 201 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    console.error("Like error:", error);
    return NextResponse.json({ operation: false, message: "Problem!", error: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  const supabase = await createClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = authRateLimiter(clientIp);
  if (!rateLimitInfo.allowed) {
    const response = NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  }

  if (req.method !== "DELETE") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const { userId, propertiId } = await req.json();

    if (!userId || !propertiId) {
      return NextResponse.json({ error: "Missing userId or propertiId" }, { status: 400 });
    }

    const { data: existingLike, error: findError } = await supabase
      .from("likes")
      .select("id")
      .eq("user_id", userId)
      .eq("properti_id", propertiId)
      .single();

    if (findError && findError.code !== "PGRST116") throw findError;

    if (!existingLike) {
      return NextResponse.json({ message: "Like not found!" }, { status: 404 });
    }

    const { error: deleteError } = await supabase
      .from("likes")
      .delete()
      .eq("user_id", userId)
      .eq("properti_id", propertiId);

    if (deleteError) throw deleteError;

    const response = NextResponse.json({ operation: true, message: "Unliked!" }, { status: 200 });
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    console.error("Unlike error:", error);
    return NextResponse.json({ error: "Internal server error", message: "Server problem!" }, { status: 500 });
  }
}