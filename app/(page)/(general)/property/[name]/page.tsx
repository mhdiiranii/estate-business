"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { Skeleton } from "antd";
import { MdBathroom, MdBedroomParent, MdOutlineApartment } from "react-icons/md";
import { FaRegCalendar, FaArrowLeft } from "react-icons/fa6";
import { IoLocationSharp, IoCube } from "react-icons/io5";
import { PropertiType } from "@/app/models/types/properti";
import Cta from "@/app/(page)/(block)/cta";

export default function PropertyDetailPage() {
  const params = useParams<{ name: string }>();
  const rawName = params?.name;
  const name = typeof rawName === "string" ? decodeURIComponent(rawName) : "";

  const [property, setProperty] = useState<PropertiType | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [activeImage, setActiveImage] = useState(0);

  useEffect(() => {
    if (!name) return;
    let cancelled = false;
    setLoading(true);
    setNotFound(false);

    fetch(`/api/properti/${encodeURIComponent(name)}`)
      .then(async (res) => {
        if (res.status === 404) return null;
        if (!res.ok) throw new Error("Failed to load property");
        return res.json();
      })
      .then((json) => {
        if (cancelled) return;
        if (!json) {
          setNotFound(true);
        } else {
          setProperty(json.data);
          setActiveImage(0);
        }
      })
      .catch(() => {
        if (!cancelled) setNotFound(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [name]);

  if (loading) {
    return (
      <div className="container-section mt-28 mb-40">
        <div className="w-full max-w-5xl flex flex-col gap-6 px-6">
          <Skeleton active title={{ width: "50%" }} paragraph={{ rows: 2 }} />
          <Skeleton.Image active className="!w-full !h-[400px] rounded-xl" />
          <Skeleton active paragraph={{ rows: 4 }} />
        </div>
      </div>
    );
  }

  if (notFound || !property) {
    return (
      <div className="container-section mt-28 mb-40">
        <div className="flex flex-col items-center gap-6 py-24 text-center">
          <h2>Property Not Found</h2>
          <p>The property you are looking for does not exist or has been removed.</p>
          <Link
            href="/property"
            className="my-btn flex items-center gap-2 !bg-purple-60 !text-white rounded-[10px] !px-6 !py-3.5"
          >
            <FaArrowLeft />
            Back to Properties
          </Link>
        </div>
      </div>
    );
  }

  const images = property.images?.length ? property.images : ["/placeholder.jpg"];
  const priceLabel = property.sale_type === "Rent" ? "Monthly Rent" : "Price";
  const priceValue = property.sale_type === "Rent" ? property.rent : property.price;

  const specs = [
    { label: "Rooms", value: property.rooms, Icon: MdBedroomParent },
    { label: "Bathrooms", value: property.bathrooms, Icon: MdBathroom },
    { label: "Area", value: property.area ? `${property.area} m²` : undefined, Icon: IoCube },
    { label: "Built Year", value: property.year_built, Icon: FaRegCalendar },
    { label: "Property Type", value: property.property_type, Icon: MdOutlineApartment },
  ];

  return (
    <div className="flex flex-col gap-10 md:gap-20 pb-40">
      <section className="mt-28 container mx-auto px-6 flex flex-col gap-8">
        <Link href="/property" className="flex items-center gap-2 text-grey-60 dark:text-grey-40 hover:text-purple-60 transition-colors w-fit">
          <FaArrowLeft />
          Back to Properties
        </Link>

        <div className="flex flex-wrap justify-between items-start gap-6">
          <div className="flex flex-col gap-3">
            <h1>{property.name}</h1>
            <p className="flex items-center gap-2 text-grey-60 dark:text-grey-40">
              <IoLocationSharp />
              {[property.address, property.city, property.province].filter(Boolean).join(", ")}
            </p>
          </div>
          <div className="sub-container items-start">
            <p>{priceLabel}</p>
            <h2 className="!text-purple-60">
              {priceValue != null ? `$${Number(priceValue).toLocaleString("en-US")}` : "—"}
            </h2>
            <span className="text-sm text-grey-60 dark:text-grey-40">{property.sale_type}</span>
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="relative w-full aspect-[16/9] rounded-xl overflow-hidden border border-grey-15">
            <Image
              src={images[activeImage] || images[0]}
              alt={property.name || "Property"}
              fill
              className="object-cover"
              sizes="(max-width: 768px) 100vw, 1200px"
              priority
            />
          </div>
          {images.length > 1 && (
            <div className="flex flex-wrap gap-3">
              {images.map((image, index) => (
                <button
                  key={`${image}-${index}`}
                  type="button"
                  onClick={() => setActiveImage(index)}
                  className={`relative w-24 h-20 rounded-lg overflow-hidden border-2 transition-colors ${
                    index === activeImage ? "border-purple-60" : "border-grey-15 hover:border-grey-40"
                  }`}
                >
                  <Image src={image} alt={`${property.name} ${index + 1}`} fill className="object-cover" sizes="96px" />
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-6">
          <h3 className="text-xl font-semibold dark:text-white">Property Details</h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {specs.map(({ label, value, Icon }) => (
              <div key={label} className="sub-container flex-row items-center gap-3 !px-4 !py-3.5">
                <Icon className="text-purple-60" size={22} />
                <div className="flex flex-col">
                  <span className="text-xs text-grey-60 dark:text-grey-40">{label}</span>
                  <span className="font-medium dark:text-white">{value ?? "—"}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {property.features && property.features.length > 0 && (
          <div className="flex flex-col gap-4">
            <h3 className="text-xl font-semibold dark:text-white">Features</h3>
            <div className="flex flex-wrap gap-2">
              {property.features.map((feature) => (
                <span
                  key={feature}
                  className="px-4 py-2 rounded-lg border border-grey-15 bg-grey-10 dark:bg-grey-08 text-sm dark:text-white"
                >
                  {feature}
                </span>
              ))}
            </div>
          </div>
        )}
      </section>

      <Cta />
    </div>
  );
}