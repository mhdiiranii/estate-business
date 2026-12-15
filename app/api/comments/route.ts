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

export async function GET(req: NextRequest) {
  const supabase = await createClient();

  if (req.method !== "GET") {
    return NextResponse.json({ error: "Method not allowed" }, { status: 405 });
  }

  try {
    const searchParams = req.nextUrl.searchParams;
    const propertiId = searchParams.get("properti_id");

    if (!propertiId) {
      return NextResponse.json({ error: "Missing properti_id" }, { status: 400 });
    }

    const { data: comments, error } = await supabase
      .from("comments")
      .select("*")
      .eq("properti_id", propertiId)
      .order("created_at", { ascending: false });

    if (error) throw error;

    return NextResponse.json({ data: comments }, { status: 200 });
  } catch (error) {
    console.error("GET comments error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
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
    const { propertiId, userId, text } = await req.json();

    if (!propertiId || !userId || !text) {
      return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
    }

    const { data: existingComment, error: findError } = await supabase
      .from("comments")
      .select("id, comments")
      .eq("properti_id", propertiId)
      .single();

    if (findError && findError.code !== "PGRST116") throw findError;

    let newComments = [{ user_id: userId, text, created_at: new Date().toISOString() }];

    if (existingComment) {
      newComments = [...(existingComment.comments || []), ...newComments];
      const { data: updatedComment, error: updateError } = await supabase
        .from("comments")
        .update({ comments: newComments, updated_at: new Date().toISOString() })
        .eq("properti_id", propertiId)
        .select()
        .single();

      if (updateError) throw updateError;

      const response = NextResponse.json({ data: updatedComment }, { status: 200 });
      addRateLimitHeaders(response, rateLimitInfo);
      return response;
    } else {
      const { data: newComment, error: insertError } = await supabase
        .from("comments")
        .insert({ properti_id: propertiId, comments: newComments })
        .select()
        .single();

      if (insertError) throw insertError;

      const response = NextResponse.json({ data: newComment }, { status: 201 });
      addRateLimitHeaders(response, rateLimitInfo);
      return response;
    }
  } catch (error) {
    console.error("POST comment error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}