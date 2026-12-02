/**
 * Simple personal income-tax ESTIMATES per currency, for the public website calculator only.
 * Client-safe (no database). These are simplified national rules for a single salaried person and are
 * NOT used by the payroll engine — each company enters its own slabs in Settings → Payroll & tax.
 *
 * Review the figures whenever a country changes its budget. `basis` says which tax year each one reflects.
 */
export interface TaxEstimate {
  currency: string;
  country: string;
  /** Tax year / regime the numbers come from */
  basis: string;
  /** What is left out, shown under the result */
  excludes: string;
  /** Annual income tax for an annual gross salary */
  annualTax: (annualGross: number) => number;
}

/** Progressive tax: bands are [upper limit of the band, rate %]; the last band uses Infinity. */
function progressive(income: number, bands: [number, number][]): number {
  let tax = 0, lower = 0;
  for (const [upper, rate] of bands) {
    if (income <= lower) break;
    tax += ((Math.min(income, upper) - lower) * rate) / 100;
    lower = upper;
  }
  return tax;
}
const r2 = (n: number) => Math.max(0, Math.round(n * 100) / 100);

const ESTIMATES: TaxEstimate[] = [
  {
    currency: "USD", country: "United States", basis: "2025 federal brackets, single filer, standard deduction",
    excludes: "State and local taxes, Social Security and Medicare are not included.",
    annualTax: (g) => r2(progressive(Math.max(0, g - 15_750), [[11_925, 10], [48_475, 12], [103_350, 22], [197_300, 24], [250_525, 32], [626_350, 35], [Infinity, 37]])),
  },
  {
    currency: "GBP", country: "United Kingdom", basis: "2025/26 income tax, England, Wales and Northern Ireland",
    excludes: "National Insurance, pension and student-loan deductions are not included.",
    annualTax: (g) => {
      const allowance = Math.max(0, 12_570 - Math.max(0, (g - 100_000) / 2));
      return r2(progressive(Math.max(0, g - allowance), [[37_700, 20], [125_140, 40], [Infinity, 45]]));
    },
  },
  {
    currency: "EUR", country: "Germany", basis: "2025 income-tax tariff, single person (tax class I)",
    excludes: "Shown for Germany; other euro countries differ. Social insurance, solidarity surcharge and church tax are not included.",
    annualTax: (g) => {
      const x = Math.floor(Math.max(0, g - 1_230)); // employee lump-sum allowance
      if (x <= 12_096) return 0;
      if (x <= 17_443) { const y = (x - 12_096) / 10_000; return r2((932.3 * y + 1_400) * y); }
      if (x <= 68_480) { const z = (x - 17_443) / 10_000; return r2((176.64 * z + 2_397) * z + 1_015.13); }
      if (x <= 277_825) return r2(0.42 * x - 10_911.92);
      return r2(0.45 * x - 19_246.67);
    },
  },
  {
    currency: "AED", country: "United Arab Emirates", basis: "No personal income tax on salaries",
    excludes: "Pension contributions for UAE and GCC nationals are not included.",
    annualTax: () => 0,
  },
  {
    currency: "SAR", country: "Saudi Arabia", basis: "No personal income tax on salaries",
    excludes: "GOSI social-insurance contributions are not included.",
    annualTax: () => 0,
  },
  {
    currency: "PKR", country: "Pakistan", basis: "Salaried individuals, tax year 2026 (FY 2025-26)",
    excludes: "Surcharge on very high incomes and EOBI are not included.",
    annualTax: (g) => {
      if (g <= 600_000) return 0;
      if (g <= 1_200_000) return r2((g - 600_000) * 0.01);
      if (g <= 2_200_000) return r2(6_000 + (g - 1_200_000) * 0.11);
      if (g <= 3_200_000) return r2(116_000 + (g - 2_200_000) * 0.23);
      if (g <= 4_100_000) return r2(346_000 + (g - 3_200_000) * 0.3);
      return r2(616_000 + (g - 4_100_000) * 0.35);
    },
  },
  {
    currency: "INR", country: "India", basis: "New tax regime, FY 2025-26, with standard deduction",
    excludes: "Surcharge on high incomes and provident fund are not included.",
    annualTax: (g) => {
      const t = Math.max(0, g - 75_000);
      let tax = progressive(t, [[400_000, 0], [800_000, 5], [1_200_000, 10], [1_600_000, 15], [2_000_000, 20], [2_400_000, 25], [Infinity, 30]]);
      if (t <= 1_200_000) tax = 0; // section 87A rebate
      else tax = Math.min(tax, t - 1_200_000); // marginal relief just above the rebate limit
      return r2(tax * 1.04); // health and education cess
    },
  },
  {
    currency: "CAD", country: "Canada", basis: "2025 federal income tax with the basic personal amount",
    excludes: "Provincial tax, CPP and EI are not included.",
    annualTax: (g) => r2(progressive(g, [[57_375, 14.5], [114_750, 20.5], [177_882, 26], [253_414, 29], [Infinity, 33]]) - 16_129 * 0.145),
  },
  {
    currency: "AUD", country: "Australia", basis: "2025-26 resident rates",
    excludes: "The Medicare levy and superannuation are not included.",
    annualTax: (g) => r2(progressive(g, [[18_200, 0], [45_000, 16], [135_000, 30], [190_000, 37], [Infinity, 45]])),
  },
];

/** The estimate for a currency code, or null when we have no rules for it. */
export const taxEstimateFor = (currency: string): TaxEstimate | null => ESTIMATES.find((e) => e.currency === currency) ?? null;

/** Monthly breakdown for a monthly gross salary in the given currency. */
export function estimateMonthly(currency: string, monthlyGross: number) {
  const est = taxEstimateFor(currency);
  const annualGross = Math.max(0, monthlyGross) * 12;
  const annualTax = est ? est.annualTax(annualGross) : 0;
  const monthlyTax = Math.round((annualTax / 12) * 100) / 100;
  return {
    estimate: est, annualGross, annualTax, monthlyTax,
    takeHome: Math.round((Math.max(0, monthlyGross) - monthlyTax) * 100) / 100,
    effectiveRate: annualGross > 0 ? Math.round((annualTax / annualGross) * 1000) / 10 : 0,
  };
}
