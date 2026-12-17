"use client";

import Image from "next/image";
import Link from "next/link";
import { Button } from "antd";
import { MdBathroom, MdBedroomParent, MdOutlineApartment } from "react-icons/md";
import { PropertiType } from "@/app/models/types/properti";

interface PropertyCardProps {
  item: PropertiType;
}

export default function PropertyCard({ item }: PropertyCardProps) {
  // FIX: Use first image with bounds check, fallback to placeholder
  const imageSrc = item.images?.[0] || "/placeholder.jpg";
  const altText = item.name || "Property";
  const detailHref = `/property/${encodeURIComponent(item.name || "")}`;

  return (
    <div className="flex border border-grey-15 max-md:col-span-full justify-around w-full h-full flex-col gap-8 p-6 laptop:p-7 desktop:p-10 rounded-lg">
      <Link href={detailHref} className="block">
        <Image src={imageSrc} alt={altText} width={300} height={400} className="w-auto rounded-lg" />
      </Link>
      <div className="flex flex-col">
        <Link href={detailHref}>
          <h4>{item.name}</h4>
        </Link>
        <p>Lorem ipsum dolor sit amet consectetur adipisicing elit. Optio, sequi.</p>
      </div>
      <div className="flex flex-wrap w-full gap-1">
        <div className="slider-btn">
          <MdBedroomParent className="bg-white rounded-sm dark:text-black" />
          <span className="flex items-center">
            {item.rooms}
            <p className="truncate">-Bedroo </p>
          </span>
        </div>
        <div className="slider-btn">
          <MdBathroom className="bg-white rounded-sm dark:text-black" />
          <span className="flex items-center">
            {item.bathrooms}
            <p className="truncate ">-Bathroom</p>
          </span>
        </div>
        <div className="slider-btn">
          <MdOutlineApartment className="bg-white rounded-sm dark:text-black" />
          <p className="truncate ">{item.property_type}</p>
        </div>
      </div>
      <div className="flex w-full justify-start items-center">
        <p>{item.sale_type}</p>
      </div>
      <div className="flex justify-between w-full items-end">
        <div className="flex flex-col justify-start">
          <p>Price</p>
          <h4>${item.price || item.rent}</h4>
        </div>
        <Button href={detailHref} type="primary" size="middle" className="!bg-purple-60 !h-12 !text-white">
          View Property Details
        </Button>
      </div>
    </div>
  );
}