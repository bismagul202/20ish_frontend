import Link from "next/link";
import type { WebsiteSettings } from "@/features/storefront/website-settings";

export function BusinessDetails({ settings, businessName, supportEmail }: {
  settings?: WebsiteSettings | null;
  businessName?: string;
  supportEmail?: string;
}) {
  const { email, phone, address, hours, social_links: links } = settings ?? {};
  if (!businessName && !supportEmail && !email && !phone && !address && !hours && !links?.length) return null;

  return (
    <address className="managed-business-details">
      {businessName && <strong>{businessName}</strong>}
      {supportEmail && supportEmail !== email && <a href={`mailto:${supportEmail}`}>{supportEmail}</a>}
      {email && <a href={`mailto:${email}`}>{email}</a>}
      {phone && <a href={`tel:${phone.replace(/[^+\d]/g, "")}`}>{phone}</a>}
      {address && <span>{address}</span>}
      {hours && <span>{hours}</span>}
      {links?.length ? <ul>{links.map(({ href, label }, index) => <li key={index}><Link href={href}>{label}</Link></li>)}</ul> : null}
    </address>
  );
}
