"use client";

import { useState, useEffect } from "react";
import { useSession } from "@/lib/auth-client";
import { FiAward, FiCheck, FiZap, FiLoader, FiStar, FiMenu, FiX } from "react-icons/fi";
import { toast } from "react-toastify";
import { UserSidebarContent } from "@/component/UserSidebar";
import { CreateSubscriptionCheckout, GetUserSubscription, UpdateUserSubscription } from "@/utils/user";

export default function SubscriptionPage() {
  const { data: session } = useSession();
  const userId = session?.user?.id;

  const [currentTier, setCurrentTier] = useState("Free");
  const [loadingTier, setLoadingTier] = useState(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false); // মোবাইল মেনু টগল স্টেট

  // পেজ লোড হলে ডাটাবেস থেকে ইউজারের বর্তমান প্ল্যান ফেচ করা
  useEffect(() => {
    if (!userId) return;
    GetUserSubscription(userId)
      .then((res) => {
        if (res.success && res.tier) {
          setCurrentTier(res.tier);
        }
      })
      .catch((err) => console.error("Subscription fetch error:", err));
  }, [userId]);

  // বাটনে ক্লিক করলে Free হলে ডিরেক্ট আপডেট, আর Pro/Premium হলে Stripe Checkout-এ পাঠানো
  const handleUpgrade = async (tierName) => {
    if (!userId) {
      toast.error("Please login first!");
      return;
    }

    try {
      setLoadingTier(tierName);

      // যদি Free প্ল্যানে ফিরে যেতে চায় (পেমেন্ট লাগবে না)
      if (tierName === "Free") {
        const res = await UpdateUserSubscription(userId, "Free");
        if (res.success) {
          setCurrentTier("Free");
          toast.success("Switched to Free Tier!");
        } else {
          throw new Error(res.message || "Failed to switch to Free tier");
        }
        setLoadingTier(null);
        return;
      }

      // যদি Pro বা Premium হয় তবে Stripe Checkout পেজে রিডাইরেক্ট করবে
      await CreateSubscriptionCheckout(userId, tierName);
    } catch (error) {
      toast.error(error.message || "Failed to initiate subscription payment");
      setLoadingTier(null);
    }
  };

  return (
    <div className="flex min-h-screen bg-[#080714] relative">
      {/* মোবাইল স্ক্রিনের জন্য টগল বাটন */}
      <div className="absolute top-4 left-4 z-50 md:hidden">
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-2 rounded-xl bg-[#100D20] text-purple-400 border border-purple-500/20 shadow-lg"
        >
          {mobileMenuOpen ? <FiX size={24} /> : <FiMenu size={24} />}
        </button>
      </div>

      {/* বাম পাশে ইউজার সাইডবার (ডেসকটপে ফিক্সড, মোবাইলে ড্রয়ার) */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 bg-[#080714] border-r border-purple-500/10 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:static ${
          mobileMenuOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <UserSidebarContent />
      </aside>

      {/* মোবাইল মেনু ওপেন হলে ব্যাকগ্রাউন্ড ব্লার করার জন্য */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 z-30 bg-black/50 backdrop-blur-sm md:hidden"
        />
      )}

      {/* ডান পাশে মূল সাবস্ক্রিপশন কন্টেন্ট */}
      <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto w-full pt-16 md:pt-6">
        <div className="space-y-6 sm:space-y-8 text-white max-w-7xl mx-auto">
          <div>
            <h1 className="text-xl font-bold sm:text-3xl">
              Subscription Tier Overview
            </h1>
            <p className="mt-1 text-xs sm:text-sm text-gray-400">
              Current Active Plan:{" "}
              <span className="text-purple-400 font-bold">{currentTier}</span> —
              Manage your plan and purchase limits.
            </p>
          </div>

          {/* Pricing Cards Grid */}
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 max-w-7xl">
            {/* 1. Free Tier */}
            <div className="rounded-2xl border border-purple-500/20 bg-[#100D20] p-5 sm:p-8 flex flex-col justify-between shadow-xl">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-purple-500/10 text-purple-400">
                    Default
                  </span>
                  <FiAward className="text-2xl text-purple-400" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">Free</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    For casual art explorers.
                  </p>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  $0{" "}
                  <span className="text-sm font-normal text-gray-400">
                    / forever
                  </span>
                </div>

                <ul className="space-y-3 pt-4 border-t border-purple-500/10 text-xs sm:text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-purple-400 shrink-0" /> Max Purchases:{" "}
                    <b>3 paintings</b>
                  </li>
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-purple-400 shrink-0" /> Standard Support
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleUpgrade("Free")}
                disabled={currentTier === "Free" || loadingTier !== null}
                className={`mt-6 sm:mt-8 w-full py-2.5 sm:py-3 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 ${
                  currentTier === "Free"
                    ? "bg-purple-500/10 text-purple-400 cursor-not-allowed opacity-75"
                    : "bg-purple-600 hover:bg-purple-700 text-white cursor-pointer"
                }`}
              >
                {loadingTier === "Free" && <FiLoader className="animate-spin" />}
                {currentTier === "Free" ? "Active Plan" : "Switch to Free"}
              </button>
            </div>

            {/* 2. Pro Tier */}
            <div className="rounded-2xl border border-purple-500/40 bg-[#100D20] p-5 sm:p-8 flex flex-col justify-between shadow-xl relative">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-blue-500/10 text-blue-400">
                    Popular
                  </span>
                  <FiZap className="text-2xl text-blue-400" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">Pro</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    For regular art collectors.
                  </p>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  $9.99{" "}
                  <span className="text-sm font-normal text-gray-400">
                    / month
                  </span>
                </div>

                <ul className="space-y-3 pt-4 border-t border-purple-500/10 text-xs sm:text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-blue-400 shrink-0" /> Max Purchases:{" "}
                    <b>9 paintings</b>
                  </li>
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-blue-400 shrink-0" /> Priority Support
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleUpgrade("Pro")}
                disabled={currentTier === "Pro" || loadingTier !== null}
                className={`mt-6 sm:mt-8 w-full py-2.5 sm:py-3 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 ${
                  currentTier === "Pro"
                    ? "bg-blue-500/10 text-blue-400 cursor-not-allowed opacity-75"
                    : "bg-purple-600 hover:bg-purple-700 text-white shadow-lg shadow-purple-600/30 cursor-pointer"
                }`}
              >
                {loadingTier === "Pro" && <FiLoader className="animate-spin" />}
                {currentTier === "Pro"
                  ? "Active Plan"
                  : loadingTier === "Pro"
                  ? "Redirecting..."
                  : "Upgrade to Pro"}
              </button>
            </div>

            {/* 3. Premium Tier */}
            <div className="rounded-2xl border border-purple-500/60 bg-gradient-to-b from-purple-900/20 via-[#100D20] to-[#100D20] p-5 sm:p-8 flex flex-col justify-between shadow-2xl relative overflow-hidden md:col-span-2 lg:col-span-1">
              <div className="absolute top-0 right-0 bg-purple-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-bl-xl">
                Best Value
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider px-3 py-1 rounded-full bg-green-500/10 text-green-400">
                    Unlimited
                  </span>
                  <FiStar className="text-2xl text-green-400" />
                </div>
                <div>
                  <h3 className="text-xl sm:text-2xl font-bold">Premium</h3>
                  <p className="text-xs text-gray-400 mt-1">
                    For elite art investors & enthusiasts.
                  </p>
                </div>
                <div className="text-2xl sm:text-3xl font-extrabold text-white">
                  $19.99{" "}
                  <span className="text-sm font-normal text-gray-400">
                    / month
                  </span>
                </div>

                <ul className="space-y-3 pt-4 border-t border-purple-500/10 text-xs sm:text-sm text-gray-300">
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-green-400 shrink-0" /> Max Purchases:{" "}
                    <b>Unlimited</b>
                  </li>
                  <li className="flex items-center gap-2">
                    <FiCheck className="text-green-400 shrink-0" /> Exclusive VIP Access
                    & Support
                  </li>
                </ul>
              </div>

              <button
                onClick={() => handleUpgrade("Premium")}
                disabled={currentTier === "Premium" || loadingTier !== null}
                className={`mt-6 sm:mt-8 w-full py-2.5 sm:py-3 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 ${
                  currentTier === "Premium"
                    ? "bg-green-500/10 text-green-400 cursor-not-allowed opacity-75"
                    : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white shadow-lg shadow-purple-600/30 cursor-pointer"
                }`}
              >
                {loadingTier === "Premium" && (
                  <FiLoader className="animate-spin" />
                )}
                {currentTier === "Premium"
                  ? "Active Plan"
                  : loadingTier === "Premium"
                  ? "Redirecting..."
                  : "Upgrade to Premium"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}