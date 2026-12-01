import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import { apiClient } from "@/lib/api-client";
import { BioPageData } from "@/components/bio-links/types";

export default async function BioLinksIndexPage() {
  const session = await getServerSession(authOptions);

  if (session?.user?.id || session?.user?.email) {
    try {
      const bioPage = await apiClient<BioPageData>("bio-links/me");
      if (bioPage?.slug) {
        redirect(`/l/${bioPage.slug}`);
      }
    } catch {
      // Fall through to dashboard
    }
    redirect("/dashboard");
  }

  redirect("/login");
}
