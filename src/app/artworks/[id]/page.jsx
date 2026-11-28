
import ArtworkDetailsClient from "@/component/ArtworkDetailsClient";

export const instant = false;

export default async function ArtworkDetailsPage({ params }) {
  const { id } = await params;

  return <ArtworkDetailsClient id={id} />;
}
