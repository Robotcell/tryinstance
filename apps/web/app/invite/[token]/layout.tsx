import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Invitation | Instance",
  description: "Secure invitation flow",
  robots: {
    index: false,
    follow: false,
    nocache: true,
  },
};

export default function InviteTokenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
