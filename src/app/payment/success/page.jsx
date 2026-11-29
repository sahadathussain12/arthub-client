"use client";

import { getClientToken } from "@/utils/client-token";
import { useEffect, useRef, useState, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { FiCheckCircle, FiLoader, FiAlertCircle } from "react-icons/fi";
import Link from "next/link";

function PaymentSuccessContent() {
  const searchParams = useSearchParams();
  const sessionId = searchParams.get("session_id");

  const [status, setStatus] = useState("verifying");
  const [errorMessage, setErrorMessage] = useState("");
  const [result, setResult] = useState(null);

  const verifiedSessionRef = useRef(null);

  useEffect(() => {
    if (!sessionId) {
      setStatus("error");
      setErrorMessage("Stripe session ID not found.");
      return;
    }

    // একই session দুইবার verify হওয়া আটকায় (React Strict Mode)
    if (verifiedSessionRef.current === sessionId) return;
    verifiedSessionRef.current = sessionId;

    const verifyPayment = async () => {
      try {
        const API_URL = process.env.NEXT_PUBLIC_API_URL;

        if (!API_URL) {
          throw new Error("API URL is not configured.");
        }

        const token = await getClientToken();

        if (!token) {
          throw new Error("Please login again. Authentication token not found.");
        }

        const res = await fetch(`${API_URL}/api/verify-payment`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ sessionId }),
          cache: "no-store",
        });

        const data = await res.json();

        if (!res.ok || !data.success) {
          throw new Error(data.message || "Payment verification failed.");
        }

        setResult(data);
        setStatus("success");
      } catch (error) {
        console.error("Payment Verification Error:", error);
        verifiedSessionRef.current = null; // error হলে আবার চেষ্টার সুযোগ
        setErrorMessage(error.message);
        setStatus("error");
      }
    };

    verifyPayment();
  }, [sessionId]);

  if (status === "verifying") {
    return (
      <main className="min-h-screen bg-[#080714] text-white flex flex-col items-center justify-center gap-4 px-4">
        <FiLoader className="animate-spin text-5xl text-purple-500" />
        <h2 className="text-xl font-semibold">Verifying Your Payment...</h2>
        <p className="text-gray-400 text-sm">
          Please wait. Do not close this page.
        </p>
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="min-h-screen bg-[#080714] text-white flex flex-col items-center justify-center gap-5 text-center px-4">
        <FiAlertCircle className="text-6xl text-red-500" />

        <h1 className="text-2xl font-bold">Payment Verification Failed</h1>

        <p className="text-gray-400 text-sm max-w-md">{errorMessage}</p>

        <div className="flex flex-wrap justify-center gap-4">
          <Link
            href="/"
            className="px-6 py-3 rounded-xl bg-purple-600 font-semibold"
          >
            Go to Home
          </Link>
          <Link
            href="/subscription"
            className="px-6 py-3 rounded-xl bg-[#100D20] border border-purple-500/30 font-semibold"
          >
            Back to Subscription
          </Link>
        </div>
      </main>
    );
  }

  const isSubscription = result?.type === "subscription";

  return (
    <main className="min-h-screen bg-[#080714] text-white flex flex-col items-center justify-center gap-5 text-center px-4">
      <FiCheckCircle className="text-7xl text-emerald-400" />

      <h1 className="text-3xl font-extrabold">Payment Successful!</h1>

      <p className="text-gray-400 text-sm max-w-md">
        {isSubscription
          ? `Your ${result?.tier} subscription has been activated.`
          : "Your artwork purchase has been confirmed."}
      </p>

      <div className="flex flex-wrap justify-center gap-4 pt-3">
        <Link
          href="/"
          className="px-6 py-3 rounded-xl bg-purple-600 font-semibold"
        >
          Go to Home
        </Link>

        <Link
          href="/dashboard/user"
          className="px-6 py-3 rounded-xl bg-[#100D20] border border-purple-500/30 font-semibold"
        >
          Go to Dashboard
        </Link>
      </div>
    </main>
  );
}

export default function PaymentSuccessClient() {
  return (
    <Suspense
      fallback={
        <main className="min-h-screen bg-[#080714] flex items-center justify-center">
          <FiLoader className="animate-spin text-5xl text-purple-500" />
        </main>
      }
    >
      <PaymentSuccessContent />
    </Suspense>
  );
}