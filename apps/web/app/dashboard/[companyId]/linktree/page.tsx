import { redirect } from "next/navigation";
import { getDashboardAuth } from "@/lib/dashboard-auth";
import { apiClient } from "@/lib/api-client";
import DashboardShell from "../DashboardShell";
import BioLinkStudio from "@/components/bio-links/BioLinkStudio";

export default async function BioLinksPage({
  params,
}: {
  params: Promise<{
    companyId: string;
  }>;
}) {
  const auth = await getDashboardAuth();
  if (!auth) redirect("/login");
  const { user, company } = auth;
  const { companyId } = await params;

  const initials = getInitials(user.name || company.name || user.email || "");
  const basePath = `/dashboard/${companyId}`;

  let initialBioPage: any = null;
  try {
    initialBioPage = await apiClient("bio-links/me");
  } catch (error) {
    console.error("[BioLinksPage] Failed to prefetch bio page:", error);
  }

  return (
    <DashboardShell
      companyName={company.name}
      userName={user.name || company.ownerName || "Owner"}
      userEmail={user.email || ""}
      userRole={user.role}
      initials={initials}
      activeTabId="linktree"
      basePath={basePath}
    >
      <BioLinkStudio
        company={company}
        initialBioPage={initialBioPage}
      />
    </DashboardShell>
  );
}

function getInitials(displayName: string): string {
  if (!displayName) return "IN";
  const parts = displayName.split(" ").filter(Boolean).slice(0, 2);
  if (parts.length === 0) return displayName.slice(0, 2).toUpperCase();
  return parts.map((p) => p[0]?.toUpperCase() ?? "").join("");
}
