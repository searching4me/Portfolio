import { PortfolioApp } from "@/components/PortfolioApp";
import { readPortfolioConfig } from "@/server/configStore";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return <PortfolioApp initialConfig={await readPortfolioConfig()} />;
}
