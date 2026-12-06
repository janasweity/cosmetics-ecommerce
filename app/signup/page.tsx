"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "@/lib/auth-context";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";

function safeReturnTo(value: string | null): string | null {
  if (!value) return null;
  if (!value.startsWith("/") || value.startsWith("//")) return null;
  return value;
}

export default function SignupPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState<{ name?: string; email?: string; password?: string; general?: string }>({});
  const [loading, setLoading] = useState(false);
  const { signup } = useAuth();
  const router = useRouter();
  const searchParams = useSearchParams();
  const returnTo = safeReturnTo(searchParams.get("returnTo"));
  const loginHref = returnTo ? `/login?returnTo=${encodeURIComponent(returnTo)}` : "/login";

  const validate = () => {
    const errs: any = {};
    if (!name.trim()) errs.name = "İsim gereklidir";
    if (!email.trim()) errs.email = "E-posta gereklidir";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Geçersiz e-posta";
    if (password.length < 6) errs.password = "Şifre en az 6 karakter olmalı";
    setErrors(errs);
    return Object.keys(errs).length === 0;
  };

const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    const success = await signup(name, email, password);
    setLoading(false);

    if (success) {
      alert("Hesap başarıyla oluşturuldu! Lütfen giriş yapın.");

      router.push(loginHref);
    } else {
      setErrors({ general: "Hesap oluşturulamadı. Bu e-posta zaten kullanılıyor olabilir." });
    }
  };
  return (
    <div className="min-h-screen flex items-center justify-center py-12 px-4 bg-[#fafafa]">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold text-black">Hesap Oluştur</h1>
          <p className="text-gray-500 mt-2">Bugün GLAMOUR'a katılın</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white p-8 rounded-2xl border border-gray-100 shadow-sm space-y-5">
          {errors.general && <div className="text-red-500 text-sm text-center">{errors.general}</div>}

          <Input label="Ad Soyad" placeholder="Ahmet Yılmaz" value={name} onChange={(e) => setName(e.target.value)} error={errors.name} />

          <Input label="E-posta Adresi" type="email" placeholder="ornek@eposta.com" value={email} onChange={(e) => setEmail(e.target.value)} error={errors.email} />

          <Input label="Şifre" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} error={errors.password} />

          <Button type="submit" fullWidth size="lg" loading={loading} className="bg-black hover:bg-gray-800 text-white">
            Kaydol
          </Button>

          <p className="text-center text-sm text-gray-500">
            Zaten hesabınız var mı? <Link href={loginHref} className="text-black font-semibold hover:underline">Giriş yapın</Link>
          </p>
        </form>
      </div>
    </div>
  );
}