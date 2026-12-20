import { redirect } from "next/navigation";

// The emails about new requests link here.
export default function AdminPage() {
  redirect("/admin/bookings");
}
