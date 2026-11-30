import { Link } from "react-router-dom";

import { ContactLink, LegalLayout, type LegalSection } from "../sections/LegalLayout";

export const PRIVACY_UPDATED = "30 November 2026";

const sections: LegalSection[] = [
  {
    id: "who-we-are",
    heading: "Who we are",
    body: (
      <p>
        Bridgelyn is operated from Kerala, India, and is responsible for the personal data
        described here. For any privacy question or request, write to <ContactLink />.
      </p>
    ),
  },
  {
    id: "what-we-collect",
    heading: "What we collect",
    body: (
      <ul>
        <li>
          <strong>Account details:</strong> your name, e-mail address, the role you sign up
          for (student, mentor or recruiter) and your password, which we store only as a
          secure hash.
        </li>
        <li>
          <strong>Google or LinkedIn sign-in:</strong> if you choose it, the provider shares
          your name, e-mail address, whether that address is verified, your profile picture
          and an account ID. We never see your Google or LinkedIn password.
        </li>
        <li>
          <strong>Your profile:</strong> institution, education level, graduation year,
          target roles and domains, skills, interests, projects, posts and other content you
          add.
        </li>
        <li>
          <strong>Verification:</strong> the details, links and documents you submit to
          verify your identity, skills, projects or professional background.
        </li>
        <li>
          <strong>Résumés:</strong> when you upload a résumé for scoring, we read the file to
          analyse it and keep the results (file name, scores and suggestions). We do not keep
          the file itself.
        </li>
        <li>
          <strong>Activity:</strong> assessment answers and results, XP and badges, mentorship
          bookings and reviews, job applications, support requests and notifications.
        </li>
        <li>
          <strong>Conversations with Jo</strong>, our AI assistant, and Jo&apos;s replies.
        </li>
        <li>
          <strong>Technical data:</strong> IP address, browser and device details and server
          logs, which we need to run and secure the service. We use cookies and browser
          storage only to keep you signed in and protect your account. We do not use
          advertising cookies or third-party trackers.
        </li>
      </ul>
    ),
  },
  {
    id: "how-we-use",
    heading: "How we use it",
    body: (
      <>
        <ul>
          <li>to create your account and sign you in;</li>
          <li>
            to provide Bridgelyn&apos;s features: AI guidance, résumé scoring, assessments,
            mentorship, verification, job applications and discovery by recruiters;
          </li>
          <li>to send messages about your account, such as verification and sign-in e-mails;</li>
          <li>to keep Bridgelyn safe, prevent fraud and abuse, and fix problems;</li>
          <li>to improve Bridgelyn, using aggregated or de-identified information.</li>
        </ul>
        <p>
          We process your data with your consent, which you give when you create an account
          and can withdraw at any time (see section 8). We do not sell your personal data and
          we do not use it for advertising.
        </p>
      </>
    ),
  },
  {
    id: "who-sees",
    heading: "Who can see your information",
    body: (
      <ul>
        <li>
          Your Bridgelyn profile, including your name, institution, skills, verified
          credentials and showcase projects, is visible to signed-in recruiters and mentors so
          they can discover and support you. You can see who viewed your profile.
        </li>
        <li>When you apply for a job, the recruiter who posted it sees your application.</li>
        <li>Posts and community content are visible to other members.</li>
      </ul>
    ),
  },
  {
    id: "providers",
    heading: "Service providers",
    body: (
      <>
        <p>
          We share personal data only with providers that help us run Bridgelyn, and only as
          much as each one needs:
        </p>
        <ul>
          <li>Amazon Web Services, for hosting, file storage and backups;</li>
          <li>Google and LinkedIn, if you choose to sign in with them;</li>
          <li>
            AI model providers (such as Google Gemini), which receive the text you send to Jo
            or to our AI tools in order to generate a reply;
          </li>
          <li>an e-mail delivery provider, to send account e-mails;</li>
          <li>a video provider (Daily.co), for live mentorship sessions;</li>
          <li>an error-monitoring service, which receives technical details when something breaks.</li>
        </ul>
        <p>
          We may also disclose information when the law requires it, or to protect our users
          and Bridgelyn.
        </p>
      </>
    ),
  },
  {
    id: "google",
    heading: "Google user data",
    body: (
      <p>
        If you sign in with Google, we receive only your basic profile: your name, e-mail
        address, profile picture and Google account ID. We use it only to create your
        Bridgelyn account, sign you in and show your name and picture in the app. We do not
        ask for access to your Gmail, Drive, contacts or any other Google data. We do not sell
        Google user data, use it for advertising or share it with anyone except the service
        providers needed to run Bridgelyn. Our use of information received from Google
        complies with the Google API Services User Data Policy, including its Limited Use
        requirements.
      </p>
    ),
  },
  {
    id: "storage",
    heading: "Storage, security and retention",
    body: (
      <>
        <p>
          Our servers and files are hosted by Amazon Web Services in Sydney, Australia, so
          your data is stored outside India, as Indian law permits. Data is encrypted in
          transit (HTTPS) and at rest, access is restricted, and passwords are stored only as
          hashes.
        </p>
        <p>
          We keep your data while your account is active. When you ask us to delete your
          account, we delete your personal data within 30 days, except anything the law
          requires us to keep. Copies in our encrypted backups are erased as those backups
          expire, within a further 30 days.
        </p>
      </>
    ),
  },
  {
    id: "your-rights",
    heading: "Your rights",
    body: (
      <>
        <p>
          You can view and update most of your information in your account. You can also ask
          us to:
        </p>
        <ul>
          <li>give you a summary of the personal data we hold about you;</li>
          <li>correct or complete it;</li>
          <li>delete your account and personal data;</li>
          <li>stop processing it, by withdrawing your consent (this closes your account);</li>
          <li>let someone you nominate exercise these rights for you.</li>
        </ul>
        <p>
          Write to <ContactLink /> from the e-mail address on your account. We reply within 30
          days. If you are not satisfied with our response, you can complain to the Data
          Protection Board of India.
        </p>
      </>
    ),
  },
  {
    id: "children",
    heading: "Age",
    body: (
      <p>
        Bridgelyn is for college students and professionals aged 18 or over. We do not
        knowingly collect personal data from anyone under 18. If you believe a child has given
        us personal data, contact us and we will delete it.
      </p>
    ),
  },
  {
    id: "changes",
    heading: "Changes to this policy",
    body: (
      <p>
        When we change this policy we update the date at the top of this page. If a change is
        significant, we will tell you by e-mail or in the app before it takes effect.
      </p>
    ),
  },
  {
    id: "contact",
    heading: "Contact and grievances",
    body: (
      <p>
        Questions, requests and complaints about your personal data: <ContactLink />. Using
        Bridgelyn is also subject to our <Link to="/terms">Terms of Service</Link>.
      </p>
    ),
  },
];

/** Privacy Policy, linked from the site footer and the Google sign-in consent screen. */
export function PrivacyPage() {
  return (
    <LegalLayout
      title="Privacy Policy"
      updated={PRIVACY_UPDATED}
      intro={
        <p>
          Bridgelyn helps students build verified profiles, get AI career guidance, learn from
          mentors and get discovered by recruiters. This policy explains what personal data we
          collect when you use bridgelyn.in, why we collect it, who we share it with and the
          choices you have. We handle personal data in line with India&apos;s Digital Personal
          Data Protection Act, 2023.
        </p>
      }
      sections={sections}
    />
  );
}
