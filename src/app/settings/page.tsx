import { getApiKey } from "@/actions/settings";
import { SettingsForm } from "@/components/settings-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const apiKey = (await getApiKey()) ?? "";
  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Settings</h1>
        <p className="text-sm text-muted-foreground">
          Configure your stock data integration.
        </p>
      </div>
      <SettingsForm initialValue={apiKey} />
    </div>
  );
}
