export type AppRole = "user" | "admin" | "super_admin";

export type ServicePricingModel = "free" | "credit" | "premium";
export type ServiceStatus = "active" | "coming_soon" | "inactive" | "maintenance";

export interface ServiceCategory {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  sort_order: number;
  is_active: boolean;
}

export interface PlatformService {
  id: string;
  slug: string;
  category_id: string;
  category_slug?: string;
  category_name?: string;
  name: string;
  short_description: string;
  description: string;
  icon: string;
  thumbnail_url?: string | null;
  status: ServiceStatus;
  pricing_model: ServicePricingModel;
  credit_cost: number;
  is_featured: boolean;
  sort_order: number;
  usage_count: number;
  config: Record<string, unknown>;
}
