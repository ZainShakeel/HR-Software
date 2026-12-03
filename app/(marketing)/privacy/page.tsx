import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/marketing/Legal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "What personal data NexHR collects, why, how it is protected, how long it is kept and the choices and rights people have.",
};

const CONTACT = process.env.CONTACT_EMAIL || "sales@nexhr.app";

const SECTIONS: LegalSection[] = [
  { title: "Who we are and what this covers", body: [
    "This Privacy Policy explains how NexHR (\"NexHR\", \"we\", \"us\") handles personal data on our website and in the NexHR service.",
    "It is important to understand the two roles we play. For people who visit our website, contact us or create a workspace, we decide how their data is used (we are the \"controller\"). For the employee and candidate data that a company keeps in its NexHR workspace, that company decides how it is used and we handle it on the company's instructions (we are its \"processor\"). If you are an employee or a job applicant, your employer or the hiring company is your first point of contact about your data.",
  ] },
  { title: "Data we collect", body: [
    "When you visit our website or sign up:",
    [
      "Account and contact details: name, work e-mail, phone, company name, country, city, company size and the workspace address you choose.",
      "Messages you send us through the contact form or by e-mail.",
      "Technical data: IP address, browser and device type, pages visited and the time of each request, kept in server logs.",
    ],
    "When a company uses its workspace, the workspace may contain, as entered by that company and its users:",
    [
      "Employee records: identity and contact details, date of birth, national ID and tax numbers, job, department, manager, employment dates and documents.",
      "Time and attendance: check-in and check-out times, shift, leave requests and, when the company enables it, the device location at the moment of check-in or check-out.",
      "Pay data: salary, allowances, deductions, tax, loans, expense claims, bank account details and payslips.",
      "Recruitment data: applicants' contact details, CV, interview notes and outcomes.",
      "Performance data: goals, reviews and ratings.",
    ],
  ] },
  { title: "How we use data", body: [
    [
      "To create and run workspaces and provide the features of the service.",
      "To sign users in, keep accounts secure and prevent misuse.",
      "To send service messages such as welcome e-mails, password resets, reminders and notices about a trial or subscription.",
      "To answer enquiries and provide support.",
      "To bill customers and keep business records.",
      "To maintain, fix and improve the service.",
      "To meet legal obligations.",
    ],
    "We do not sell personal data, and we do not use the contents of a customer's workspace for advertising.",
  ] },
  { title: "Location data", body: [
    "If a company turns on location-based attendance, the service asks the employee's browser or device for its location only at the moment of checking in or out, to confirm that it is within the company's office boundary. The service does not track location in the background. An employee can refuse the browser's location request, in which case the company's attendance rules decide whether the check-in is accepted.",
  ] },
  { title: "Cookies", body: [
    "We use a small number of cookies that are necessary for the service to work: one that keeps you signed in, and ones that remember choices such as your preferred display currency. We do not use advertising cookies.",
  ] },
  { title: "Sharing data", body: [
    "We share personal data only where it is needed:",
    [
      "With service providers that host our application and database, send e-mail on our behalf or help us provide support. They may use the data only to provide their service to us.",
      "Within a customer's workspace, according to the roles that customer assigns (for example an HR administrator can see employee records; an employee sees their own).",
      "With authorities when the law requires it, or to protect our rights or the safety of others.",
      "With a successor if our business is reorganised or sold, under the same protections.",
    ],
  ] },
  { title: "International transfers", body: [
    "Our service providers may store or process data in countries other than the one you are in. Where the law requires it, we use appropriate safeguards for such transfers.",
  ] },
  { title: "How long we keep data", body: [
    "We keep workspace data for as long as the customer's account is active. When a workspace is closed we delete its data within a reasonable period, unless we are required to keep some records by law. Customers control how long they keep individual employee and applicant records inside their workspace. Enquiries and billing records are kept for as long as needed for the purposes described above.",
  ] },
  { title: "Security", body: [
    "We protect data with measures that include encrypted connections, hashed passwords, role-based access, separation of each customer's data, audit logs of administrative actions and regular backups. No system can be guaranteed completely secure; if we become aware of a breach affecting your data we will notify the affected customer as the law requires.",
  ] },
  { title: "Your rights", body: [
    "Depending on where you live, you may have the right to ask for a copy of your personal data, to have it corrected or deleted, to object to or restrict certain uses, and to receive it in a portable format.",
    "If your data is in a company's NexHR workspace, please make your request to that company; we will help them respond. For data we control ourselves, contact us using the details below. You may also have the right to complain to your local data-protection authority.",
  ] },
  { title: "Children", body: [
    "The service is intended for businesses and their workforce. It is not directed at children, and we do not knowingly collect their data outside of what an employer lawfully records.",
  ] },
  { title: "Changes to this policy", body: [
    "We may update this policy from time to time. The date at the top of the page shows when it was last changed, and we will tell account owners about significant changes.",
  ] },
  { title: "Contact", body: [
    `Questions or requests about privacy can be sent to ${CONTACT}.`,
  ] },
];

export default function PrivacyPage() {
  return <LegalPage eyebrow="Legal" title="Privacy Policy" intro="What we collect, why we collect it and the choices you have." updated="December 2026" sections={SECTIONS} />;
}
