"use client";

import { Button } from "antd";

interface SliderHeaderProps {
  head: string;
  title: string;
  viewBtn?: boolean;
  viewBtnText?: string;
  viewBtnHref?: string;
}

export default function SliderHeader({ head, title, viewBtn = true, viewBtnText = "View All Properties", viewBtnHref = "/about-us" }: SliderHeaderProps) {
  return (
    <div className="flex w-full flex-col justify-between px-6">
      <h2 className="w-full text-left">{head}</h2>
      <div className="flex max-md:flex-wrap justify-between gap-10 mt-3.5 mb-20">
        <p className="w-full max-md:w-full">{title}</p>
        {viewBtn && (
          <Button type="text" className="my-btn dark:!bg-grey-15 max-md:!w-full dark:hover:!bg-grey-10 dark:!text-white">
            {viewBtnText}
          </Button>
        )}
      </div>
    </div>
  );
}