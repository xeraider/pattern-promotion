import { findRentableDress } from "@/lib/dresses";
import { getUnavailableDays } from "@/lib/requests";

// The taken days for each copy of one size, as /api/availability/<slug>?size=M.
// Public, so it only returns days and never anything about the customer.
export async function GET(request, { params }) {
  const { slug } = await params;
  const size = new URL(request.url).searchParams.get("size") ?? "";

  try {
    if (!(await findRentableDress(slug, size))) {
      return Response.json({ error: "Dress not found" }, { status: 404 });
    }
    const copies = await getUnavailableDays(slug, size);
    return Response.json({ copies }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Availability not loaded:", error.message);
    return Response.json({ error: "Availability not loaded" }, { status: 500 });
  }
}
