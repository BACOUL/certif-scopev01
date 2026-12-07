import V2InternationalReview from "@/components/international/V2InternationalReview";
import { pageMetadata } from "@/lib/site-locales";
import { V2_INTL_REVIEW } from "@/lib/v2-international-review";
const [title,description,availability]=V2_INTL_REVIEW.de;
export const metadata=pageMetadata("de","generate",title,description+" "+availability);
export default function Page(){return <V2InternationalReview locale="de" diagnostic/>;}
