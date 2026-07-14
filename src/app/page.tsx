import { Dashboard } from "@/features/dashboard/components/dashboard";
import { AppProvider } from "@/features/dashboard/state/app-provider";

export default function Home() {
  return (
    <AppProvider>
      <Dashboard />
    </AppProvider>
  );
}
