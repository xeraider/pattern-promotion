import { getPhoto } from "@/lib/photos";

// Uploaded dress photos. Each upload gets a new id, so browsers can keep them for good.
export async function GET(request, { params }) {
  const { id } = await params;

  try {
    const photo = await getPhoto(id);
    if (!photo) return new Response("Photo not found", { status: 404 });
    return new Response(photo, {
      headers: {
        "Content-Type": "image/jpeg",
        "Cache-Control": "public, max-age=31536000, immutable",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    console.error("Photo not loaded:", error.message);
    return new Response("Photo not loaded", { status: 500 });
  }
}
