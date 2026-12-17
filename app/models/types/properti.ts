import { Dispatch, SetStateAction } from "react";

export interface PropertiType {
  id?: string;
  properties_code?: string;
  name?: string;
  province?: string;
  city?: string;
  area?: number;
  rooms?: number;
  bathrooms?: number;
  year_built?: number;
  sale_type?: "Sale" | "Rent";
  price?: number | null;
  rent?: number | null;
  address?: string;
  property_type?: string;
  features?: string[];
  images: string[];
  created_at?: string;
  updated_at?: string;
}

export interface LikeType {
  id?: string;
  user_id: string;
  properti_id: string;
  created_at?: string;
}

type Coment = {
  user_id: string;
  text: string;
};

export interface CommentType {
  id?: string;
  properti_id: string;
  comments: Coment[];
  created_at?: string;
  updated_at?: string;
}

interface price {
  min?: string;
  max?: string;
}

export interface FilterType {
  city?: string;
  property_type?: string;
  price?: price;
  area?: price;
  year_built?: string;
  sale_type?: string;
  rent?: price;
}

export interface PropertyFilters {
  city?: string;
  property_type?: string;
  year_built?: string;
  price_min?: string;
  price_max?: string;
  area_min?: string;
  area_max?: string;
}

export type TestimonialType = {
  quote: string;
  source: string;
};

export interface CompaniesType {
  id?: string;
  company?: string;
  since?: string;
  domain?: string;
  category?: string;
  website?: string;
  testimonial?: TestimonialType;
  created_at?: string;
  updated_at?: string;
}

export interface SliderType {
  data?: PropertiType[] | CompaniesType[];
  length?: number;
  operation?: boolean;
  page?: number;
  setPage?: Dispatch<SetStateAction<number>>;
  loading?: boolean;
  limit?: number | null;
}