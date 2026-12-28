import { PublicShell } from "@/components/layout/PublicShell";
import { ServicesCatalogClient } from "@/components/public/ServicesCatalogClient";
import { getPublicCatalog } from "@/lib/services/server-catalog";

export const metadata = {
  title: "All Services",
  description: "Explore live and upcoming digital tools on ROHIT TOOLS.",
};

export const dynamic = "force-dynamic";

export default async function ServicesPage() {
  const { categories, services } = await getPublicCatalog();

  return (
    <PublicShell>
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-8">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Digital Services Catalog
          </h1>
          <p className="mt-2 text-sm text-slate-600 max-w-2xl">
            Browse every active and planned tool powered by our modular service architecture.
            New services launch individually without disrupting your account or saved projects.
          </p>
        </div>
        <ServicesCatalogClient categories={categories} services={services} />
      </div>
    </PublicShell>
  );
}
