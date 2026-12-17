"use client";

import { Col, ConfigProvider, Row, Select } from "antd";
import { IoLocationSharp, IoCube } from "react-icons/io5";
import { HiHomeModern } from "react-icons/hi2";
import { useEffect, useState } from "react";
import ApiClient from "@/app/services/ApiClient";
import { FaRegCalendar } from "react-icons/fa6";
import { PropertyFilters } from "@/app/models/types/properti";

interface FiltersProps {
  onChange?: (filters: PropertyFilters) => void;
}

const priceRanges = [
  { label: "Under $1M", min: "0", max: "1000000" },
  { label: "$1M - $5M", min: "1000000", max: "5000000" },
  { label: "$5M - $10M", min: "5000000", max: "10000000" },
  { label: "$10M+", min: "10000000", max: undefined },
];

const areaRanges = [
  { label: "0 - 100 m²", min: "0", max: "100" },
  { label: "100 - 300 m²", min: "100", max: "300" },
  { label: "300 - 500 m²", min: "300", max: "500" },
  { label: "500+ m²", min: "500", max: undefined },
];

const Filters = ({ onChange }: FiltersProps) => {
  const [locations, setLocations] = useState<string[]>();
  const [types, setTypes] = useState<string[]>();
  const [years, setYears] = useState<number[]>();
  const [filters, setFilters] = useState<PropertyFilters>({});
  const [priceRange, setPriceRange] = useState<string>();
  const [areaRange, setAreaRange] = useState<string>();

  useEffect(() => {
    ApiClient()
      .filtersItem()
      .then((item) => {
        setLocations(item.data.data.city);
        setTypes(item.data.data.property_type);
        setYears(item.data.data.year_built);
      })
      .catch((err) => console.log(err));
  }, []);

  const update = (patch: PropertyFilters) => {
    const next: PropertyFilters = { ...filters, ...patch };
    (Object.keys(next) as (keyof PropertyFilters)[]).forEach((key) => {
      if (next[key] === undefined) delete next[key];
    });
    setFilters(next);
    onChange?.(next);
  };

  const handlePriceChange = (label?: string) => {
    setPriceRange(label);
    const range = priceRanges.find((r) => r.label === label);
    update({ price_min: range?.min, price_max: range?.max });
  };

  const handleAreaChange = (label?: string) => {
    setAreaRange(label);
    const range = areaRanges.find((r) => r.label === label);
    update({ area_min: range?.min, area_max: range?.max });
  };

  return (
    <Row gutter={100} justify={"space-between"} className=" !w-full">
      <ConfigProvider
        theme={{
          token: {
            colorBorder: "#262626",
            controlHeight: 45,
          },
          components: {
            Select: {
              activeBorderColor: "#262626",
              hoverBorderColor: "#262626",
              colorTextPlaceholder: "#666666",
              colorText: "#666666",
            },
          },
        }}
      >
        <Col className="!p-0 " xs={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4.8 }}>
          <Select
            className="!w-full select "
            variant="outlined"
            value={filters.city}
            onChange={(value) => update({ city: value })}
            allowClear
            size="large"
            placeholder={
              <div className="flex items-center gap-1 text-grey-60 ">
                {" "}
                <IoLocationSharp />
                <span>Location</span>{" "}
              </div>
            }
          >
            {locations?.map((item, index) => (
              <Select.Option key={index} value={item}>
                {item}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col className="!p-0" xs={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4.8 }}>
          <Select
            className="!w-full select"
            variant="outlined"
            size="large"
            value={filters.property_type}
            onChange={(value) => update({ property_type: value })}
            allowClear
            placeholder={
              <div className="flex items-center gap-1">
                {" "}
                <HiHomeModern />
                <span>Property Type</span>{" "}
              </div>
            }
          >
            {types?.map((item, index) => (
              <Select.Option key={index} value={item}>
                {item}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col className="!p-0" xs={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4.8 }}>
          <Select
            className="!w-full select"
            variant="outlined"
            size="large"
            value={priceRange}
            onChange={handlePriceChange}
            allowClear
            placeholder={
              <div className="flex items-center gap-1">
                {" "}
                <HiHomeModern />
                <span>Pricing Range</span>{" "}
              </div>
            }
          >
            {priceRanges.map((range) => (
              <Select.Option key={range.label} value={range.label}>
                {range.label}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col className="!p-0" xs={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4.8 }}>
          <Select
            className="!w-full select"
            variant="outlined"
            size="large"
            value={areaRange}
            onChange={handleAreaChange}
            allowClear
            placeholder={
              <div className="flex items-center gap-1">
                {" "}
                <IoCube />
                <span>Property Size</span>{" "}
              </div>
            }
          >
            {areaRanges.map((range) => (
              <Select.Option key={range.label} value={range.label}>
                {range.label}
              </Select.Option>
            ))}
          </Select>
        </Col>
        <Col className="!p-0" xs={{ span: 24 }} md={{ span: 4 }} lg={{ span: 4.8 }}>
          <Select
            className="!w-full select"
            variant="outlined"
            size="large"
            value={filters.year_built}
            onChange={(value) => update({ year_built: value })}
            allowClear
            placeholder={
              <div className="flex items-center gap-1">
                {" "}
                <FaRegCalendar />
                <span>Build Year</span>{" "}
              </div>
            }
          >
            {years?.map((year) => (
              <Select.Option key={year} value={String(year)}>
                {year}
              </Select.Option>
            ))}
          </Select>
        </Col>
      </ConfigProvider>
    </Row>
  );
};

export default Filters;