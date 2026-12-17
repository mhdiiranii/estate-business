"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import ApiClient from "@/app/services/ApiClient";
import { CompaniesType, PropertiType, PropertyFilters, SliderType } from "@/app/models/types/properti";
import SkeletonSlider from "../framer/skeletonSlider";
import PropertyCard from "./PropertyCard";
import CompanyCard from "./CompanyCard";
import Pagination from "./Pagination";
import SliderHeader from "./SliderHeader";

interface SliderProps {
  query: "properti" | "companies";
  title: string;
  head: string;
  viewBtn?: boolean;
  viewBtnText?: string;
  viewBtnHref?: string;
  searchQuery?: string;
  filters?: PropertyFilters;
}

interface GetDataParams {
  query: string;
  limit: number;
  page: number;
  search?: string;
  filters?: PropertyFilters;
}

export default function Slider({ query, title, head, viewBtn = true, viewBtnText, viewBtnHref, searchQuery, filters }: SliderProps) {
  const [page, setPage] = useState(1);
  const [limit, setLimit] = useState<number | null>(null);

  // FIX: Extracted responsive limit calculation to effect
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 768) {
        return setLimit(1);
      } else if (window.innerWidth < 1440) {
        return setLimit(2);
      } else if (window.innerWidth > 1440) {
        return setLimit(() => (query === "companies" ? 2 : 3));
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, [query]);

  async function getData({ query, page, limit, search, filters }: GetDataParams) {
    if (query === "properti") {
      return await ApiClient().getProperti(page, limit, search, filters).then((res) => res.data);
    } else {
      return await ApiClient().getCompanies(page, limit).then((res) => res.data);
    }
  }

  const filterKey = JSON.stringify(filters ?? {});

  useEffect(() => {
    setPage(1);
  }, [searchQuery, filterKey]);

  const { data, isLoading } = useQuery<SliderType>({
    queryKey: [query, page, limit, searchQuery, filterKey],
    queryFn: async () => {
      if (limit === null) throw new Error("Limit not set");
      return await getData({ query, page, limit, search: searchQuery, filters });
    },
    staleTime: 1000 * 60,
    enabled: limit !== null,
  });

  const totalPages = data?.length ?? 0;
  const items = data?.data ?? [];

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setPage(newPage);
    }
  };

  const isMobile = typeof window !== "undefined" && window.innerWidth < 768;

  // Common header
  const header = (
    <SliderHeader
      head={head}
      title={title}
      viewBtn={viewBtn}
      viewBtnText={viewBtnText}
      viewBtnHref={viewBtnHref}
    />
  );

  // Common pagination
  const pagination = (
    <Pagination
      page={page}
      totalPages={totalPages}
      onPageChange={handlePageChange}
      isMobile={isMobile}
    />
  );

  if (query === "properti") {
    return (
      <section className="container-section">
        <div className="w-full flex gap-12 flex-col px-6">
          {header}
          <div className="grid max-md:screengrid-cols-1 max-laptop:grid-cols-2 laptop:grid-cols-3 justify-between items-start laptop:gap-5 desktop:gap-7 w-full">
            {isLoading ? (
              <SkeletonSlider component="properti" column={limit} />
            ) : (
              (items as PropertiType[]).map((item, index) => (
                <PropertyCard key={`${item.id || item.properties_code || index}-${index}`} item={item} />
              ))
            )}
          </div>
          {pagination}
        </div>
      </section>
    );
  }

  return (
    <section className="container-section">
      <div className="w-full flex gap-12 flex-col">
        <div className="flex flex-col justify-between px-6">
          <h2 className="w-full text-left">{head}</h2>
          <div className="flex flex-wrap justify-between gap-10 mt-3.5 mb-20">
            <p className="w-2/3 max-md:w-full">{title}</p>
            {viewBtn && (
              <a href={viewBtnHref || "/about-us"}>
                <button className="my-btn dark:!bg-grey-15 max-md:!w-full dark:hover:!bg-grey-10 dark:!text-white">
                  {viewBtnText || "View All Companies"}
                </button>
              </a>
            )}
          </div>
        </div>
        <div className="grid max-md:screengrid-cols-1 grid-cols-2 justify-between items-start gap-5 desktop:gap-7 w-full">
          {isLoading ? (
            <SkeletonSlider component="companies" column={limit} />
          ) : (
            (items as CompaniesType[]).map((item, index) => (
              <CompanyCard key={`${item.company}-${index}`} item={item} />
            ))
          )}
        </div>
        {pagination}
      </div>
    </section>
  );
}