import defaultBusinessProfile from "@/data/business-profile.json";
import type { BusinessProfileData } from "@/types/seo";

const profile = defaultBusinessProfile as BusinessProfileData;

export interface OfficeAddress {
  label: string;
  address: string;
  mapsUrl?: string;
  openingHours?: string;
}

export interface ContactNumber {
  display: string;
  tel: string;
  isPrimaryWhatsApp?: boolean;
}

export function buildBranchesDisplay(
  bp: BusinessProfileData = profile
): OfficeAddress[] {
  return bp.branches
    .filter((b) => b.active)
    .map((b) => ({
      label: b.name,
      address: [b.addressLine, b.locality, b.region, b.postalCode]
        .filter(Boolean)
        .join(", "),
      mapsUrl: b.googleMapsUrl,
      openingHours: b.openingHours,
    }));
}

export function buildContactNumbersDisplay(
  bp: BusinessProfileData = profile
): ContactNumber[] {
  const all = [bp.primaryPhone, ...bp.additionalPhones].filter(Boolean);
  const seen = new Set<string>();
  const ordered: ContactNumber[] = [];
  for (const num of all) {
    const digits = num.replace(/[^\d]/g, "");
    if (!digits || seen.has(digits)) continue;
    seen.add(digits);
    ordered.push({
      display: num,
      tel: `+${digits}`,
      isPrimaryWhatsApp: digits === bp.whatsappNumber,
    });
  }
  return ordered;
}

export const OFFICE_ADDRESSES: OfficeAddress[] = buildBranchesDisplay(profile);
export const PRIMARY_WHATSAPP_NUMBER = profile.whatsappNumber;
export const PRIMARY_WHATSAPP_DISPLAY = profile.whatsappDisplay;
export const CONTACT_NUMBERS: ContactNumber[] = buildContactNumbersDisplay(profile);

export function buildWhatsAppUrl(
  message: string,
  whatsappNumber = PRIMARY_WHATSAPP_NUMBER
): string {
  const digits = whatsappNumber.replace(/[^\d]/g, "") || PRIMARY_WHATSAPP_NUMBER;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}
