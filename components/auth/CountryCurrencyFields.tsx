"use client";
import { useState } from "react";
import { COUNTRIES, CURRENCIES, countryInfo } from "@/lib/currency";
import { Field, Select } from "@/components/ui";

/** Country + currency selects for sign-up: picking a country pre-selects its usual currency (still editable). */
export function CountryCurrencyFields({ defaultCountry = "United States" }: { defaultCountry?: string }) {
  const [country, setCountry] = useState(defaultCountry);
  const [currency, setCurrency] = useState(countryInfo(defaultCountry).currency);
  return (
    <>
      <Field label="Country" required>
        <Select name="country" value={country} onChange={(e) => { setCountry(e.target.value); setCurrency(countryInfo(e.target.value).currency); }}>
          {COUNTRIES.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </Select>
      </Field>
      <Field label="Currency" required hint="Used for salaries and payroll">
        <Select name="currency" value={currency} onChange={(e) => setCurrency(e.target.value)}>
          {CURRENCIES.map((c) => <option key={c.code} value={c.code}>{c.code} · {c.name}</option>)}
        </Select>
      </Field>
    </>
  );
}
