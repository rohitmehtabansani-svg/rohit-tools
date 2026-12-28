import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@/lib/security/rate-limit";

// 100% Free Official India Post Pincode Lookup API (no API key or fee needed)
export async function GET(request: Request) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`pincode:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: "Too many pincode lookups. Please wait a moment." }, { status: 429 });
  }

  const { searchParams } = new URL(request.url);
  const pin = (searchParams.get("pin") ?? "").replace(/\D/g, "");
  if (pin.length !== 6) {
    return NextResponse.json({ error: "Please enter a valid 6-digit Indian pincode." }, { status: 400 });
  }

  try {
    const res = await fetch(`https://api.postalpincode.in/pincode/${pin}`, {
      next: { revalidate: 86400 },
    });
    if (!res.ok) {
      return NextResponse.json({ error: "India Post service unavailable right now." }, { status: 502 });
    }
    const payload = (await res.json()) as Array<{
      Status?: string;
      PostOffice?: Array<{
        Name: string;
        District: string;
        State: string;
        Block?: string;
      }>;
    }>;

    const first = payload?.[0];
    if (!first || first.Status !== "Success" || !first.PostOffice?.length) {
      return NextResponse.json({ error: "No address found for this pincode." }, { status: 404 });
    }

    const offices = first.PostOffice.map((o) => ({
      name: o.Name,
      district: o.District,
      state: o.State,
      block: o.Block ?? "",
    }));

    return NextResponse.json({
      pincode: pin,
      district: offices[0].district,
      state: offices[0].state,
      postOffices: offices,
    });
  } catch {
    return NextResponse.json({ error: "Could not reach India Post API." }, { status: 502 });
  }
}
