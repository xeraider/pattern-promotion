import { dresses } from "@/data/dresses";
import { getUnavailableDays } from "@/lib/requests";

// Public, so it only returns days and never anything about the customer.
export async function GET(request, { params }) {
  const { slug } = await params;
  if (!dresses.some((dress) => dress.slug === slug)) {
    return Response.json({ error: "Dress not found" }, { status: 404 });
  }

  try {
    const days = await getUnavailableDays(slug);
    return Response.json({ days }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    console.error("Availability not loaded:", error.message);
    return Response.json({ error: "Availability not loaded" }, { status: 500 });
  }
}
