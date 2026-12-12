import { Home } from "@/components/international/Pages";
import { V2_INTL_REVIEW } from "@/lib/v2-international-review";
import { pageMetadata } from "@/lib/site-locales";
const [title, description, availability] = V2_INTL_REVIEW.en;
export const metadata = pageMetadata("en", "home", title, description + " " + availability);
export default function Page() {
  return <Home locale="en" />;
}
