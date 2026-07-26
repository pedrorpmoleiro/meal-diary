import Link from "next/link";
import type { Metadata } from "next";

import { LegalPage } from "@/components/legal-page";
import { getLocale } from "@/lib/preferences";
import { CONTROLLER, GOVERNING_LAW, LAST_UPDATED } from "@/lib/legal";

export const metadata: Metadata = {
  title: "Terms of use",
  description: "The terms you agree to when you use Ceia.",
};

export default async function TermsPage() {
  const locale = await getLocale();

  return (
    <LegalPage title="Terms of use" updated={LAST_UPDATED} locale={locale}>
      <p>
        These terms are an agreement between you and {CONTROLLER.name} (“we”,
        “us”) about your use of Ceia. By creating an account you accept them. If
        you do not accept them, please do not use the service.
      </p>

      <h2>1. What Ceia is</h2>
      <p>
        Ceia is a personal meal diary. It lets you record what you ate and drank
        across six slots in a day. That is all it claims to be.
      </p>

      <h2>2. Ceia is not medical or nutritional advice</h2>
      <p>
        <strong>
          Ceia does not provide medical, nutritional, dietary, or health advice,
          and nothing in it is a substitute for a qualified professional.
        </strong>{" "}
        It does not count calories, assess your diet, diagnose anything, or tell
        you whether what you ate was good for you. It only records what you type.
      </p>
      <p>
        If you have questions about your diet or health, speak to a doctor or a
        registered dietitian. If you are experiencing difficulties with eating,
        please seek support from a qualified professional. Never disregard or
        delay professional advice because of something you saw in this app.
      </p>

      <h2>3. Your account</h2>
      <ul>
        <li>
          You must be at least {CONTROLLER.minimumAge} years old to use Ceia.
        </li>
        <li>
          Give an email address you control, and keep your password secret. You
          are responsible for what happens under your account.
        </li>
        <li>
          Tell us at{" "}
          <a href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a> if you
          think someone else has access to it.
        </li>
        <li>One person per account. Do not share an account.</li>
      </ul>

      <h2>4. Acceptable use</h2>
      <p>Please do not:</p>
      <ul>
        <li>Break the law with it, or use it to harm anyone</li>
        <li>
          Try to access another person&rsquo;s account or data, or probe,
          scan, or test the security of the service without our written
          permission
        </li>
        <li>
          Disrupt the service — for example by overloading it, or by automating
          requests at a volume a person could not produce
        </li>
        <li>
          Upload anything unlawful, or anything you do not have the right to
          store
        </li>
        <li>
          Resell, rent, or redistribute the service, or scrape it in bulk
        </li>
      </ul>
      <p>
        We may suspend or close an account that breaks these rules, or that puts
        the service or other users at risk.
      </p>

      <h2>5. Your content</h2>
      <p>
        Your diary is <strong>yours</strong>. You keep every right you have in
        what you write. We claim no ownership of it.
      </p>
      <p>
        You grant us only the narrow permission needed to run the service —
        storing your entries, and showing them back to you. Nothing more. We do
        not publish your entries, show them to other users, sell them, or use
        them to train anything.
      </p>
      <p>
        You can export your data or delete your account at any time from
        Settings. See the{" "}
        <Link href="/privacy">privacy policy</Link> for what happens to it then.
      </p>

      <h2>6. Availability</h2>
      <p>
        We try to keep Ceia running and your data safe, but we do not promise
        that it will always be available, uninterrupted, or free of errors. We
        may change, suspend, or discontinue any part of it. If we ever shut the
        service down, we will give you reasonable notice and a chance to export
        your data first.
      </p>
      <p>
        Keep your own copy of anything you cannot afford to lose. The export in
        Settings exists for exactly this.
      </p>

      <h2>7. No warranty</h2>
      <p>
        To the fullest extent the law allows, Ceia is provided{" "}
        <strong>“as is”</strong> and <strong>“as available”</strong>, without
        warranties of any kind, whether express or implied, including any implied
        warranties of merchantability, fitness for a particular purpose, or
        non-infringement.
      </p>

      <h2>8. Limitation of liability</h2>
      <p>
        To the fullest extent the law allows, we are not liable for indirect,
        incidental, special, consequential, or punitive damages, nor for any loss
        of data, profits, or goodwill arising from your use of Ceia.
      </p>
      <p>
        Nothing in these terms excludes or limits liability that cannot lawfully
        be excluded — including liability for death or personal injury caused by
        negligence, or for fraud.
      </p>
      <p>
        <strong>If you are a consumer in the EU or UK</strong>, you keep all the
        statutory rights you have under the consumer law of the country you live
        in, and nothing here affects them.
      </p>

      <h2>9. Ending it</h2>
      <p>
        You can stop using Ceia and delete your account at any time from
        Settings; that ends this agreement. We may end it if you materially
        break these terms, or if we discontinue the service.
      </p>

      <h2>10. Changes to these terms</h2>
      <p>
        We may update these terms. If a change is material, we will update the
        date at the top and tell you in the app before it takes effect.
        Continuing to use Ceia after that means you accept the new terms.
      </p>

      <h2>11. Governing law</h2>
      <p>
        These terms are governed by the laws of {GOVERNING_LAW}, without regard
        to conflict-of-law rules. If you are a consumer, you may also bring
        proceedings in the country where you live, and you keep the protection
        of that country&rsquo;s mandatory consumer law.
      </p>

      <h2>12. Contact</h2>
      <p>
        Questions about these terms:{" "}
        <a href={`mailto:${CONTROLLER.email}`}>{CONTROLLER.email}</a>.
      </p>
    </LegalPage>
  );
}
