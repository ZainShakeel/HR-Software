/** Industry and team-need copy shared by the Solutions menu and the /solutions page. Every bullet names a real NexHR feature. */
import { Building, Cpu, Factory, GraduationCap, Laptop2, MapPinned, Stethoscope, Store, Truck, UtensilsCrossed, Briefcase, Clock, type LucideIcon } from "lucide-react";

export interface Solution { id: string; icon: LucideIcon; name: string; line: string; challenge: string; bullets: string[] }

export const INDUSTRIES: Solution[] = [
  {
    id: "technology", icon: Cpu, name: "Technology", line: "Remote and hybrid teams, hiring and reviews",
    challenge: "Software and product teams hire often, work from different places and expect reviews that are worth the time they take.",
    bullets: [
      "Check-in from any browser, with remote check-in allowed where you choose",
      "Job openings, a public careers page and a candidate pipeline from applied to hired",
      "Individual goals with weight and progress, and review cycles with self and manager reviews",
      "Onboarding checklists that assign tasks to HR, the manager and the new joiner",
      "Asset register for laptops and phones, with assignment and return history",
    ],
  },
  {
    id: "retail", icon: Store, name: "Retail", line: "Many branches, shifts and part-day absences",
    challenge: "Shops run on shifts across several branches, and payroll depends on who actually turned up, when and where.",
    bullets: [
      "Geofenced check-in per branch, with a radius you set",
      "Shifts with grace minutes, including evening and night shifts",
      "Late, half-day and absence rules from your own thresholds, applied in payroll",
      "Overtime that is approved before it is paid",
      "Holiday calendar per branch and configurable weekend days",
    ],
  },
  {
    id: "hospitality", icon: UtensilsCrossed, name: "Restaurants and hospitality", line: "Late shifts, overtime and fast onboarding",
    challenge: "Kitchens and front-of-house teams work late, change often and need new people productive within days.",
    bullets: [
      "Shifts with break time and grace minutes, including night shifts",
      "Branch-wise geofenced check-in from a phone",
      "Approved overtime paid through payroll with your multiplier",
      "A default onboarding checklist applied automatically on hire",
      "Salary advances repaid by instalment in each payroll month",
    ],
  },
  {
    id: "healthcare", icon: Stethoscope, name: "Healthcare", line: "Shifts, documents with expiry and policies",
    challenge: "Clinics and hospitals staff around the clock and have to keep licences, certificates and policies in order.",
    bullets: [
      "Day and night shifts with attendance closed automatically each day",
      "Document storage per employee with expiry dates",
      "A policy library with employee acknowledgement",
      "Leave types with accrual, carry-forward and manager approval",
      "Role-based access, with changes by admins written to an audit log",
    ],
  },
  {
    id: "manufacturing", icon: Factory, name: "Manufacturing", line: "Shift attendance, overtime and advances",
    challenge: "Plants pay by attendance: shifts, overtime and deductions have to reach payroll without retyping.",
    bullets: [
      "Shift attendance with late, half-day and overtime thresholds",
      "Deductions for absences and lates, and overtime with your multiplier",
      "Loans and advances with instalments deducted in payroll",
      "Asset register with tag, category, serial number and cost",
      "Headcount, attendance and payroll reports for managers",
    ],
  },
  {
    id: "education", icon: GraduationCap, name: "Education", line: "Leave, holidays and staff letters",
    challenge: "Schools and institutes plan around terms and holidays and issue a steady stream of staff letters.",
    bullets: [
      "Holiday calendar per branch or campus",
      "Annual, casual, sick and unpaid leave, with working days counted automatically",
      "Letter templates for employment verification, experience and confirmation",
      "Departments, designations and reporting lines with an org chart",
      "Announcements for everyone or a single department",
    ],
  },
  {
    id: "professional-services", icon: Briefcase, name: "Professional services", line: "Expenses, reviews and several offices",
    challenge: "Firms bill for their people's time, reimburse a lot of expenses and often work from more than one office.",
    bullets: [
      "Expense claims with receipt upload, approval and reimbursement through payroll",
      "Goals and review cycles with competency and final ratings",
      "Branches with their own holiday calendar and check-in location",
      "Requests for work from home and attendance corrections, with approval",
      "A helpdesk queue for HR, payroll, IT and admin questions",
    ],
  },
  {
    id: "logistics", icon: Truck, name: "Logistics", line: "Field teams, shifts and equipment",
    challenge: "Warehouse and field teams work shifts across sites and carry company equipment with them.",
    bullets: [
      "Geofenced check-in per site, or remote check-in for people in the field",
      "Night shifts and overtime calculated from your thresholds",
      "Asset assignment and return, with full history per item",
      "Loans and salary advances recovered through payroll",
      "Daily attendance closing and automatic check-out",
    ],
  },
];

export const NEEDS: Solution[] = [
  {
    id: "shift-teams", icon: Clock, name: "Shift-based teams", line: "Rotations, lates and overtime",
    challenge: "When people work in shifts, the rules about grace, lates and overtime decide the payslip.",
    bullets: ["Shifts with break time and grace minutes, including night shifts", "Late, half-day and overtime calculated from your own thresholds", "Requests for missed punches and corrections with approval"],
  },
  {
    id: "remote-teams", icon: Laptop2, name: "Remote and hybrid teams", line: "Check-in from anywhere",
    challenge: "Some people are in the office and some are not, and both need a fair attendance record.",
    bullets: ["Check-in and check-out from any browser, on a phone or a desk", "Optional remote check-in alongside branch geofencing", "Work-from-home requests approved by the reporting manager"],
  },
  {
    id: "multi-branch", icon: MapPinned, name: "Multi-branch organisations", line: "One payroll across locations",
    challenge: "Several locations usually mean several calendars and check-in points, but one payroll.",
    bullets: ["Branches with their own geofence and holiday calendar", "Reporting lines so managers approve for their own team", "One payroll run and one set of reports across the company"],
  },
];

export const SOLUTIONS_ICON = Building;
/** WhatsApp conversation for booking a demo. */
export const DEMO_URL = `https://wa.me/923390765431?text=${encodeURIComponent("Hi NexHR, I would like to book a demo.")}`;
