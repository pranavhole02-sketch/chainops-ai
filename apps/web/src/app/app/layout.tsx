import { AppSidebar } from "@/components/app-sidebar";
import { AppTopbar } from "@/components/app-topbar";
import { commandCenterSnapshot } from "@/lib/demo-data";

export default function ProductLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <div className="flex min-h-screen bg-[#f7f9fb] dark:bg-neutral-950">
      <AppSidebar />
      <div className="min-w-0 flex-1">
        <AppTopbar live={commandCenterSnapshot.live} />
        <main className="mx-auto w-full max-w-[1500px] px-4 py-6 md:px-6">{children}</main>
      </div>
    </div>
  );
}
