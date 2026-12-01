import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import Image from "next/image";

export default async function AppRootPage() {
  const session = await getServerSession(authOptions);

  if (session?.user) {
    redirect("/dashboard");
  } else {
    redirect("/login");
  }

  // Fallback UI if redirect is interrupted
  return (
    <main className="min-h-screen flex flex-col items-center justify-center p-6 bg-gradient-to-b from-[#A6C5E3] to-[#F1E8DC] relative">
      <div className="w-full max-w-md p-8 bg-white/80 backdrop-blur-md rounded-2xl shadow-xl border border-white/50 text-center space-y-6">
        <div className="flex justify-center mb-2">
          <Image
            src="/instance.sale.webp"
            alt="Instance"
            width={48}
            height={48}
            className="rounded-xl shadow-md"
          />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 tracking-tight">
          Instance App
        </h1>
        <p className="text-gray-600 text-sm">
          AI Sales CRM for Instagram: Turn Instagram into an automated 24/7 sales engine.
        </p>
        <div className="flex flex-col gap-3 pt-2">
          <Link
            href="/login"
            className="w-full py-3 px-4 bg-gray-900 text-white rounded-xl font-medium text-sm hover:bg-gray-800 transition-colors shadow-sm"
          >
            Sign In
          </Link>
          <Link
            href="/signup"
            className="w-full py-3 px-4 bg-white/60 text-gray-800 rounded-xl font-medium text-sm hover:bg-white/90 border border-gray-200/80 transition-colors shadow-sm"
          >
            Create Account
          </Link>
        </div>
      </div>
    </main>
  );
}
