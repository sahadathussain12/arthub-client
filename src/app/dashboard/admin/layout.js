
"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { FiLoader } from "react-icons/fi";

export default function AdminDashboardLayout({ children }) {
  const { data: session, isPending } = useSession();
  const router = useRouter();
  const user = session?.user;

  useEffect(() => {
    if (!isPending) {
      if (!user) {
        // লগইন করা না থাকলে লগইন পেজে পাঠাবে
        router.replace("/auth/login");
      } else if (user.role !== "admin") {
        // এডমিন না হলে তাকে তার নিজস্ব ড্যাশবোর্ডে (ইউজার বা আর্টিস্ট) পাঠিয়ে দেবে
        router.replace(user.role === "artist" ? "/dashboard/artist" : "/dashboard/user");
      }
    }
  }, [user, isPending, router]);

  // রোল এডমিন না হওয়া পর্যন্ত কন্টেন্ট রেন্ডার করবে না, শুধু লোডার দেখাবে
  if (isPending || !user || user.role !== "admin") {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#080714]">
        <FiLoader className="text-4xl text-purple-500 animate-spin" />
      </div>
    );
  }

  return <>{children}</>;
}