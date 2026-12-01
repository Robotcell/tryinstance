import { redirect } from "next/navigation";

export default async function EmailListPage({
  params,
}: {
  params: Promise<{
    companyId: string;
  }>;
}) {
  const { companyId } = await params;
  redirect(`/dashboard/${companyId}/audience-lists`);
}
