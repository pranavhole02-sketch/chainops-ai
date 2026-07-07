import Link from "next/link";
import {
  AlertTriangle,
  BellRing,
  BookOpen,
  Bot,
  CreditCard,
  FileText,
  Gauge,
  GitBranch,
  LayoutDashboard,
  Settings,
  Shield,
  WalletCards
} from "lucide-react";

const navItems = [
  { href: "/app/command-center", label: "Command", icon: LayoutDashboard },
  { href: "/app/wallets", label: "Wallets", icon: WalletCards },
  { href: "/app/incidents", label: "Incidents", icon: AlertTriangle },
  { href: "/app/copilot", label: "Copilot", icon: Bot },
  { href: "/app/learning", label: "Learning", icon: BookOpen },
  { href: "/app/alerts", label: "Alerts", icon: BellRing },
  { href: "/app/automations", label: "Automations", icon: GitBranch },
  { href: "/app/docs", label: "Docs", icon: FileText },
  { href: "/app/billing", label: "Billing", icon: CreditCard },
  { href: "/app/settings", label: "Settings", icon: Settings },
  { href: "/app/admin", label: "Admin", icon: Gauge }
];

export function AppSidebar() {
  return (
    <aside className="hidden min-h-screen w-[248px] shrink-0 border-r border-line bg-white px-3 py-4 dark:border-neutral-800 dark:bg-neutral-950 lg:block">
      <Link href="/" className="mb-6 flex h-11 items-center gap-3 rounded px-2">
        <div className="flex h-9 w-9 items-center justify-center rounded bg-teal-700 text-white">
          <Shield className="h-5 w-5" aria-hidden="true" />
        </div>
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">ChainOps AI</div>
          <div className="truncate text-xs text-neutral-500">Web3 AIOps</div>
        </div>
      </Link>
      <nav className="space-y-1">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="flex h-10 items-center gap-3 rounded px-3 text-sm font-medium text-neutral-700 hover:bg-neutral-100 dark:text-neutral-300 dark:hover:bg-neutral-900"
          >
            <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="truncate">{item.label}</span>
          </Link>
        ))}
      </nav>
    </aside>
  );
}

