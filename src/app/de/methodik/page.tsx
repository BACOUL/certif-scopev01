import { Methodology } from "@/components/international/Pages";
import { V2_INTL_REVIEW } from "@/lib/v2-international-review";
import { pageMetadata } from "@/lib/site-locales";
const [title,description,availability]=V2_INTL_REVIEW.de;
export const metadata = pageMetadata("de", "methodology", title, description+" "+availability);
export default function Page() { return <Methodology locale="de"/>; }
