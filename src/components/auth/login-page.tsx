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
