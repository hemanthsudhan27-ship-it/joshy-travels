import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Developer SEO Console | Joshy Tours & Travels LLP",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function SeoConsoleLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
