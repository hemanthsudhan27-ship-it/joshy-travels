import { Suspense } from "react";
import { redirect } from "next/navigation";

interface PageProps {
  params: Promise<{ slug: string }>;
}

async function RedirectSlug({ params }: PageProps): Promise<React.ReactNode> {
  const { slug } = await params;
  redirect(`/destinations/${slug}`);
  return null;
}

export default function PackageDetailRedirectPage({ params }: PageProps) {
  return (
    <Suspense fallback={null}>
      <RedirectSlug params={params} />
    </Suspense>
  );
}
