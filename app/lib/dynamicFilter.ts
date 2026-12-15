import { FilterType } from "../models/types/properti";

export type SupabaseFilter = Record<string, unknown>;

export default function DynamicFilter(props: FilterType): SupabaseFilter {
  const filter: SupabaseFilter = {};

  if (props.city) filter.city = props.city;
  if (props.property_type) filter.property_type = props.property_type;
  if (props.year_built) filter.year_built = props.year_built;
  if (props.sale_type) filter.sale_type = props.sale_type;

  if (props.price) {
    if (props.price.min !== undefined) filter.price = { gte: props.price.min };
    if (props.price.max !== undefined) {
      filter.price = { ...(filter.price as object), lte: props.price.max };
    }
  }

  if (props.rent) {
    if (props.rent.min !== undefined) filter.rent = { gte: props.rent.min };
    if (props.rent.max !== undefined) {
      filter.rent = { ...(filter.rent as object), lte: props.rent.max };
    }
  }

  if (props.area) {
    if (props.area.min !== undefined) filter.area = { gte: props.area.min };
    if (props.area.max !== undefined) {
      filter.area = { ...(filter.area as object), lte: props.area.max };
    }
  }

  return filter;
}