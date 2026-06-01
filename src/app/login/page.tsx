"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { loginAction, registerSuperAdmin } from "@/modules/auth/actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { LogIn, UserPlus, Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "setup">("login");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await loginAction(formData);

    if (result.success) {
      router.push("/");
      router.refresh();
    } else {
      setError(result.error || "Login failed");
    }
    setLoading(false);
  };

  const handleSetup = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    const formData = new FormData(e.currentTarget);
    const result = await registerSuperAdmin(formData);

    if (result.success) {
      setMode("login");
      setError("");
    } else {
      setError(result.error || "Setup failed");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen flex items-center justify-center auth-pattern">
      <div className="w-full max-w-md mx-4 animate-in">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-primary text-primary-foreground font-bold text-2xl mb-4 shadow-lg">
            E
          </div>
          <h1 className="text-2xl font-bold">MiniERP</h1>
          <p className="text-sm text-muted-foreground mt-1">
            Enterprise Resource Planning
          </p>
        </div>

        {mode === "login" ? (
          <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="text-center">
              <CardTitle className="text-xl">Welcome back</CardTitle>
              <CardDescription>
                Sign in to your account to continue
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleLogin} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="credential">Username or Email</Label>
                  <Input
                    id="credential"
                    name="credential"
                    placeholder="Enter username or email"
                    required
                    autoFocus
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Enter password"
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <LogIn className="h-4 w-4" />
                  )}
                  {loading ? "Signing in..." : "Sign in"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setMode("setup")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  First time? <span className="text-primary font-medium">Setup Super Admin</span>
                </button>
              </div>
            </CardContent>
          </Card>
        ) : (
          <Card className="shadow-xl border-0 bg-card/80 backdrop-blur">
            <CardHeader className="text-center">
              <CardTitle className="text-xl">Initial Setup</CardTitle>
              <CardDescription>
                Create the Super Admin account to get started
              </CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSetup} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Full Name</Label>
                  <Input id="name" name="name" placeholder="John Doe" required />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <Input
                    id="email"
                    name="email"
                    type="email"
                    placeholder="admin@company.com"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="username">Username</Label>
                  <Input
                    id="username"
                    name="username"
                    placeholder="superadmin"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <Input
                    id="password"
                    name="password"
                    type="password"
                    placeholder="Min 6 characters"
                    required
                  />
                </div>

                {error && (
                  <div className="rounded-lg bg-destructive/10 text-destructive text-sm p-3">
                    {error}
                  </div>
                )}

                <Button type="submit" className="w-full" disabled={loading}>
                  {loading ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <UserPlus className="h-4 w-4" />
                  )}
                  {loading ? "Creating..." : "Create Super Admin"}
                </Button>
              </form>

              <div className="mt-6 text-center">
                <button
                  onClick={() => setMode("login")}
                  className="text-sm text-muted-foreground hover:text-foreground transition-colors"
                >
                  Already set up? <span className="text-primary font-medium">Sign in</span>
                </button>
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}