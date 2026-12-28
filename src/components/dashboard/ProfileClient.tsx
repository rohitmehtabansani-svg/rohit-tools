"use client";

import React, { useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import { Loader2, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Label, Select } from "@/components/ui/form-controls";
import { createClient } from "@/lib/supabase/client";

export function ProfileClient({
  userId,
  email,
  initialFullName,
  initialPhone,
  initialBusinessName,
  initialLanguage,
}: {
  userId: string;
  email: string;
  initialFullName: string;
  initialPhone: string;
  initialBusinessName: string;
  initialLanguage: "en" | "hi";
}) {
  const [fullName, setFullName] = useState(initialFullName);
  const [phone, setPhone] = useState(initialPhone);
  const [businessName, setBusinessName] = useState(initialBusinessName);
  const [preferredLanguage, setPreferredLanguage] = useState<"en" | "hi">(initialLanguage);
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const supabase = createClient();
    if (!supabase) {
      toast.error("Supabase is not configured yet.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from("profiles")
        .update({
          full_name: fullName.trim(),
          phone: phone.trim() || null,
          business_name: businessName.trim() || null,
          preferred_language: preferredLanguage,
        })
        .eq("id", userId);

      if (error) {
        toast.error(error.message);
        return;
      }
      toast.success("Profile updated successfully!");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <Card className="p-6">
        <form onSubmit={handleSave} className="space-y-4">
          <div className="space-y-1.5">
            <Label>Email Address</Label>
            <Input value={email} disabled />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-name">Full Name</Label>
              <Input
                id="prof-name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-phone">Phone Number</Label>
              <Input
                id="prof-phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <Label htmlFor="prof-biz">Shop / Business Name (Optional)</Label>
              <Input
                id="prof-biz"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="e.g. Digital Print Studio"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="prof-lang">Preferred Language</Label>
              <Select
                id="prof-lang"
                value={preferredLanguage}
                onChange={(e) => setPreferredLanguage(e.target.value as "en" | "hi")}
              >
                <option value="en">English</option>
                <option value="hi">हिन्दी (Hindi)</option>
              </Select>
            </div>
          </div>

          <Button type="submit" disabled={saving}>
            {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save Profile
          </Button>
        </form>
      </Card>

      <Card className="p-6 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-semibold text-slate-900">Password & Security</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Update your account password securely anytime.
          </p>
        </div>
        <Link href="/reset-password">
          <Button variant="outline" size="sm">
            Change Password
          </Button>
        </Link>
      </Card>
    </div>
  );
}
