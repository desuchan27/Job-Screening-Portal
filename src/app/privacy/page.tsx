import type { Metadata } from "next";
import Link from "next/link";
import { PRIVACY_NOTICE_VERSION } from "@/lib/privacy";

export const metadata: Metadata = {
  title: "Privacy Notice",
  description: "How applicant information is collected, used and protected.",
};

// [PLACEHOLDER] values must be replaced with the real controller details before this goes live.
const CONTROLLER = {
  name: "[PLACEHOLDER: organisation name]",
  contact: "[PLACEHOLDER: data protection officer email and address]",
};

const SECTIONS: { title: string; body: string[] }[] = [
  {
    title: "Who we are",
    body: [
      `${CONTROLLER.name} is the personal information controller for applications made through this site. You can reach our data protection officer at ${CONTROLLER.contact}.`,
    ],
  },
  {
    title: "What we collect",
    body: [
      "Your name, email address, phone number and photo; your answers to the application form; and the documents you upload, such as your resume and certificates.",
    ],
  },
  {
    title: "Why we use it",
    body: [
      "Only to assess your application for the position you applied for and to contact you about it. We verify your email address with a one-time code so that nobody else can apply or change an application in your name.",
    ],
  },
  {
    title: "AI-assisted screening",
    body: [
      "Your documents and answers are analysed by Google Gemini, a third-party processor, to score how well they match the job's qualifications. The scores help our recruiters; a person makes every hiring decision.",
    ],
  },
  {
    title: "How long we keep it",
    body: [
      "[PLACEHOLDER: retention period, e.g. one year after the hiring round closes], after which it is deleted.",
    ],
  },
  {
    title: "Who we share it with",
    body: [
      "Our recruitment staff, and the service providers that host the site, store files and send email on our behalf. We do not sell your information.",
    ],
  },
  {
    title: "Your rights under the Data Privacy Act of 2012 (RA 10173)",
    body: [
      "You may ask to access, correct or delete your information, object to its processing, or withdraw your application. Contact our data protection officer using the details above. You may also file a complaint with the National Privacy Commission.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <Link href="/" className="text-sm font-semibold text-black">
        Back to job postings
      </Link>
      <h1 className="mt-6 mb-2 text-2xl font-bold text-gray-900">Privacy Notice</h1>
      <p className="mb-8 text-sm text-slate-500">Version {PRIVACY_NOTICE_VERSION}</p>
      <div className="space-y-6">
        {SECTIONS.map((section) => (
          <section key={section.title}>
            <h2 className="mb-2 text-lg font-semibold text-gray-900">{section.title}</h2>
            {section.body.map((paragraph) => (
              <p key={paragraph} className="leading-relaxed text-slate-700">
                {paragraph}
              </p>
            ))}
          </section>
        ))}
      </div>
    </main>
  );
}
