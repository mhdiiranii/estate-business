import "@testing-library/jest-dom";
import { render, screen, fireEvent } from "@testing-library/react";
import Pagination from "./Pagination";

describe("Pagination", () => {
  const defaultProps = {
    page: 2,
    totalPages: 5,
    onPageChange: jest.fn(),
  };

  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("renders current page and total pages", () => {
    render(<Pagination {...defaultProps} />);
    expect(screen.getByText("2")).toBeInTheDocument();
    expect(screen.getByText("of")).toBeInTheDocument();
    expect(screen.getByText("5")).toBeInTheDocument();
  });

  it("calls onPageChange with incremented page on next click", () => {
    render(<Pagination {...defaultProps} />);
    const buttons = screen.getAllByRole("button");
    const nextButton = buttons[1]; // Second button is next
    fireEvent.click(nextButton);
    expect(defaultProps.onPageChange).toHaveBeenCalledWith(3);
  });

  it("calls onPageChange with decremented page on prev click", () => {
    render(<Pagination {...defaultProps} />);
    const buttons = screen.getAllByRole("button");
    const prevButton = buttons[0]; // First button is previous
    fireEvent.click(prevButton);
    expect(defaultProps.onPageChange).toHaveBeenCalledWith(1);
  });

  it("disables prev button on first page", () => {
    render(<Pagination {...defaultProps} page={1} />);
    const buttons = screen.getAllByRole("button");
    const prevButton = buttons[0];
    expect(prevButton).toBeDisabled();
  });

  it("disables next button on last page", () => {
    render(<Pagination {...defaultProps} page={5} />);
    const buttons = screen.getAllByRole("button");
    const nextButton = buttons[1];
    expect(nextButton).toBeDisabled();
  });

  it("does not call onPageChange when clicking disabled buttons", () => {
    render(<Pagination {...defaultProps} page={1} />);
    const buttons = screen.getAllByRole("button");
    const prevButton = buttons[0];
    fireEvent.click(prevButton);
    expect(defaultProps.onPageChange).not.toHaveBeenCalled();
  });
});