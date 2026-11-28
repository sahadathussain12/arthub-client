
"use client";

import { useState, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { authClient } from "@/lib/auth-client";

import {
  FiEye,
  FiEyeOff,
  FiMail,
  FiLock,
} from "react-icons/fi";

import { toast } from "react-toastify";

function LoginForm() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const callbackUrl = searchParams.get("callbackUrl");

  const redirectTo =
    callbackUrl &&
    callbackUrl.startsWith("/") &&
    !callbackUrl.startsWith("//")
      ? callbackUrl
      : "/";

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const handleChange = (e) => {
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  // Email Login
  const handleLogin = async (e) => {
    e.preventDefault();

    if (!formData.email || !formData.password) {
      toast.error("Please fill in all fields");
      return;
    }

    if (loading) return;

    try {
      setLoading(true);

      // Step 1: Login
      const { data, error } = await authClient.signIn.email({
        email: formData.email,
        password: formData.password,
      });

      if (error) {
        toast.error(error.message || "Login failed");
        setLoading(false);
        return;
      }

      if (!data) {
        toast.error("Login failed. Please try again.");
        setLoading(false);
        return;
      }

      // Step 2: Confirm session from Better Auth
      let sessionData = null;

      for (let i = 0; i < 5; i++) {
        const result = await authClient.getSession();

        if (result?.data?.user) {
          sessionData = result.data;
          break;
        }

        await new Promise((resolve) => setTimeout(resolve, 300));
      }

      // Session not available
      if (!sessionData) {
        toast.error(
          "Login successful, but session could not be verified. Please try again."
        );
        setLoading(false);
        return;
      }

      // Step 3: Redirect after session confirmation
      toast.success("Login successful!");

      window.location.replace(redirectTo);

    } catch (error) {
      console.error("Login error:", error);

      toast.error(
        error.message || "Something went wrong. Please try again."
      );

      setLoading(false);
    }
  };

  // Google Login
  const handleGoogleLogin = async () => {
    if (loading) return;

    try {
      setLoading(true);

      await authClient.signIn.social({
        provider: "google",
        callbackURL: redirectTo,
      });

    } catch (error) {
      console.error("Google login error:", error);
      toast.error("Google login failed");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#080714] px-4 py-12">

      <div className="w-full max-w-md rounded-2xl border border-purple-500/20 bg-[#100D20] p-8 shadow-2xl shadow-purple-900/10">

        {/* Header */}
        <div className="mb-8 text-center">
          <Link href="/" className="text-3xl font-bold text-white">
            Art<span className="text-purple-500">Hub</span>
          </Link>

          <h1 className="mt-6 text-2xl font-bold text-white">
            Welcome Back!
          </h1>

          <p className="mt-2 text-sm text-gray-400">
            Login to continue your creative journey.
          </p>
        </div>

        {/* Login Form */}
        <form onSubmit={handleLogin} className="space-y-5">

          {/* Email */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Email Address
            </label>

            <div className="flex items-center rounded-xl border border-gray-700 bg-[#080714] px-4 transition focus-within:border-purple-500">

              <FiMail className="text-gray-400" />

              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                placeholder="Enter your email"
                className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-500"
                required
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-300">
              Password
            </label>

            <div className="flex items-center rounded-xl border border-gray-700 bg-[#080714] px-4 transition focus-within:border-purple-500">

              <FiLock className="text-gray-400" />

              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={formData.password}
                onChange={handleChange}
                placeholder="Enter your password"
                className="w-full bg-transparent px-3 py-3 text-white outline-none placeholder:text-gray-500"
                required
              />

              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="text-gray-400 hover:text-purple-400"
              >
                {showPassword ? <FiEyeOff /> : <FiEye />}
              </button>
            </div>
          </div>

          {/* Forgot Password */}
          <div className="flex justify-end">
            <Link
              href="/forgot-password"
              className="text-sm text-purple-400 hover:text-purple-300"
            >
              Forgot Password?
            </Link>
          </div>

          {/* Login Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-purple-600 py-3 font-semibold text-white transition hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Verifying Session..." : "Login"}
          </button>

          {/* Google Login */}
          <button
            type="button"
            onClick={handleGoogleLogin}
            disabled={loading}
            className="flex w-full items-center justify-center gap-3 rounded-xl border border-gray-700 py-3 font-medium text-white transition hover:border-purple-500 hover:bg-purple-500/5 disabled:opacity-60"
          >
            <span className="text-lg font-bold">G</span>
            Continue with Google
          </button>

        </form>

        {/* Register */}
        <p className="mt-7 text-center text-sm text-gray-400">
          Don't have an account?{" "}

          <Link
            href="/auth/register"
            className="font-semibold text-purple-400 hover:text-purple-300"
          >
            Create Account
          </Link>
        </p>

      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#080714]" />
      }
    >
      <LoginForm />
    </Suspense>
  );
}
