import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { BreadcrumbItem } from "@/lib/seo/breadcrumbs";

interface BreadcrumbsProps {
  items: BreadcrumbItem[];
  className?: string;
}

export default function Breadcrumbs({ items, className = "" }: BreadcrumbsProps) {
  if (!items || items.length === 0) return null;

  return (
    <nav
      aria-label="Breadcrumb"
      className={`flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-white/60 font-medium ${className}`}
    >
      {items.map((item, idx) => {
        const isLast = idx === items.length - 1;
        return (
          <span key={`${item.path}-${idx}`} className="inline-flex items-center gap-2 min-w-0">
            {idx > 0 && <ChevronRight className="w-3.5 h-3.5 text-white/30 shrink-0" />}
            {isLast ? (
              <span className="text-gold truncate max-w-[220px] sm:max-w-none" aria-current="page">
                {item.name}
              </span>
            ) : (
              <Link
                href={item.path}
                className="py-1.5 sm:py-0 inline-flex items-center hover:text-gold transition-colors"
              >
                {item.name}
              </Link>
            )}
          </span>
        );
      })}
    </nav>
  );
}
