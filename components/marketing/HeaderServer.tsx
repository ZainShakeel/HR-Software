import { getPublicPlans } from "@/lib/platform/public-plans";
import { Header } from "./Header";

/** Server wrapper for the site header: loads the published plans so the Pricing menu can list them. */
export async function HeaderServer() {
  const plans = await getPublicPlans();
  return <Header plans={plans} />;
}
