import { getCurrentUser } from "@/lib/dal";
import { exportEntries } from "@/lib/queries";

/**
 * GDPR Article 20 — the user's own data, in a structured, commonly used,
 * machine-readable format. Scoped to the caller's session; there is no way to
 * ask for anyone else's.
 */
export async function GET() {
  const user = await getCurrentUser();
  if (!user) return new Response(null, { status: 401 });

  const entries = await exportEntries(user.id);

  const payload = {
    exportedAt: new Date().toISOString(),
    account: { name: user.name, email: user.email },
    entries: entries.map((entry) => ({
      date: entry.entryDate,
      slot: entry.slot,
      eatenAt: entry.eatenAt.toISOString(),
      place: entry.place,
      placeName: entry.placeName,
      note: entry.note,
      items: entry.items,
    })),
  };

  const filename = `ceia-export-${new Date().toISOString().slice(0, 10)}.json`;

  return new Response(JSON.stringify(payload, null, 2), {
    headers: {
      "content-type": "application/json; charset=utf-8",
      "content-disposition": `attachment; filename="${filename}"`,
      // Never let a personal export sit in a shared cache.
      "cache-control": "no-store, private",
    },
  });
}
