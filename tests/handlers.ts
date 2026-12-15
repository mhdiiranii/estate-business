import { http, HttpResponse } from "msw";

// Mock property data
const mockProperties = [
  {
    _id: "1",
    name: "Luxury Apartment",
    province: "Tehran",
    city: "Tehran",
    area: 120,
    rooms: 3,
    bathrooms: 2,
    year_built: "2020",
    sale_type: "Sale",
    price: "500000",
    address: "123 Main St",
    property_type: "Apartment",
    features: ["Pool", "Gym"],
    images: ["https://example.com/1.jpg"],
  },
  {
    _id: "2",
    name: "Modern Villa",
    province: "Tehran",
    city: "Tehran",
    area: 300,
    rooms: 5,
    bathrooms: 3,
    year_built: "2019",
    sale_type: "Rent",
    rent: "3000",
    address: "456 Oak Ave",
    property_type: "Villa",
    features: ["Garden", "Parking"],
    images: ["https://example.com/2.jpg"],
  },
];

export const handlers = [
  // GET /api/properti - paginated properties
  http.get("/api/properti", ({ request }) => {
    const url = new URL(request.url);
    const page = parseInt(url.searchParams.get("page") || "1");
    const limit = parseInt(url.searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;
    const totalItems = mockProperties.length;
    const totalPages = Math.ceil(totalItems / limit);
    const data = mockProperties.slice(skip, skip + limit);

    return HttpResponse.json({
      data,
      length: totalPages,
      totalItems,
      operation: true,
    });
  }),

  // POST /api/properti - filter properties
  http.post("/api/properti", async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown> | null;

    // Simple filter simulation
    let filtered = [...mockProperties];
    if (body?.city) {
      filtered = filtered.filter((p) => p.city === body.city);
    }
    if (body?.property_type) {
      filtered = filtered.filter((p) => p.property_type === body.property_type);
    }
    if (body?.sale_type) {
      filtered = filtered.filter((p) => p.sale_type === body.sale_type);
    }

    return HttpResponse.json({
      message: "ok",
      data: filtered,
      length: filtered.length,
    });
  }),

  // POST /api/auth/register - register user
  http.post("/api/auth/register", async ({ request }) => {
    const body = (await request.json()) as Record<string, unknown> | null;

    // Simulate validation
    if (!body?.username || !body?.email || !body?.password) {
      return HttpResponse.json(
        { error: "Invalid registration data" },
        { status: 400 }
      );
    }

    // Simulate existing user
    if (body.email === "existing@example.com") {
      return HttpResponse.json(
        { error: "User already exists" },
        { status: 409 }
      );
    }

    return HttpResponse.json(
      { message: "User created successfully", operation: true },
      { status: 201 }
    );
  }),
];