import { cache } from "react";
import { unstable_cache } from "next/cache";
import { createClient as createPublicClient } from "@supabase/supabase-js";
import { DEFAULT_CATEGORIES, DEFAULT_SERVICES } from "./catalog";
import type { PlatformService, ServiceCategory } from "./types";
import { isSupabaseConfigured } from "@/lib/utils";

function getAnonClient() {
  if (!isSupabaseConfigured()) return null;
  return createPublicClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false } }
  );
}

// Cached across users for 60s; revalidated immediately when Admin updates services or settings!
const fetchPublicCatalogCached = unstable_cache(
  async (): Promise<{
    categories: ServiceCategory[];
    services: PlatformService[];
    fromDatabase: boolean;
  }> => {
    const supabase = getAnonClient();
    if (!supabase) {
      return { categories: DEFAULT_CATEGORIES, services: DEFAULT_SERVICES, fromDatabase: false };
    }
    try {
      const [catsRes, svcsRes] = await Promise.all([
        supabase
          .from("service_categories")
          .select("*")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase
          .from("services")
          .select("*, service_categories(slug, name)")
          .in("status", ["active", "coming_soon"])
          .order("sort_order", { ascending: true }),
      ]);

      if (catsRes.error || svcsRes.error || !svcsRes.data?.length) {
        return { categories: DEFAULT_CATEGORIES, services: DEFAULT_SERVICES, fromDatabase: false };
      }

      const services: PlatformService[] = svcsRes.data.map((row) => {
        const cat = Array.isArray(row.service_categories)
          ? row.service_categories[0]
          : row.service_categories;
        return {
          id: row.id,
          slug: row.slug,
          category_id: row.category_id,
          category_slug: cat?.slug ?? undefined,
          category_name: cat?.name ?? undefined,
          name: row.name,
          short_description: row.short_description,
          description: row.description,
          icon: row.icon,
          thumbnail_url: row.thumbnail_url,
          status: row.status,
          pricing_model: row.pricing_model,
          credit_cost: row.credit_cost,
          is_featured: row.is_featured,
          sort_order: row.sort_order,
          usage_count: Number(row.usage_count ?? 0),
          config: (row.config as Record<string, unknown>) ?? {},
        };
      });

      return {
        categories: (catsRes.data as ServiceCategory[]) ?? DEFAULT_CATEGORIES,
        services,
        fromDatabase: true,
      };
    } catch {
      return { categories: DEFAULT_CATEGORIES, services: DEFAULT_SERVICES, fromDatabase: false };
    }
  },
  ["public-catalog-v1"],
  { revalidate: 60, tags: ["catalog"] }
);

const fetchPublicSettingsCached = unstable_cache(
  async (): Promise<Record<string, Record<string, unknown>>> => {
    const supabase = getAnonClient();
    if (!supabase) return {};
    try {
      const { data, error } = await supabase
        .from("admin_settings")
        .select("key, value")
        .eq("is_public", true);
      if (error || !data) return {};
      const map: Record<string, Record<string, unknown>> = {};
      for (const row of data) {
        map[row.key] = (row.value as Record<string, unknown>) ?? {};
      }
      return map;
    } catch {
      return {};
    }
  },
  ["public-settings-v1"],
  { revalidate: 60, tags: ["settings"] }
);

export const getPublicCatalog = cache(fetchPublicCatalogCached);
export const getPublicSettings = cache(fetchPublicSettingsCached);
