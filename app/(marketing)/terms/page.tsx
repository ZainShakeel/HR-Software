import type { Metadata } from "next";
import { LegalPage, type LegalSection } from "@/components/marketing/Legal";

export const metadata: Metadata = {
  title: "Terms and Conditions",
  description: "The terms that apply when your company uses NexHR: accounts, subscriptions, acceptable use, your data and our responsibilities.",
};

const CONTACT = process.env.CONTACT_EMAIL || "sales@nexhr.app";

const SECTIONS: LegalSection[] = [
  { title: "Agreement", body: [
    "These Terms and Conditions (the \"Terms\") are an agreement between NexHR (\"NexHR\", \"we\", \"us\") and the company or organisation that creates a workspace (\"Customer\", \"you\"). By creating a workspace, starting a free trial or using the service you accept these Terms on behalf of your organisation and confirm that you are authorised to do so.",
    "If you do not agree with these Terms, do not use the service.",
  ] },
  { title: "The service", body: [
    "NexHR is online software for human resources, attendance, leave, payroll, recruitment, performance and related workplace administration. Each Customer receives its own workspace, reachable at its own address, in which it adds its employees and other users.",
    "We may improve, add or change features over time. We will not remove a core feature that you are paying for without giving reasonable notice.",
  ] },
  { title: "Accounts and users", body: [
    "You are responsible for everyone who uses your workspace, for the roles and permissions you give them, and for keeping sign-in details confidential. Tell us promptly if you believe an account has been used without permission.",
    "The information you give us about your company and your account owner must be accurate and kept up to date.",
  ] },
  { title: "Free trial", body: [
    "New workspaces start with a free trial for the period shown at sign-up. No payment details are needed for the trial. When the trial ends you can choose a paid plan; if you do not, we may limit or suspend access to the workspace and, after a reasonable period, delete it.",
  ] },
  { title: "Plans, fees and payment", body: [
    "Paid plans, their prices and their employee limits are shown on our pricing page and in your workspace. Fees are billed in advance for the monthly or yearly period you choose and are stated in US dollars unless we agree otherwise in writing. Amounts shown in other currencies on our website are indicative conversions.",
    "Fees do not include taxes, duties or bank charges, which are your responsibility where they apply. Except where the law requires otherwise, fees already paid are not refundable.",
    "If a payment is overdue we may suspend the workspace after giving notice. We may change prices for a future billing period by giving at least 30 days' notice.",
  ] },
  { title: "Your data", body: [
    "You keep all rights in the data that you and your users put into the workspace, including employee records, attendance, payroll and documents (\"Customer Data\"). You give us permission to host and process Customer Data only as needed to provide, secure and support the service.",
    "You are responsible for having a lawful basis to collect and process your employees' and candidates' personal data and for giving them any notices that the law requires. Our Privacy Policy explains how we handle personal data.",
    "You can export your data from the workspace at any time while your account is active.",
  ] },
  { title: "Payroll, tax and legal compliance", body: [
    "NexHR calculates attendance, leave, salaries, deductions and taxes from the rules, rates and figures that you configure. You are responsible for checking that those settings are correct and current for your country, and for reviewing and approving every payroll before you pay it.",
    "The service, including any calculator or estimate on our website, does not provide legal, tax or accounting advice. You remain responsible for your obligations as an employer, including tax filings and statutory payments.",
  ] },
  { title: "Acceptable use", body: [
    "You and your users must not:",
    [
      "use the service in a way that breaks the law or infringes anyone's rights;",
      "try to access another customer's workspace or data, or test the security of the service without our written permission;",
      "upload malicious code, or interfere with the operation of the service;",
      "resell, sublicense or copy the service, or use it to build a competing product;",
      "use the service to send unsolicited messages.",
    ],
    "We may suspend an account that seriously or repeatedly breaks these rules.",
  ] },
  { title: "Availability and support", body: [
    "We work to keep the service available and secure, and we back up Customer Data regularly. The service may occasionally be unavailable for maintenance or for reasons outside our control. Support is provided by e-mail during business days.",
  ] },
  { title: "Our intellectual property", body: [
    "The service, its software, design, documentation and the NexHR name and logo belong to us or our licensors. These Terms give you a right to use the service during your subscription; they do not transfer ownership of any part of it.",
    "If you send us suggestions, we may use them to improve the service without any obligation to you.",
  ] },
  { title: "Confidentiality", body: [
    "Each party will keep the other's non-public business information confidential and use it only for the purposes of these Terms. Customer Data is your confidential information.",
  ] },
  { title: "Warranties and liability", body: [
    "We will provide the service with reasonable skill and care. Apart from that, the service is provided \"as is\" and, to the extent the law allows, we exclude all other warranties.",
    "To the extent the law allows, neither party is liable for indirect or consequential loss, or for loss of profit, revenue or goodwill, and our total liability under these Terms in any twelve-month period is limited to the fees you paid us for the service in that period. Nothing in these Terms limits liability that cannot be limited by law.",
  ] },
  { title: "Term, suspension and termination", body: [
    "These Terms apply from the moment you create a workspace until it is closed. You may stop using the service and ask us to close your workspace at any time. We may suspend or close a workspace if fees remain unpaid, if these Terms are seriously breached, or if we are required to by law.",
    "When a workspace is closed, your right to use the service ends. You may export your data before closure; after closure we delete Customer Data within a reasonable period, except where we must keep it by law.",
  ] },
  { title: "Changes to these Terms", body: [
    "We may update these Terms from time to time. If a change is significant we will tell account owners by e-mail or inside the service before it takes effect. Continuing to use the service after that date means you accept the updated Terms.",
  ] },
  { title: "General", body: [
    "These Terms are the whole agreement between us about the service. If part of them cannot be enforced, the rest still applies. Neither party may transfer these Terms without the other's consent, except to a successor of its business. The governing law and the courts that hear any dispute are those of the country in which NexHR is established, unless mandatory local law says otherwise.",
  ] },
  { title: "Contact", body: [
    `Questions about these Terms can be sent to ${CONTACT}.`,
  ] },
];

export default function TermsPage() {
  return <LegalPage eyebrow="Legal" title="Terms and Conditions" intro="The rules for using NexHR, in plain language." updated="December 2026" sections={SECTIONS} />;
}
