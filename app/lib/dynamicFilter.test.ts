import DynamicFilter from "./dynamicFilter";
import { FilterType } from "@/app/models/types/properti";

describe("DynamicFilter", () => {
  it("should return empty filter for empty input", () => {
    const result = DynamicFilter({});
    expect(result).toEqual({});
  });

  it("should filter by city", () => {
    const input: FilterType = { city: "Tehran" };
    const result = DynamicFilter(input);
    expect(result).toEqual({ city: "Tehran" });
  });

  it("should filter by property_type", () => {
    const input: FilterType = { property_type: "Apartment" };
    const result = DynamicFilter(input);
    expect(result).toEqual({ property_type: "Apartment" });
  });

  it("should filter by sale_type", () => {
    const input: FilterType = { sale_type: "Sale" };
    const result = DynamicFilter(input);
    expect(result).toEqual({ sale_type: "Sale" });
  });

  it("should filter by price range", () => {
    const input: FilterType = { price: { min: "100000", max: "500000" } };
    const result = DynamicFilter(input);
    expect(result).toEqual({ price: { $gte: "100000", $lte: "500000" } });
  });

  it("should filter by price min only", () => {
    const input: FilterType = { price: { min: "100000" } };
    const result = DynamicFilter(input);
    expect(result).toEqual({ price: { $gte: "100000" } });
  });

  it("should filter by price max only", () => {
    const input: FilterType = { price: { max: "500000" } };
    const result = DynamicFilter(input);
    expect(result).toEqual({ price: { $lte: "500000" } });
  });

  it("should filter by rent range", () => {
    const input: FilterType = { rent: { min: "5000", max: "15000" } };
    const result = DynamicFilter(input);
    expect(result).toEqual({ rent: { $gte: "5000", $lte: "15000" } });
  });

  it("should filter by area range", () => {
    const input: FilterType = { area: { min: "50", max: "200" } };
    const result = DynamicFilter(input);
    expect(result).toEqual({ area: { $gte: "50", $lte: "200" } });
  });

  it("should combine multiple filters", () => {
    const input: FilterType = {
      city: "Tehran",
      property_type: "Apartment",
      sale_type: "Sale",
      price: { min: "100000", max: "500000" },
      area: { min: "50", max: "200" },
    };
    const result = DynamicFilter(input);
    expect(result).toEqual({
      city: "Tehran",
      property_type: "Apartment",
      sale_type: "Sale",
      price: { $gte: "100000", $lte: "500000" },
      area: { $gte: "50", $lte: "200" },
    });
  });

  it("should handle year_built", () => {
    const input: FilterType = { year_built: "2020" };
    const result = DynamicFilter(input);
    expect(result).toEqual({ year_built: "2020" });
  });
});