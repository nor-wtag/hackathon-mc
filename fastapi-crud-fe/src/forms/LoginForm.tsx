import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import api from "../api";
import type { AuthResponse, MeResponse } from "../types";
import { useNavigate } from "react-router-dom";

export default function LoginPage() {
  const [mode, setMode] = useState<"login" | "register">("login");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const nav = useNavigate();

  function toErrorMessage(err: any): string {
    const detail =
      err?.response?.data?.detail ?? err?.message ?? err?.toString?.();
    if (Array.isArray(detail))
      return detail.map((d: any) => d?.msg ?? JSON.stringify(d)).join("; ");
    if (typeof detail === "object" && detail !== null)
      return detail?.msg ?? JSON.stringify(detail);
    return String(detail || "Request failed");
  }

  async function afterLogin(token: string) {
    localStorage.setItem("access_token", token);
    const me = await api.get<MeResponse>("/dashboard");
    const role = String(me.data.role).toLowerCase();
    localStorage.setItem("role", role);
    localStorage.setItem("user_id", String(me.data.id));
    localStorage.setItem("username", me.data.username);
    nav("/dashboard", { replace: true });
  }

  async function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const { data } = await api.post<AuthResponse>(
        "/login",
        { username, password },
        { headers: { "Content-Type": "application/json" } }
      );
      await afterLogin(data.access_token);
    } catch (err: any) {
      setError(toErrorMessage(err));
      localStorage.clear();
    } finally {
      setLoading(false);
    }
  }

  async function handleRegister(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      // Role defaults to USER on the backend
      await api.post(
        "/register",
        { username, email, password },
        { headers: { "Content-Type": "application/json" } }
      );
      // Auto-login after successful registration
      const { data } = await api.post<AuthResponse>(
        "/login",
        { username, password },
        { headers: { "Content-Type": "application/json" } }
      );
      await afterLogin(data.access_token);
    } catch (err: any) {
      setError(toErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen w-full grid place-items-center bg-gray-50 p-4">
      <Card className="w-full max-w-sm shadow-lg">
        <CardHeader className="text-center border-b">
          <CardTitle className="text-xl font-semibold">
            {mode === "login" ? "Sign in to Dashboard" : "Create your account"}
          </CardTitle>
        </CardHeader>

        <form onSubmit={mode === "login" ? handleLogin : handleRegister}>
          <CardContent className="space-y-4 mt-4">
            <div className="space-y-2">
              <Label htmlFor="username">Username</Label>
              <Input
                id="username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {mode === "register" && (
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>
            )}

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {error && (
              <p className="text-red-600 text-sm text-center">{error}</p>
            )}

            <p className="text-xs text-center text-muted-foreground">
              {mode === "login" ? (
                <>
                  Don&apos;t have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("register")}
                    className="underline underline-offset-4"
                  >
                    Create one
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    type="button"
                    onClick={() => setMode("login")}
                    className="underline underline-offset-4"
                  >
                    Sign in
                  </button>
                </>
              )}
            </p>
          </CardContent>

          <CardFooter>
            <Button type="submit" className="w-full" disabled={loading}>
              {loading
                ? mode === "login"
                  ? "Signing in..."
                  : "Creating..."
                : mode === "login"
                ? "Sign in"
                : "Create account"}
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
