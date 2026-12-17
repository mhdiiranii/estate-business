import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import PropertyCard from "./PropertyCard";

const mockProperty = {
  _id: "1",
  name: "Test Property",
  rooms: 3,
  bathrooms: 2,
  property_type: "Apartment",
  sale_type: "Sale" as const,
  price: 500000,
  images: ["https://example.com/image1.jpg"],
};

describe("PropertyCard", () => {
  it("renders property name", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("Test Property")).toBeInTheDocument();
  });

  it("renders rooms and bathrooms", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("3")).toBeInTheDocument();
    expect(screen.getByText("-Bedroo")).toBeInTheDocument();
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("-Bathroom")).toBeInTheDocument();
  });

  it("renders property type", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("Apartment")).toBeInTheDocument();
  });

  it("renders sale type", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("Sale")).toBeInTheDocument();
  });

  it("renders price", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("$500000")).toBeInTheDocument();
  });

  it("uses first image from images array (Next.js Image transforms src)", () => {
    render(<PropertyCard item={mockProperty} />);
    const img = screen.getByAltText("Test Property");
    // Next.js Image component transforms the src to /_next/image?url=... (URL encoded)
    expect(img).toHaveAttribute("src", expect.stringContaining("example.com%2Fimage1.jpg"));
  });

  it("uses placeholder when images array is empty", () => {
    const propertyNoImages = { ...mockProperty, images: [] };
    render(<PropertyCard item={propertyNoImages} />);
    const img = screen.getByAltText("Test Property");
    expect(img).toHaveAttribute("src", expect.stringContaining("placeholder.jpg"));
  });

  it("renders View Property Details button", () => {
    render(<PropertyCard item={mockProperty} />);
    expect(screen.getByText("View Property Details")).toBeInTheDocument();
  });
});