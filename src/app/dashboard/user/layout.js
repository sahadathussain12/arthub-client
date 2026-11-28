"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { FiLoader } from "react-icons/fi";

export default function UserDashboardLayout({ children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;

  useEffect(() => {
    if (!isPending) {
      if (!user) {
        router.replace("/auth/login");
      } else if (user.role === "artist") {
        router.replace("/dashboard/artist");
      } else if (user.role === "admin") {
        router.replace("/dashboard/admin");
      }
    }
  }, [user, isPending, router]);
  if (isPending || !user || user.role === "artist" || user.role === "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080714]">
        <FiLoader className="text-4xl text-purple-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen bg-[#080714]">
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}