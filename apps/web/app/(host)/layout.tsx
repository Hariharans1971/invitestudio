import type { Metadata } from "next";
import type { ReactNode } from "react";
import { RequireAuth } from "@/components/auth/RequireAuth";
import { HostWorkspaceShell } from "@/components/host/HostWorkspaceShell";

export const metadata: Metadata = {
  robots: { index: false, follow: false },
};

export default function HostLayout({ children }: { children: ReactNode }) {
  return (
    <RequireAuth>
      <HostWorkspaceShell>{children}</HostWorkspaceShell>
    </RequireAuth>
  );
}
