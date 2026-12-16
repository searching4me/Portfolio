import { LoginPage } from "@/components/LoginPage";
import { SiteConfigProvider } from "@/components/SiteConfigProvider";
import { readPortfolioConfig } from "@/server/configStore";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  return (
    <SiteConfigProvider initialConfig={await readPortfolioConfig()}>
      <LoginPage />
    </SiteConfigProvider>
  );
}
