import type { Metadata } from "next";

import "@/app/globals.css";
import { ChunkLoadRecovery } from "@/components/chunk-load-recovery";

export const metadata: Metadata = {
  title: "ChainOps AI",
  description: "Web3 AIOps for wallet-risk monitoring, incident response, and AI runbooks.",
  icons: {
    icon: "/favicon.svg"
  }
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <ChunkLoadRecovery />
        {children}
      </body>
    </html>
  );
}
