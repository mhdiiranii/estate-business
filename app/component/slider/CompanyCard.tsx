"use client";

import { Button } from "antd";
import { CompaniesType } from "@/app/models/types/properti";

interface CompanyCardProps {
  item: CompaniesType;
}

export default function CompanyCard({ item }: CompanyCardProps) {
  return (
    <div className="flex border border-grey-60 dark:border-grey-15 max-md:col-span-full justify-around w-full h-full flex-col gap-8 p-6 laptop:p-10 desktop:p-12 rounded-lg">
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <p>Since {item.since}</p>
          <h3>{item.company}</h3>
        </div>
        <div>
          <Button href={item.website} type="link" className="my-btn dark:!bg-grey-15 max-md:!w-full dark:hover:!bg-grey-10 dark:!text-white">
            Visit Website
          </Button>
        </div>
      </div>
      <div className="flex justify-between items-center">
        <div className="flex flex-col gap-2">
          <p>Domain</p>
          <h6>{item.domain}</h6>
        </div>
        <div className="flex flex-col gap-2">
          <div>Category</div>
          <div>{item.category}</div>
        </div>
      </div>
      <div className="flex flex-col gap-1">
        <p>What They Said 🤗</p>
        <p className="pl-2">{item.testimonial?.source}</p>
        <p className="pl-4 dark:!text-white !text-black">{item.testimonial?.quote}</p>
      </div>
    </div>
  );
}