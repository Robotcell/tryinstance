import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up | Create Your Account",
  description: "Create your Instance account and start managing your Instagram sales CRM.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function SignupLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
