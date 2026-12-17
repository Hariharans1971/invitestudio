import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: {
    default: "InviteStudio — Living invitations for Indian celebrations",
    template: "%s · InviteStudio",
  },
};

export default function MarketingLayout({ children }: { children: ReactNode }) {
  return <>{children}</>;
}
