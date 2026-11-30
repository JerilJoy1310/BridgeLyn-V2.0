import { Link } from "react-router-dom";

import { ContactLink, LegalLayout, type LegalSection } from "../sections/LegalLayout";

export const TERMS_UPDATED = "30 November 2026";

const sections: LegalSection[] = [
  {
    id: "using-bridgelyn",
    heading: "Who can use Bridgelyn",
    body: (
      <ul>
        <li>You must be 18 or over.</li>
        <li>Give accurate information, and keep one account per person.</li>
        <li>
          Mentors and recruiters must represent themselves and their organisation honestly.
        </li>
      </ul>
    ),
  },
  {
    id: "account",
    heading: "Your account",
    body: (
      <p>
        Keep your sign-in details safe. You are responsible for what happens in your account.
        If you think someone else has used it, tell us straight away at <ContactLink />.
      </p>
    ),
  },
  {
    id: "content",
    heading: "Your content",
    body: (
      <p>
        You own what you add to Bridgelyn: your profile, projects, posts and files. You give
        Bridgelyn a non-exclusive, worldwide, royalty-free licence to host, store, display and
        process that content to run and improve the service, including showing your profile to
        recruiters and mentors on Bridgelyn as described in our{" "}
        <Link to="/privacy">Privacy Policy</Link>. Only upload content you have the right to
        share.
      </p>
    ),
  },
  {
    id: "verification",
    heading: "Verification",
    body: (
      <p>
        We review the evidence you submit before marking a credential as verified. A verified
        badge reflects our review at that time; it is not a guarantee. Submitting false
        documents or claims can lead to the badge being removed and the account being closed.
      </p>
    ),
  },
  {
    id: "ai",
    heading: "AI features",
    body: (
      <p>
        Jo and our other AI tools generate suggestions automatically. They can be wrong or
        incomplete, so use your own judgement before acting on them. They are not legal,
        financial, medical or other professional advice.
      </p>
    ),
  },
  {
    id: "mentors-recruiters",
    heading: "Mentors, recruiters and jobs",
    body: (
      <p>
        Mentors and recruiters are independent users, not Bridgelyn staff. Bridgelyn is not a
        party to hiring decisions, offers or agreements between users, and does not guarantee
        any interview, placement or job.
      </p>
    ),
  },
  {
    id: "acceptable-use",
    heading: "Acceptable use",
    body: (
      <>
        <p>When you use Bridgelyn, do not:</p>
        <ul>
          <li>post false, misleading or unlawful content, or impersonate anyone;</li>
          <li>harass, threaten or discriminate against other users;</li>
          <li>copy, scrape or bulk-download profiles or other data;</li>
          <li>use another user&apos;s information outside Bridgelyn without their consent;</li>
          <li>send spam, or try to break into, probe or overload the service.</li>
        </ul>
      </>
    ),
  },
  {
    id: "suspension",
    heading: "Suspension and closing your account",
    body: (
      <p>
        We may suspend or close an account that breaks these terms or puts others at risk. You
        can stop using Bridgelyn at any time and ask us to delete your account by writing to{" "}
        <ContactLink />.
      </p>
    ),
  },
  {
    id: "availability",
    heading: "The service",
    body: (
      <p>
        Bridgelyn is provided as is and as available. We work to keep it running well, but we
        cannot promise it will always be available or free of errors, and features may change
        over time.
      </p>
    ),
  },
  {
    id: "liability",
    heading: "Liability",
    body: (
      <p>
        To the extent the law allows, Bridgelyn is not liable for indirect or consequential
        loss, or for decisions made by other users. Our total liability for any claim is
        limited to the amount you paid us in the 12 months before the claim, or INR 1,000,
        whichever is higher.
      </p>
    ),
  },
  {
    id: "law",
    heading: "Governing law",
    body: (
      <p>
        These terms are governed by the laws of India, and the courts of Kerala, India have
        jurisdiction over any dispute.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes to these terms",
    body: (
      <p>
        When we change these terms we update the date at the top of this page, and we tell you
        about significant changes by e-mail or in the app. If you keep using Bridgelyn after a
        change takes effect, the new terms apply.
      </p>
    ),
  },
  {
    id: "contact",
    heading: "Contact",
    body: (
      <p>
        Questions about these terms: <ContactLink />.
      </p>
    ),
  },
];

/** Terms of Service, linked from the site footer and the Google sign-in consent screen. */
export function TermsPage() {
  return (
    <LegalLayout
      title="Terms of Service"
      updated={TERMS_UPDATED}
      intro={
        <p>
          These terms apply when you use bridgelyn.in. By creating an account or using
          Bridgelyn, you agree to them and to our <Link to="/privacy">Privacy Policy</Link>.
        </p>
      }
      sections={sections}
    />
  );
}
