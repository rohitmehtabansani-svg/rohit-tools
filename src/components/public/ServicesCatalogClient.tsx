"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowRight, Clock, Search } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/form-controls";
import { ServiceIcon } from "@/components/layout/ServiceIcon";
import type { PlatformService, ServiceCategory } from "@/lib/services/types";

export function ServicesCatalogClient({
  categories,
  services,
  compact = false,
}: {
  categories: ServiceCategory[];
  services: PlatformService[];
  compact?: boolean;
}) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("all");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((svc) => {
      const catOk =
        selectedCategory === "all" || svc.category_slug === selectedCategory || svc.category_id === selectedCategory;
      if (!catOk) return false;
      if (!q) return true;
      return (
        svc.name.toLowerCase().includes(q) ||
        svc.short_description.toLowerCase().includes(q) ||
        (svc.category_name ?? "").toLowerCase().includes(q)
      );
    });
  }, [services, query, selectedCategory]);

  const displayed = compact ? filtered.slice(0, 6) : filtered;

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row gap-3 md:items-center md:justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search tools (e.g. Shok Sandesh, ID Card, Resume)..."
            className="pl-9 bg-white"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setSelectedCategory("all")}
            className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
              selectedCategory === "all"
                ? "bg-blue-600 text-white border-blue-600"
                : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
            }`}
          >
            All Services ({services.length})
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setSelectedCategory(cat.slug)}
              className={`rounded-full px-3.5 py-1.5 text-xs font-medium border transition cursor-pointer ${
                selectedCategory === cat.slug
                  ? "bg-blue-600 text-white border-blue-600"
                  : "bg-white text-slate-600 border-slate-200 hover:border-slate-300"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {displayed.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white py-14 text-center">
          <p className="text-sm font-medium text-slate-700">No services match your search.</p>
          <p className="text-xs text-slate-500 mt-1">Try clearing your filter or searching another keyword.</p>
          <Button
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => {
              setQuery("");
              setSelectedCategory("all");
            }}
          >
            Reset Filters
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {displayed.map((svc) => {
            const isActive = svc.status === "active";
            return (
              <Card
                key={svc.id}
                className="flex flex-col p-5 hover:border-blue-300 hover:shadow-md transition-all"
              >
                <div className="flex items-start justify-between gap-3 mb-4">
                  <div
                    className={`flex h-11 w-11 items-center justify-center rounded-xl border ${
                      isActive
                        ? "bg-blue-50 text-blue-600 border-blue-200"
                        : "bg-slate-50 text-slate-500 border-slate-200"
                    }`}
                  >
                    <ServiceIcon name={svc.icon} className="h-5 w-5" />
                  </div>
                  <div className="flex flex-wrap gap-1.5 justify-end">
                    {isActive ? (
                      <Badge variant="success">Live Now</Badge>
                    ) : (
                      <Badge variant="secondary">
                        <Clock className="h-3 w-3" /> Coming Soon
                      </Badge>
                    )}
                    {svc.pricing_model === "free" || svc.credit_cost === 0 ? (
                      <Badge>Free</Badge>
                    ) : svc.pricing_model === "premium" ? (
                      <Badge variant="premium">{svc.credit_cost} Credits</Badge>
                    ) : (
                      <Badge variant="warning">{svc.credit_cost} Credits</Badge>
                    )}
                  </div>
                </div>

                <h3 className="text-base font-semibold text-slate-900">{svc.name}</h3>
                <p className="mt-1.5 text-sm text-slate-600 leading-relaxed flex-1">
                  {svc.short_description}
                </p>

                <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between">
                  <span className="text-xs font-medium text-slate-400">
                    {svc.category_name ?? "Digital Tool"}
                  </span>
                  <Link href={`/services/${svc.slug}`}>
                    <Button variant={isActive ? "default" : "outline"} size="sm">
                      {isActive ? "Open Tool" : "View Details"}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Button>
                  </Link>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
