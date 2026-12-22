export interface OfficeAddress {
  label: string;
  address: string;
}

export interface ContactNumber {
  display: string;
  tel: string;
  isPrimaryWhatsApp?: boolean;
}

export const OFFICE_ADDRESSES: OfficeAddress[] = [
  {
    label: "Head Office",
    address:
      "Ground Floor, Mass Tower, Behind Arya Samaj Mandir, Ram Mohan Road, Calicut – 04",
  },
  {
    label: "Branch",
    address: "Crown Plaza Building, Chungam, Thamarassery",
  },
];

export const PRIMARY_WHATSAPP_NUMBER = "917592010022";
export const PRIMARY_WHATSAPP_DISPLAY = "+91 7592 010 022";

export const CONTACT_NUMBERS: ContactNumber[] = [
  { display: "+91 9447 393 735", tel: "+919447393735" },
  { display: "+91 9895 945 003", tel: "+919895945003" },
  { display: "+91 7592 010 015", tel: "+917592010015" },
  {
    display: "+91 7592 010 022",
    tel: "+917592010022",
    isPrimaryWhatsApp: true,
  },
];

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${PRIMARY_WHATSAPP_NUMBER}?text=${encodeURIComponent(
    message
  )}`;
}
