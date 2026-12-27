"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Sparkles, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";
import { useAuth } from "@/contexts/auth-context";
import { ToastContainer } from "@/components/ui/toast";
import { useToast } from "@/components/ui/use-toast";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [googleError, setGoogleError] = useState("");
  const { login, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const router = useRouter();

  const isSubmitting = loading || authLoading;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError("Please fill in all fields");
      return;
    }
    setError("");
    setGoogleError("");
    setLoading(true);
    try {
      await login({ email, password, rememberMe });
      toast({
        title: "Welcome back",
        description: "You've successfully signed in to Nexvora CRM",
      });
      router.push("/dashboard");
    } catch (err: any) {
      setError(err.message || "Invalid email or password. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSignIn = () => {
    setGoogleError(
      "Google sign-in is not configured for this CRM yet. Please use email and password."
    );
  };

  return (
    <div className="flex h-screen w-full bg-background">
      <ToastContainer />
      {/* Left: Branding */}
      <div className="hidden lg:w-1/2 bg-primary flex flex-col items-center justify-center p-12 text-white">
        <div className="w-16 h-16 rounded-2xl bg-white/20 flex items-center justify-center text-2xl font-bold mb-6 backdrop-blur">
          <Sparkles className="w-8 h-8" />
        </div>
        <h1 className="text-5xl font-bold mb-2 tracking-tight">NEXVORA</h1>
        <p className="text-primary/20 text-lg max-w-md text-center leading-relaxed">
          The premium WhatsApp CRM for growing businesses. Manage leads, conversations, bookings, and more from one dashboard.
        </p>
        <div className="mt-16 flex flex-col gap-6">
          <div className="flex items-center gap-3 text-primary/30">
            <ShieldCheck className="w-5 h-5" />
            <span className="text-sm">Enterprise-grade security</span>
          </div>
          <div className="flex items-center gap-3 text-primary/30">
            <div className="w-5 h-5 text-primary/30">
              <Sparkles className="w-3 h-3" />
            </div>
            <span className="text-sm">24/7 support</span>
          </div>
          <div className="flex items-center gap-3 text-primary/30">
            <div className="w-5 h-5 text-primary/30">
              <ArrowRight className="w-3 h-3" />
            </div>
            <span className="text-sm">Quick setup in minutes</span>
          </div>
        </div>
      </div>

      {/* Right: Login Form */}
      <div className="flex-1 flex items-center justify-center bg-background p-8">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <Link href="/" className="flex items-center gap-2 text-primary font-bold text-lg">
              <span className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">N</span>
              NEXVORA CRM
            </Link>
            <h2 className="mt-8 text-3xl font-bold text-text">Welcome back</h2>
            <p className="mt-3 text-text-muted">Sign in to your account to continue</p>
          </div>

          <button
            type="button"
            onClick={handleGoogleSignIn}
            disabled={isSubmitting}
            aria-busy={isSubmitting}
            aria-label="Continue with Google"
            aria-describedby={googleError ? "google-sign-in-status" : undefined}
            className="flex w-full items-center justify-center gap-3 rounded-lg border border-[#dadce0] bg-white px-4 py-3 text-sm font-medium text-[#3c4043] shadow-sm transition hover:bg-gray-50 hover:shadow focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? (
              <>
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" aria-hidden="true">
                  <circle className="opacity-25" cx="12" cy="12" r="10" fill="none" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 0 1 8-8v4a4 4 0 0 0-4 4H4z" />
                </svg>
                Checking session...
              </>
            ) : (
              <>
                <svg
                  aria-hidden="true"
                  className="h-5 w-5 shrink-0"
                  viewBox="0 0 48 48"
                >
                  <path
                    fill="#EA4335"
                    d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"
                  />
                  <path
                    fill="#4285F4"
                    d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.26 5.48-4.78 7.18l7.73 6c4.51-4.17 7.09-10.31 7.09-17.65z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.76-4.59l-7.98-6.2A23.9 23.9 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78l7.97-6.19z"
                  />
                  <path
                    fill="#34A853"
                    d="M24 48c6.48 0 11.93-2.13 15.89-5.8l-7.73-6c-2.14 1.44-4.88 2.3-8.16 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.97 6.19C6.51 43.62 14.62 48 24 48z"
                  />
                </svg>
                Continue with Google
              </>
            )}
          </button>
          {googleError && (
            <p
              id="google-sign-in-status"
              role="alert"
              className="mt-3 rounded-md border border-warning/30 bg-warning/10 px-3 py-2 text-sm text-text"
            >
              {googleError}
            </p>
          )}

          <div className="my-6 flex items-center gap-4">
            <span className="h-px flex-1 bg-border" />
            <span className="text-[10px] font-semibold tracking-widest text-text-muted">
              OR CONTINUE WITH EMAIL
            </span>
            <span className="h-px flex-1 bg-border" />
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@company.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className={cn(error ? "border-danger" : "")}
              />
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label htmlFor="password">Password</Label>
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="text-xs text-text-muted hover:text-text transition-colors"
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
              <Input
                id="password"
                type={showPassword ? "text" : "password"}
                placeholder="••••••••"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={cn(error ? "border-danger" : "")}
              />
            </div>

            <div className="flex items-center justify-between">
              <label className="flex items-center gap-2 cursor-pointer text-sm text-text-muted">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="w-4 h-4 rounded border-border text-primary"
                />
                Remember me
              </label>
              <Link
                href="/forgot-password"
                className="text-sm text-primary hover:text-primary-hover transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            {error && (
              <div className="flex items-center gap-3 px-4 py-3 rounded-md bg-danger/10 border border-danger/50 text-danger text-sm">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}

            <Button
              type="submit"
              className="w-full py-3"
              disabled={isSubmitting || !email || !password}
            >
              {isSubmitting ? (
                <>
                  <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                  </svg>
                  Signing in...
                </>
              ) : (
                <>
                  Sign in <ArrowRight className="ml-1 w-4 h-4" />
                </>
              )}
            </Button>
          </form>

          <p className="mt-10 text-center text-text-muted text-sm">
            Don't have an account?{" "}
            <Link href="#" className="text-primary font-medium hover:text-primary-hover transition-colors">
              Request access
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
