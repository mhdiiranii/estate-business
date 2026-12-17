import { propertyFilterSchema, paginationSchema, registerSchema } from "./validation";

describe("validation schemas", () => {
  describe("propertyFilterSchema", () => {
    it("should validate valid filter input", () => {
      const input = {
        city: "Tehran",
        property_type: "Apartment",
        sale_type: "Sale",
        price: { min: "100000", max: "500000" },
        area: { min: "50", max: "200" },
      };
      const result = propertyFilterSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should reject invalid city (too long)", () => {
      const input = { city: "a".repeat(101) };
      const result = propertyFilterSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject invalid sale_type", () => {
      const input = { sale_type: "Invalid" };
      const result = propertyFilterSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject invalid price format", () => {
      const input = { price: { min: "abc", max: "500000" } };
      const result = propertyFilterSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should accept empty object", () => {
      const result = propertyFilterSchema.safeParse({});
      expect(result.success).toBe(true);
    });
  });

  describe("paginationSchema", () => {
    it("should validate valid pagination", () => {
      const result = paginationSchema.safeParse({ page: "1", limit: "10" });
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });

    it("should use defaults when not provided", () => {
      const result = paginationSchema.safeParse({});
      expect(result.success).toBe(true);
      if (result.success) {
        expect(result.data.page).toBe(1);
        expect(result.data.limit).toBe(10);
      }
    });

    it("should reject page < 1", () => {
      const result = paginationSchema.safeParse({ page: "0" });
      expect(result.success).toBe(false);
    });

    it("should reject limit > 100", () => {
      const result = paginationSchema.safeParse({ limit: "101" });
      expect(result.success).toBe(false);
    });
  });

  describe("registerSchema", () => {
    it("should validate valid registration", () => {
      const input = {
        username: "testuser",
        email: "test@example.com",
        password: "password123",
      };
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(true);
    });

    it("should reject short username", () => {
      const input = { username: "ab", email: "test@example.com", password: "password123" };
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject invalid email", () => {
      const input = { username: "testuser", email: "invalid", password: "password123" };
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject short password", () => {
      const input = { username: "testuser", email: "test@example.com", password: "123" };
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });

    it("should reject username with special chars", () => {
      const input = { username: "test@user", email: "test@example.com", password: "password123" };
      const result = registerSchema.safeParse(input);
      expect(result.success).toBe(false);
    });
  });
});