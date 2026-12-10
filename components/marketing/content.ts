/** Marketing copy shared by the landing and features pages. Everything here describes what the product actually does. */
import { Banknote, BarChart3, Briefcase, CalendarDays, Clock, FileText, GraduationCap, HandCoins, Inbox, Laptop, LifeBuoy, ListChecks, ShieldCheck, Smartphone, Target, Users, type LucideIcon } from "lucide-react";

export interface ModuleInfo { id: string; icon: LucideIcon; title: string; short: string; intro: string; bullets: string[] }

export const MODULES: ModuleInfo[] = [
  {
    id: "core-hr", icon: Users, title: "Core HR",
    short: "Employee records, documents, job history and a live org chart in one directory.",
    intro: "A single, searchable record for every person in the company, from joining date to the last working day.",
    bullets: [
      "Employee profiles with personal, job, bank and statutory details such as national ID and tax number",
      "Departments, designations, branches and reporting lines with an org chart",
      "Document storage per employee with expiry dates",
      "Job history for confirmations, promotions, transfers and salary revisions",
      "Emergency contacts, education and previous experience",
      "Role-based access for owners, HR admins, managers and employees",
    ],
  },
  {
    id: "attendance", icon: Clock, title: "Attendance",
    short: "Web, app and biometric check-in, branch geofencing, shift rosters, and late and overtime rules you set.",
    intro: "Attendance that follows your policy: who is on which shift, where they may check in, and what counts as late.",
    bullets: [
      "Check-in and check-out from any browser, on a phone or a desk",
      "Geofencing per branch with a radius you set; optional remote check-in",
      "Shifts with break time, late grace and early-leave grace, including night and flexible-hours shifts",
      "Weekly shift roster: a different shift or day off for any date, copied from week to week",
      "Fingerprint and face machines: upload the machine's log, or let a ZKTeco-style machine send punches itself",
      "Late, half-day and overtime calculated from your own thresholds",
      "Requests for missed punches, corrections and work from home with approval and monthly limits",
      "Holiday calendar per branch and configurable weekend days",
    ],
  },
  {
    id: "leave", icon: CalendarDays, title: "Leave",
    short: "Leave types with yearly or monthly accrual, carry-forward, half days and manager approvals.",
    intro: "Balances that keep themselves up to date, so nobody argues about how many days are left.",
    bullets: [
      "Annual, casual, sick, maternity, paternity and unpaid leave ready on day one",
      "Yearly quota or monthly accrual, pro-rated for new joiners",
      "Carry-forward limits and encashable leave types",
      "Half-day leave, notice periods and maximum consecutive days",
      "Approval by the reporting manager with HR as fallback",
      "Working days counted automatically, skipping weekends and holidays",
    ],
  },
  {
    id: "payroll", icon: Banknote, title: "Payroll",
    short: "Payroll in your company's currency, with salary structures, configurable tax and deductions, and payslips.",
    intro: "Monthly payroll in the currency your company chooses: attendance, leave, loans and tax come together in one run.",
    bullets: [
      "Salary structures with basic pay, allowances and deductions",
      "Income-tax slabs per fiscal year, configured per company",
      "Statutory deductions such as social security and pension or retirement funds",
      "Deductions for absences and lates, overtime with your multiplier",
      "One-off bonuses, arrears and fines for a given month, for one person or everyone",
      "Bulk salary increment by percent or amount, with a preview before it is applied",
      "Yearly salary and tax certificate for every employee",
      "Draft, approve and mark as paid; payslips on screen, in the app and by e-mail",
    ],
  },
  {
    id: "recruitment", icon: Briefcase, title: "Recruitment",
    short: "Job openings, a public careers page, candidate pipeline, interviews and offers.",
    intro: "From an open position to a signed offer without spreadsheets.",
    bullets: [
      "Job openings by department, branch and employment type",
      "A public careers page where candidates apply with a resume",
      "Pipeline stages: applied, screening, interview, offer, hired",
      "Interview scheduling with interviewer feedback and ratings",
      "Offer details with salary and joining date",
      "Convert a hired candidate into an employee record",
    ],
  },
  {
    id: "onboarding", icon: ListChecks, title: "Onboarding and offboarding",
    short: "Checklist templates that assign tasks to HR, the manager and the employee automatically.",
    intro: "Every joiner and leaver gets the same careful process, with tasks that have an owner and a due date.",
    bullets: [
      "Default onboarding checklist applied automatically on hire",
      "Tasks assigned to HR, the reporting manager or the new employee",
      "Resignations and terminations with notice dates and approval",
      "Offboarding checklist for handover, asset return and access removal",
      "Exit interview notes and final settlement breakdown",
    ],
  },
  {
    id: "performance", icon: Target, title: "Performance",
    short: "Goals with progress tracking and review cycles with self and manager ratings.",
    intro: "Lightweight goal setting and reviews that teams actually complete.",
    bullets: [
      "Individual goals with weight, due date and progress",
      "Review cycles for a period with a due date",
      "Self review followed by the manager review",
      "Competency ratings and a final rating per employee",
      "Achievements and improvement areas recorded for the next cycle",
    ],
  },
  {
    id: "loans-expenses", icon: HandCoins, title: "Loans and expenses",
    short: "Loans and advances repaid through payroll, and expense claims with receipts and approval.",
    intro: "Money owed to and by employees, settled through the same payroll run.",
    bullets: [
      "Loan and salary advance requests with approval",
      "Instalments deducted automatically in each payroll month",
      "Running balance and repayment history per loan",
      "Expense categories with optional per-claim limits",
      "Claims with receipt upload, approval and reimbursement through payroll",
    ],
  },
  {
    id: "assets", icon: Laptop, title: "Assets",
    short: "Register laptops, phones and other equipment and track who holds what.",
    intro: "Know where every company asset is, and get it back when someone leaves.",
    bullets: [
      "Asset register with tag, category, serial number and cost",
      "Assign to an employee and record the return",
      "Status for available, assigned, in repair and retired items",
      "Full assignment history per asset",
    ],
  },
  {
    id: "documents", icon: FileText, title: "Documents and letters",
    short: "Company policies with acknowledgement and HR letters generated from templates.",
    intro: "Policies people have actually read, and letters that take seconds instead of an afternoon.",
    bullets: [
      "Policy library with optional employee acknowledgement",
      "Letter templates with placeholders for employee and company details",
      "Experience, employment verification, confirmation and warning letters included",
      "Issued letters kept on the employee record, ready to print",
      "Company announcements for everyone or a single department",
    ],
  },
  {
    id: "helpdesk", icon: LifeBuoy, title: "Helpdesk",
    short: "Employees raise HR, payroll, IT or admin tickets and follow them to resolution.",
    intro: "One queue for employee questions instead of scattered chats and e-mails.",
    bullets: [
      "Tickets by category: HR, payroll, IT, admin and other",
      "Priority levels and assignment to a team member",
      "Comment thread between the employee and the assignee",
      "Open, in progress, resolved and closed statuses",
    ],
  },
  {
    id: "reports", icon: BarChart3, title: "Reports and automation",
    short: "Headcount, attendance, leave and payroll reports, plus scheduled jobs that do the routine work.",
    intro: "Answers for management and background jobs that keep the records correct every day.",
    bullets: [
      "Reports for managers and admins across headcount, attendance, leave and payroll",
      "Daily attendance closing and automatic check-out",
      "Leave accrual each month and balance rollover at year end",
      "Draft payroll generated on the day you choose",
      "In-app notifications and e-mail reminders for pending actions",
      "Audit log of changes made by admins",
    ],
  },
];

export const AUTOMATIONS = [
  { title: "Attendance closes itself", text: "At the end of each day NexHR checks out open sessions and marks absences, leave, holidays and weekends, so the month is ready for payroll." },
  { title: "Leave accrues and rolls over", text: "Monthly accruals are added on schedule, and at the start of a new leave year balances are created with carry-forward applied." },
  { title: "Draft payroll is prepared", text: "On the day of the month you choose, a draft payroll run is generated from attendance, leave, loans and adjustments for you to review." },
  { title: "Reminders reach the right person", text: "Requests waiting for approval and upcoming trial or renewal dates trigger in-app notifications and e-mails, so nothing sits unnoticed." },
];

export const FAQS = [
  { q: "Is there a free trial?", a: "Yes. Every new workspace starts with a 14-day free trial with all modules available. No card is required to sign up." },
  { q: "Which countries and currencies are supported?", a: "NexHR works for companies in any country. Each company picks its own currency, timezone, weekend days and policies, and payroll runs in that currency. Plans are billed in USD; other currencies on this site are indicative conversions." },
  { q: "How are taxes handled?", a: "Each company enters its own income-tax slabs and statutory deductions, such as social security and pension or retirement funds, and payroll applies them automatically every month." },
  { q: "Can employees mark attendance from their phone?", a: "Yes. NexHR runs in the browser on phones, tablets and computers. You can require check-in inside a branch geofence, or allow remote check-in for people who work from home or in the field." },
  { q: "How do we pay after the trial?", a: "Choose a plan from Settings, Plan and billing inside your workspace. Our team confirms the payment and activates the plan, monthly or yearly." },
  { q: "Is our data separate from other companies?", a: "Yes. Each company has its own workspace, and every record is scoped to that workspace. Employees see their own data, managers see their reporting line and admins see the company." },
  { q: "Can we change policies such as weekends, late rules and leave quotas?", a: "Yes. Weekend days, grace minutes, half-day thresholds, overtime, leave types, pay day and payroll deductions are all settings you control." },
];

/** Capabilities that run across the modules. Shown on the features page under the module list. */
export const EXTRAS: { id: string; icon: LucideIcon; title: string; intro: string; bullets: string[]; cta: { label: string; href: string } }[] = [
  {
    id: "requests", icon: Inbox, title: "Requests your company defines", cta: { label: "Start free trial", href: "/register" },
    intro: "Every company has its own small requests. Create them yourself and decide who says yes.",
    bullets: [
      "Create your own request types: ID card, salary certificate, equipment, travel and anything else",
      "Choose who approves each type: the manager or HR",
      "Ask for dates, an amount or one extra question on the form",
      "Monthly limits per request type and for work-from-home days",
      "A different limit for one employee, set when you add them or later",
    ],
  },
  {
    id: "growth", icon: GraduationCap, title: "Training, recognition and surveys", cta: { label: "Start free trial", href: "/register" },
    intro: "Keep people learning, appreciated and heard.",
    bullets: [
      "Training and certification records with the certificate attached",
      "Reminders 30 and 7 days before a certificate expires, and on the day",
      "Peer recognition tied to your company values, with a monthly top list",
      "Anonymous pulse surveys with an eNPS score, shown once enough people answered",
      "Cover for a manager on leave: approvals go to the person they choose",
      "Your own fields on every employee record, such as blood group or T-shirt size",
      "Webhooks that tell your own systems when someone joins, leaves or has leave decided",
      "A private calendar link for holidays and approved leave in Google or Outlook calendar",
    ],
  },
  {
    id: "mobile", icon: Smartphone, title: "Mobile app", cta: { label: "Get the app", href: "/get-app" },
    intro: "The everyday tasks in your pocket, for employees and for the managers who approve.",
    bullets: [
      "Check in and out with the office location check",
      "Apply for leave, send requests and see the answer",
      "Payslips with the full breakdown",
      "Push notifications for approvals, payslips and roster changes",
      "Installs from the browser on Android and iPhone; an Android app is provided by our team",
    ],
  },
  {
    id: "security", icon: ShieldCheck, title: "Security and integrations", cta: { label: "Talk to our team", href: "/contact" },
    intro: "Each company's data stays its own, and your other systems can connect when you need them to.",
    bullets: [
      "Two-step verification with an authenticator app and recovery codes",
      "Each company has its own workspace address and separate data",
      "Role-based access for owners, HR admins, managers and employees",
      "API keys with permissions to read records and send attendance punches",
      "Audit log of the changes admins make",
    ],
  },
];

/** Real screenshots (public/screens), taken from a demo company with sample data. */
export const DASHBOARD_SCREENS = [
  { key: "hr", label: "HR dashboard", src: "/screens/dashboard.webp", alt: "NexHR dashboard for an HR admin: headcount, people present today, pending approvals, open positions, last payroll, check-in card and leave balances", caption: "What HR sees first: headcount, who is in today, what is waiting for a decision and the last payroll." },
  { key: "owner", label: "Owner dashboard", src: "/screens/dash-owner.webp", alt: "NexHR dashboard for a company owner with company-wide numbers and items that need action", caption: "The owner's view of the whole company, with everything that needs action in one list." },
  { key: "manager", label: "Manager dashboard", src: "/screens/dash-manager.webp", alt: "NexHR dashboard for a manager: the team today and requests awaiting approval", caption: "A manager sees their own team: who is in, who is on leave and which requests are waiting for them." },
  { key: "employee", label: "Employee dashboard", src: "/screens/dash-employee.webp", alt: "NexHR dashboard for an employee: check-in card, leave balances, own requests and tasks", caption: "An employee's home: check in, leave balance, their own requests and tasks." },
];
export const FEATURE_SCREENS = [
  { key: "roster", label: "Shift roster", src: "/screens/roster.webp", alt: "Weekly shift roster in NexHR with a shift or day off chosen for each employee and date", caption: "The weekly roster: choose a shift or a day off for any date, then copy the week forward." },
  { key: "requests", label: "Requests", src: "/screens/requests.webp", alt: "Requests page in NexHR with a salary certificate, equipment and official travel request waiting for approval", caption: "Requests your company defines, with who decides and where each one stands." },
  { key: "payroll", label: "Payroll run", src: "/screens/payroll.webp", alt: "A payroll run in NexHR listing every employee with earnings, deductions and net pay", caption: "One payroll run: every payslip with earnings, deductions and net pay before you approve." },
  { key: "payslip", label: "Payslip", src: "/screens/payslip.webp", alt: "An employee payslip in NexHR with earnings, deductions, attendance summary and net pay", caption: "The payslip each employee opens, prints or receives by e-mail." },
  { key: "attendance", label: "Attendance sheet", src: "/screens/attendance.webp", alt: "Monthly attendance sheet in NexHR with one coloured cell per employee and day", caption: "The month at a glance: present, late, half day, absent, leave and holidays." },
  { key: "dashboard", label: "Dashboard", src: "/screens/dashboard.webp", alt: "NexHR dashboard for an HR admin", caption: "The HR dashboard, with the day's numbers and what needs a decision." },
];
export const PHONE_SCREENS = [
  { src: "/screens/phone-home.webp", alt: "NexHR on a phone: the employee's home with the check-in card", label: "Home and check-in" },
  { src: "/screens/phone-attendance.webp", alt: "NexHR on a phone: the employee's attendance for the month", label: "My attendance" },
  { src: "/screens/phone-leave.webp", alt: "NexHR on a phone: leave balances and requests", label: "Leave" },
];

/** Home page: the dashboard each role opens. */
export const ROLE_SCREENS = [
  { key: "owner", role: "Company owner", title: "The whole company on one page", text: "Headcount, attendance, payroll cost and everything that still needs a decision, across every branch and department.", points: ["Company-wide numbers", "Payroll cost", "Items needing action"], callouts: [["Headcount and payroll", "The company's numbers, updated as work happens"], ["Nothing slips", "Every pending decision in one list"], ["Every branch", "One page for the whole organisation"]], src: "/screens/dash-owner.webp", alt: "NexHR dashboard for a company owner with company-wide numbers and items that need action" },
  { key: "hr", role: "HR admin", title: "The day's work, already sorted", text: "Who is in, who is on leave, which requests are waiting and where this month's payroll stands, the moment HR signs in.", points: ["Pending approvals", "Open positions", "Last payroll"], callouts: [["Approvals in one place", "Leave, attendance, expenses and requests"], ["Payroll status", "Draft, approved or paid, at a glance"], ["Hiring and probation", "Open positions and who is on probation"]], src: "/screens/dashboard.webp", alt: "NexHR dashboard for an HR admin: headcount, people present today, pending approvals, open positions and last payroll" },
  { key: "manager", role: "Manager", title: "Their own team, nothing else", text: "A manager sees only their reporting line: who is in today, who is late or on leave, and the requests waiting for them.", points: ["Team today", "Leave and attendance requests", "Reviews to give"], callouts: [["Team today", "Who is in, late or on leave"], ["One-tap approvals", "Requests from their own people only"], ["Private by design", "No access to other teams or salaries"]], src: "/screens/dash-manager.webp", alt: "NexHR dashboard for a manager: the team today and requests awaiting approval" },
  { key: "employee", role: "Employee", title: "Self-service from the first screen", text: "Check in, see the leave balance, follow requests and open payslips without asking HR.", points: ["Check in and out", "Leave balance", "Own requests and payslips"], callouts: [["Check in from anywhere allowed", "Web, phone app or the office machine"], ["Leave balance", "Always up to date, no need to ask"], ["Payslips and requests", "Open them any time"]], src: "/screens/dash-employee.webp", alt: "NexHR dashboard for an employee: check-in card, leave balances, own requests and tasks" },
];
