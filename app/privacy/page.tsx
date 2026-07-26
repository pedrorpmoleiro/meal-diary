import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/preferences";
import {
  CONTROLLER,
  LAST_UPDATED,
  SUPERVISORY_AUTHORITY,
} from "@/lib/legal";

export const metadata: Metadata = {
  title: "Privacy policy",
  description:
    "What Ceia stores, why, for how long, and the rights you have over it under the GDPR.",
};

export default async function PrivacyPage() {
  const locale = await getLocale();

  return (
    <LegalPage title="Privacy policy" updated={LAST_UPDATED} locale={locale}>
      <p>
        Ceia is a meal diary. It stores what you tell it you ate, and as little
        else as possible. This policy explains what is collected, why, where it
        goes, how long it is kept, and what you can demand of us.
      </p>
      <p>
        It is written to meet the EU General Data Protection Regulation
        (Regulation (EU) 2016/679, “GDPR”). If you are outside the EU or UK, the
        same practices apply to you.
      </p>

      <h2>1. Who is responsible for your data</h2>
      <p>
        The <strong>data controller</strong> is {CONTROLLER.name}
        {/* Address is optional — a sole trader need not publish one. */}
        {CONTROLLER.address ? `, ${CONTROLLER.address}` : ""}. You can reach us
        about anything in this policy at{" "}
        <a href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a>.
      </p>

      <h2>2. What we collect</h2>
      <p>We collect only two categories of information.</p>

      <h3>Account information</h3>
      <ul>
        <li>Your email address</li>
        <li>The name you choose to display</li>
        <li>
          Your password, which is <strong>hashed</strong> by our authentication
          provider. We never see it and cannot recover it.
        </li>
        <li>
          Session records, which include your IP address, browser user agent,
          and sign-in times. These exist so we can keep you signed in and detect
          abuse.
        </li>
      </ul>

      <h3>Your diary</h3>
      <ul>
        <li>The foods and drinks you log, with optional quantities and units</li>
        <li>The meal slot and the date and time you assign to each entry</li>
        <li>Whether you ate at home or out, and the place name if you add one</li>
        <li>Any free-text note you write on an entry</li>
      </ul>

      <p>
        We do <strong>not</strong> use analytics, advertising, tracking pixels,
        third-party embeds, or profiling. We do not buy or receive data about
        you from anyone else. There is no automated decision-making of the kind
        described in Article 22 GDPR.
      </p>

      <h3>A note on health data</h3>
      <p>
        Food logs can reveal information about health, religion, or lifestyle —
        Article 9 GDPR treats some of that as a{" "}
        <strong>special category</strong> of personal data. Ceia does not ask
        for such information and does not analyse your entries to infer it, but
        anything you type into a note is stored as you wrote it. Please only
        write what you are comfortable storing.
      </p>

      <h2>3. Why we process it, and on what legal basis</h2>
      <table>
        <thead>
          <tr>
            <th>Purpose</th>
            <th>Legal basis (Article 6 GDPR)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Creating your account and signing you in</td>
            <td>Performance of a contract — Article 6(1)(b)</td>
          </tr>
          <tr>
            <td>Storing and showing you your diary</td>
            <td>Performance of a contract — Article 6(1)(b)</td>
          </tr>
          <tr>
            <td>Keeping the service secure and preventing abuse</td>
            <td>Legitimate interests — Article 6(1)(f)</td>
          </tr>
          <tr>
            <td>Remembering your theme and time zone</td>
            <td>
              Necessary for a service you asked for — Article 6(1)(b); these
              cookies are strictly functional
            </td>
          </tr>
          <tr>
            <td>Meeting legal obligations, if we ever have one</td>
            <td>Legal obligation — Article 6(1)(c)</td>
          </tr>
        </tbody>
      </table>

      <h2>4. Cookies</h2>
      <p>
        Ceia sets three first-party cookies and no third-party cookies. None of
        them are used for advertising, analytics, or tracking across sites.
      </p>
      <table>
        <thead>
          <tr>
            <th>Cookie</th>
            <th>Purpose</th>
            <th>Life</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Session cookie</td>
            <td>Keeps you signed in. Set by our authentication provider.</td>
            <td>Until it expires or you sign out</td>
          </tr>
          <tr>
            <td>
              <code>tz</code> / <code>tz_pinned</code>
            </td>
            <td>
              Your time zone, so a day in your diary matches a day where you
              live
            </td>
            <td>1 year</td>
          </tr>
          <tr>
            <td>
              <code>theme</code>
            </td>
            <td>Whether you chose light, dark, or system appearance</td>
            <td>1 year</td>
          </tr>
        </tbody>
      </table>
      <p>
        Because all three are strictly necessary to provide a service you
        actively requested, we do not show a consent banner — none is required
        under Article 5(3) of the ePrivacy Directive. If we ever add analytics,
        we will ask for your consent first.
      </p>

      <h2>5. Who else can see it</h2>
      <p>
        We do not sell your data, and we do not share it with anyone for their
        own purposes. We rely on the following <strong>processors</strong>, who
        act only on our instructions:
      </p>
      <ul>
        <li>
          <strong>Neon</strong> — hosts the database that stores your diary, and
          provides the authentication that stores your account credentials.
        </li>
        <li>
          <strong>{CONTROLLER.hostingProvider}</strong> — hosts the application
          itself and processes requests in transit.
        </li>
      </ul>
      <p>
        We may also disclose data where we are legally required to, for example
        in response to a valid court order.
      </p>

      <h2>6. Where your data is stored</h2>
      <p>
        Your database is hosted in <strong>{CONTROLLER.dataRegion}</strong>. Where
        any processing involves a transfer outside the European Economic Area,
        it is covered by an adequacy decision or by Standard Contractual Clauses
        adopted by the European Commission.
      </p>

      <h2>7. How long we keep it</h2>
      <ul>
        <li>
          <strong>Your diary and account:</strong> until you delete them. Ceia is
          a diary — old entries are the point, so we do not expire them.
        </li>
        <li>
          <strong>When you delete your account:</strong> your entries and account
          record are removed from the live database immediately. Encrypted
          backups may retain them for up to {CONTROLLER.backupRetention}, after
          which they are overwritten.
        </li>
        <li>
          <strong>Session records:</strong> removed when the session expires or
          you sign out.
        </li>
      </ul>

      <h2>8. Your rights</h2>
      <p>Under the GDPR you have the right to:</p>
      <ul>
        <li>
          <strong>Access</strong> your data (Article 15) — Settings → Export my
          data gives you everything in machine-readable JSON, immediately and
          without asking us.
        </li>
        <li>
          <strong>Rectify</strong> anything inaccurate (Article 16) — every entry
          is editable in the app.
        </li>
        <li>
          <strong>Erase</strong> your data (Article 17) — Settings → Delete my
          account removes your account and every entry.
        </li>
        <li>
          <strong>Port</strong> your data elsewhere (Article 20) — the same JSON
          export.
        </li>
        <li>
          <strong>Restrict</strong> or <strong>object to</strong> processing
          (Articles 18 and 21).
        </li>
        <li>
          <strong>Withdraw consent</strong> at any time, where we relied on it.
        </li>
      </ul>
      <p>
        Most of these you can exercise yourself in Settings without contacting
        anyone. For anything else, email{" "}
        <a href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a>; we will
        respond within one month, as Article 12(3) requires.
      </p>
      <p>
        If you think we have handled your data badly, you can complain to your
        national supervisory authority. In {SUPERVISORY_AUTHORITY.country} that
        is{" "}
        <a href={SUPERVISORY_AUTHORITY.url} rel="noreferrer">
          {SUPERVISORY_AUTHORITY.name}
        </a>
        .
      </p>

      <h2>9. Security</h2>
      <p>
        Traffic is encrypted in transit with TLS. Passwords are hashed by our
        authentication provider and are never visible to us. Every query for
        diary data is restricted to the signed-in account at the database level,
        so one account cannot read another&rsquo;s entries. No system is
        perfectly secure, and we do not claim otherwise.
      </p>

      <h2>10. Children</h2>
      <p>
        Ceia is not directed at children and is not intended for anyone under{" "}
        {CONTROLLER.minimumAge}. We do not knowingly collect data from children
        under that age. If you believe a child has given us data, contact us and
        we will delete it.
      </p>

      <h2>11. Changes</h2>
      <p>
        If this policy changes materially, we will update the date at the top and
        tell you in the app before the change takes effect.
      </p>
    </LegalPage>
  );
}
