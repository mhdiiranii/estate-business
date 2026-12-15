import "@testing-library/jest-dom";
import { render, screen } from "@testing-library/react";
import CompanyCard from "./CompanyCard";

const mockCompany = {
  company: "Test Realty",
  since: "2010",
  domain: "Real Estate",
  category: "Residential",
  website: "https://testrealty.com",
  testimonial: {
    quote: "Great service!",
    source: "John Doe",
  },
};

describe("CompanyCard", () => {
  it("renders company name", () => {
    render(<CompanyCard item={mockCompany} />);
    expect(screen.getByText("Test Realty")).toBeInTheDocument();
  });

  it("renders since year", () => {
    render(<CompanyCard item={mockCompany} />);
    expect(screen.getByText("Since 2010")).toBeInTheDocument();
  });

  it("renders domain", () => {
    render(<CompanyCard item={mockCompany} />);
    expect(screen.getByText("Real Estate")).toBeInTheDocument();
  });

  it("renders category", () => {
    render(<CompanyCard item={mockCompany} />);
    expect(screen.getByText("Residential")).toBeInTheDocument();
  });

  it("renders testimonial", () => {
    render(<CompanyCard item={mockCompany} />);
    expect(screen.getByText("Great service!")).toBeInTheDocument();
    expect(screen.getByText("John Doe")).toBeInTheDocument();
  });

  it("renders Visit Website link with correct href", () => {
    render(<CompanyCard item={mockCompany} />);
    // Ant Design Button with href renders as <a> tag
    const link = screen.getByRole("link", { name: "Visit Website" });
    expect(link).toHaveAttribute("href", "https://testrealty.com");
  });

  it("handles missing testimonial gracefully", () => {
    const companyNoTestimonial = { ...mockCompany, testimonial: undefined };
    render(<CompanyCard item={companyNoTestimonial} />);
    expect(screen.queryByText("Great service!")).not.toBeInTheDocument();
  });
});