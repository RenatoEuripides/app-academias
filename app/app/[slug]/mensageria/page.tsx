import { redirect } from "next/navigation";

export default async function MensageriaRedirect({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  redirect(`/app/${slug}/disparos`);
}
