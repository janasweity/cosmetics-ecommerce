"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

function safeReturnTo(value: string | null): string | null {
  if (!value) return null;
  // Only allow same-origin paths to prevent open redirects.
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

// ============================================
// Login Page - Updated with Static Admin Access
// ============================================

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  
  // Added setUser to handle manual state updates if needed
  const { login, setUser } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));

  const validate = () => {
    const errs: { email?: string; password?: string } = {};
    if (!email.trim()) errs.email = "E-posta gereklidir";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Geçerli bir e-posta girin";
    if (!password.trim()) errs.password = "Şifre gereklidir";
    else if (password.length < 6) errs.password = "Şifre en az 6 karakter olmalı";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;
    setLoading(true);

    // Handle authentication via API
    try {
      const user = await login(email, password);
      if (user) {
        if (user.role === "admin") {
          router.push("/admin");
        } else if (returnTo) {
          router.push(returnTo);
        } else {
          router.push("/");
        }
      } else {
        setErrors({ general: "Geçersiz e-posta veya şifre" });
      }
    } catch (err) {
      setErrors({ general: "Bir şeyler ters gitti." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[80vh] flex items-center justify-center px-4">
      <div className="max-w-md w-full space-y-8 bg-white p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-gray-900">Tekrar Hoş Geldiniz</h2>
          <p className="mt-2 text-gray-600">Giriş yapmak için lütfen bilgilerinizi girin</p>
        </div>

        <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
          {errors.general && (
            <div className="p-3 text-sm text-red-600 bg-red-50 rounded-lg border border-red-100">
              {errors.general}
            </div>
          )}
          
          <div className="space-y-4">
            <Input
              label="E-posta Adresi"
              type="email"
              placeholder="admin@glamour.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              error={errors.email}
              required
            />
            <Input
              label="Şifre"
              type="password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              error={errors.password}
              required
            />
          </div>

          <Button
            type="submit"
            fullWidth
            loading={loading}
            className="bg-black text-white hover:bg-gray-800"
          >
            Giriş Yap
          </Button>

          <p className="text-center text-sm text-gray-600">
            Hesabınız yok mu?{" "}
            <Link
              href={returnTo ? `/signup?returnTo=${encodeURIComponent(returnTo)}` : "/signup"}
              className="font-medium text-primary hover:underline"
            >
              Ücretsiz hesap oluşturun
            </Link>
          </p>
        </form>
      </div>
    </div>
  );
}