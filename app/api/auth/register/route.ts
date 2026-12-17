import { createAdminClient } from "@/app/lib/supabase/admin";
import { NextRequest, NextResponse } from "next/server";
import { registerSchema } from "@/app/lib/validation";
import { authRateLimiter } from "@/app/lib/rateLimit";
import CreateUserCode from "@/app/lib/userCode";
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

export async function POST(req: NextRequest) {
  const supabase = createAdminClient();

  const clientIp = getClientIp(req);
  const rateLimitInfo = authRateLimiter(clientIp);
  if (!rateLimitInfo.allowed) {
    const response = NextResponse.json(
      { error: "Too many registration attempts. Please try again later." },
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
    const { username, email, password, role } = registerSchema.parse(body);

    const { data: authData, error: authError } = await supabase.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: {
        username,
        role: role || "user",
      },
    });

    if (authError) {
      if (authError.message.includes("already registered")) {
        return NextResponse.json({ error: "User already exists" }, { status: 409 });
      }
      throw authError;
    }

    const userId = authData.user?.id;

    let userCode: string = "";
    let exists = true;
    while (exists) {
      userCode = CreateUserCode();
      const { data } = await supabase.from("profiles").select("id").eq("user_code", userCode).single();
      exists = !!data;
    }

    const { error: profileError } = await supabase.from("profiles").insert({
      id: userId,
      username,
      email,
      user_code: userCode,
      role: role || "user",
    });

    if (profileError) throw profileError;

    const response = NextResponse.json(
      { message: "User created successfully", operation: true, userId },
      { status: 201 }
    );
    addRateLimitHeaders(response, rateLimitInfo);
    return response;
  } catch (error) {
    if (error instanceof ZodError) {
      const response = NextResponse.json(
        { error: "Invalid registration data", details: error.issues },
        { status: 400 }
      );
      addRateLimitHeaders(response, rateLimitInfo);
      return response;
    }
    console.error("Registration error:", error);
    return NextResponse.json({ error: "Internal server error" }, { status: 500 });
  }
}