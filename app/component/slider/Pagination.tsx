"use client";

import { Button } from "antd";
import { GrFormNextLink, GrFormPreviousLink } from "react-icons/gr";

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  isMobile?: boolean;
}

export default function Pagination({ page, totalPages, onPageChange, isMobile = false }: PaginationProps) {
  const increment = () => onPageChange(page + 1);
  const decrement = () => onPageChange(page - 1);

  return (
    <div className={`w-full flex justify-between py-5 rounded-lg items-center px-10 ${isMobile ? "relative" : ""} dark:bg-grey-10 dark:border-grey-15`}>
      <div className="flex gap-1">
        <p>{page}</p>
        <p>of</p>
        <p>{totalPages}</p>
      </div>
      <div className={`flex items-center gap-2 ${isMobile ? "max-lg:absolute max-lg:w-full max-lg:justify-between" : ""}`}>
        <Button disabled={page === 1} onClick={decrement} type="primary" className="slider-action-btn">
          <GrFormPreviousLink />
        </Button>
        <Button disabled={page === totalPages} onClick={increment} type="primary" className="slider-action-btn">
          <GrFormNextLink />
        </Button>
      </div>
    </div>
  );
}