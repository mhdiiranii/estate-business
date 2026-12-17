import { z } from "zod";

const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;

export const LogInSchema = z.object({
  username: z.string().email("ایمیل معتبر نیست"),
  password: z.string().min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد").regex(passwordRegex, "رمز باید شامل حرف کوچک، حرف بزرگ، عدد و کاراکتر خاص باشد"),
});
