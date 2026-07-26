import { redirect } from "next/navigation";

import { getTimeZone } from "@/lib/dal";
import { monthOf, todayIn } from "@/lib/dates";

export const dynamic = "force-dynamic";

/**
 * The week view became the calendar. Kept as a redirect because /week was
 * linked from the app and may be bookmarked or installed as a shortcut.
 */
export default async function WeekRedirect() {
  redirect(`/calendar/${monthOf(todayIn(await getTimeZone()))}`);
}
