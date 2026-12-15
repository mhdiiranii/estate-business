import z from "zod";
import { AuthSchema } from "../zod/AuthSchema";
import { registerSchema } from "@/app/lib/validation";
import { LogInSchema } from "../zod/LogIn";

export type AuthType = z.infer<typeof AuthSchema>;
export type RegisterUser = z.infer<typeof registerSchema>;
export type LogInType = z.infer<typeof LogInSchema>;

export type SignUpType = z.infer<typeof AuthSchema>;

export interface MyUser {
  id: string;
  email: string;
  username: string;
  role: "user" | "admin";
  provider: "local" | "google";
  userCode: string;
}