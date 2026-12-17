import { createClient } from "@/app/lib/supabase/server";
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";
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
      { error: "Too many login attempts. Please try again later." },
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
    const { email, password } = body;

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password are required" }, { status: 400 });
    }

    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      return NextResponse.json({ error: "Invalid email or password" }, { status: 401 });
    }

    const response = NextResponse.json(
      { message: "Logged in successfully", user: data.user, session: data.session },
      { status: 200 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      const response = NextResponse.json(
        { error: "Invalid login data", details: error.issues },
        { status: 400 }
      );
      addRateLimitHeaders(response, rateLimitInfo);
      return response;
    }
    console.error("Login error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}