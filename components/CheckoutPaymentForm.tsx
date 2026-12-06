"use client";

import { useState } from "react";
import { Info } from "lucide-react";
import { formatCurrency } from "@/lib/formatCurrency";

// ============================================================
// CheckoutPaymentForm
// Self-contained checkout payment form with client-side
// validation, real-time feedback, and Turkish UI strings.
// ============================================================

type FieldName = "name" | "number" | "expiry" | "cvv";

interface PaymentValues {
  name: string;
  number: string;
  expiry: string;
  cvv: string;
}

interface CheckoutPaymentFormProps {
  /** Sipariş ara toplamı (₺). Toplam = ara toplam + kargo (ücretsiz). */
  subtotal?: number;
  /** Geçerli form gönderildiğinde çağrılır. */
  onSubmit?: (values: PaymentValues) => void;
  /** "Sepete Dön" bağlantısına tıklandığında çağrılır. */
  onBack?: () => void;
}

// ---- Yardımcılar ------------------------------------------------

/** Fiyatları Türkçe yerel biçiminde gösterir: 37.500,00 ₺ */
const formatTRY = (amount: number): string => formatCurrency(amount);

// ---- Biçimlendiriciler -----------------------------------------

/** Yalnızca rakam; her 4 hanede bir boşluk (1234 5678 9012 3456). */
function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 16);
  return digits.replace(/(.{4})/g, "$1 ").trim();
}

/** AA/YY maskesi; ay yazıldıktan sonra otomatik "/" ekler. */
function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/** Yalnızca rakam, en fazla 4 hane. */
function formatCvv(raw: string): string {
  return raw.replace(/\D/g, "").slice(0, 4);
}

// ---- Doğrulayıcılar --------------------------------------------

function validateField(field: FieldName, values: PaymentValues): string {
  switch (field) {
    case "name": {
      if (!values.name.trim()) return "Kart üzerindeki ismi giriniz.";
      return "";
    }
    case "number": {
      const digits = values.number.replace(/\D/g, "");
      if (digits.length < 13 || digits.length > 19) {
        return "Kart numarası 13–19 rakam olmalıdır";
      }
      return "";
    }
    case "expiry": {
      if (!values.expiry.trim()) return "Geçerli bir tarih giriniz (AA/YY).";
      // AA/YY veya AA/YYYY biçimini ayrıştır.
      const match = values.expiry.match(/^(\d{1,2})\/(\d{2}|\d{4})$/);
      if (!match) return "Geçerli bir tarih giriniz (AA/YY).";
      const month = Number(match[1]);
      const year =
        match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2]);
      if (month < 1 || month > 12) {
        return "Geçerli bir tarih giriniz (AA/YY).";
      }
      // Son kullanma ay/yılı içinde bulunulan ay/yıldan önceyse kartın
      // süresi dolmuştur.
      const now = new Date();
      const currentYear = now.getFullYear();
      const currentMonth = now.getMonth() + 1;
      if (year < currentYear || (year === currentYear && month < currentMonth)) {
        return "Kartın süresi dolmuş";
      }
      return "";
    }
    case "cvv": {
      const digits = values.cvv.replace(/\D/g, "");
      if (digits.length < 3 || digits.length > 4) {
        return "CVV 3–4 rakam olmalıdır";
      }
      return "";
    }
  }
}

function validateAll(values: PaymentValues): Record<FieldName, string> {
  return {
    name: validateField("name", values),
    number: validateField("number", values),
    expiry: validateField("expiry", values),
    cvv: validateField("cvv", values),
  };
}

// ---- Bileşen ----------------------------------------------------

const FIELD_FORMATTERS: Record<FieldName, (raw: string) => string> = {
  name: (raw) => raw,
  number: formatCardNumber,
  expiry: formatExpiry,
  cvv: formatCvv,
};

export default function CheckoutPaymentForm({
  subtotal = 37500,
  onSubmit,
  onBack,
}: CheckoutPaymentFormProps) {
  const [values, setValues] = useState<PaymentValues>({
    name: "",
    number: "",
    expiry: "",
    cvv: "",
  });
  const [errors, setErrors] = useState<Partial<Record<FieldName, string>>>({});
  const [touched, setTouched] = useState<Partial<Record<FieldName, boolean>>>(
    {}
  );
  const [submitted, setSubmitted] = useState(false);

  const shipping = 0;
  const total = subtotal + shipping;

  const handleChange = (field: FieldName) => (raw: string) => {
    const next = { ...values, [field]: FIELD_FORMATTERS[field](raw) };
    setValues(next);
    // Dokunulmuş bir alan değiştikçe yeniden doğrula; geçerli olunca
    // hata kendiliğinden temizlenir.
    if (touched[field] || submitted) {
      setErrors((prev) => ({ ...prev, [field]: validateField(field, next) }));
    }
  };

  const handleBlur = (field: FieldName) => () => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    setErrors((prev) => ({ ...prev, [field]: validateField(field, values) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
    setTouched({ name: true, number: true, expiry: true, cvv: true });
    const nextErrors = validateAll(values);
    setErrors(nextErrors);
    const hasError = Object.values(nextErrors).some(Boolean);
    if (hasError) return;
    onSubmit?.(values);
  };

  const hasAnyError = Object.values(errors).some(Boolean);
  const showGlobalError = submitted && hasAnyError;

  const fieldClass = (field: FieldName) =>
    [
      "w-full rounded-xl border bg-white px-4 py-3 text-gray-900 placeholder:text-gray-400",
      "transition focus:outline-none focus:ring-2",
      errors[field]
        ? "border-red-400 focus:border-red-400 focus:ring-red-300"
        : "border-gray-300 focus:border-violet-500 focus:ring-violet-200",
    ].join(" ");

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="mx-auto grid max-w-6xl grid-cols-1 gap-6 px-4 py-8 lg:grid-cols-3 lg:items-start"
    >
      {/* Sol — Ödeme Formu */}
      <section className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8 lg:col-span-2">
        <h2 className="text-xl font-semibold text-gray-900">Ödeme Bilgileri</h2>

        <div className="mt-6 space-y-5">
          {/* Kart Üzerindeki İsim */}
          <div>
            <label
              htmlFor="cc-name"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Kart Üzerindeki İsim
            </label>
            <input
              id="cc-name"
              name="cc-name"
              type="text"
              autoComplete="cc-name"
              value={values.name}
              onChange={(e) => handleChange("name")(e.target.value)}
              onBlur={handleBlur("name")}
              aria-invalid={errors.name ? true : undefined}
              aria-describedby={errors.name ? "cc-name-error" : undefined}
              placeholder="Ahmet Yılmaz"
              className={fieldClass("name")}
            />
            {errors.name && (
              <p id="cc-name-error" role="alert" className="mt-1.5 text-sm text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          {/* Kart Numarası */}
          <div>
            <label
              htmlFor="cc-number"
              className="mb-1.5 block text-sm font-medium text-gray-700"
            >
              Kart Numarası
            </label>
            <input
              id="cc-number"
              name="cc-number"
              type="text"
              inputMode="numeric"
              autoComplete="cc-number"
              value={values.number}
              onChange={(e) => handleChange("number")(e.target.value)}
              onBlur={handleBlur("number")}
              aria-invalid={errors.number ? true : undefined}
              aria-describedby={errors.number ? "cc-number-error" : undefined}
              placeholder="1234 5678 9012 3456"
              maxLength={19}
              className={fieldClass("number")}
            />
            {errors.number && (
              <p id="cc-number-error" role="alert" className="mt-1.5 text-sm text-red-600">
                {errors.number}
              </p>
            )}
          </div>

          {/* Son Kullanma + CVV */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="cc-expiry"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                Son Kullanma
              </label>
              <input
                id="cc-expiry"
                name="cc-expiry"
                type="text"
                inputMode="numeric"
                autoComplete="cc-exp"
                value={values.expiry}
                onChange={(e) => handleChange("expiry")(e.target.value)}
                onBlur={handleBlur("expiry")}
                aria-invalid={errors.expiry ? true : undefined}
                aria-describedby={errors.expiry ? "cc-expiry-error" : undefined}
                placeholder="AA/YY"
                maxLength={5}
                className={fieldClass("expiry")}
              />
              {errors.expiry && (
                <p id="cc-expiry-error" role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.expiry}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="cc-cvv"
                className="mb-1.5 block text-sm font-medium text-gray-700"
              >
                CVV
              </label>
              <input
                id="cc-cvv"
                name="cc-cvv"
                type="text"
                inputMode="numeric"
                autoComplete="cc-csc"
                value={values.cvv}
                onChange={(e) => handleChange("cvv")(e.target.value)}
                onBlur={handleBlur("cvv")}
                aria-invalid={errors.cvv ? true : undefined}
                aria-describedby={errors.cvv ? "cc-cvv-error" : undefined}
                placeholder="123"
                maxLength={4}
                className={fieldClass("cvv")}
              />
              {errors.cvv && (
                <p id="cc-cvv-error" role="alert" className="mt-1.5 text-sm text-red-600">
                  {errors.cvv}
                </p>
              )}
            </div>
          </div>
        </div>

        {/* Demo bilgi bandı */}
        <div className="mt-6 flex items-start gap-2 rounded-xl bg-amber-50 px-4 py-3 text-sm text-amber-800">
          <Info className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
          <span>
            Bu bir demo ödeme formudur. Gerçek bir tahsilat yapılmaz.
          </span>
        </div>
      </section>

      {/* Sağ — Sipariş Özeti */}
      <aside className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm lg:col-span-1">
        <h2 className="text-lg font-semibold text-gray-900">Sipariş Özeti</h2>

        <dl className="mt-4 space-y-3 text-sm">
          <div className="flex items-center justify-between">
            <dt className="text-gray-600">Ara Toplam</dt>
            <dd className="text-gray-900">{formatTRY(subtotal)}</dd>
          </div>
          <div className="flex items-center justify-between">
            <dt className="text-gray-600">Kargo</dt>
            <dd className="font-medium text-emerald-600">Ücretsiz</dd>
          </div>
        </dl>

        <div className="my-4 border-t border-gray-200" />

        <div className="flex items-center justify-between">
          <span className="text-base font-semibold text-gray-900">Toplam</span>
          <span className="text-lg font-bold text-gray-900">
            {formatTRY(total)}
          </span>
        </div>

        {/* Genel hata kutusu */}
        {showGlobalError && (
          <div
            role="alert"
            className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            Lütfen kart bilgilerini kontrol edin.
          </div>
        )}

        <button
          type="submit"
          className="mt-5 w-full rounded-xl bg-violet-600 px-4 py-3 text-center font-semibold text-white transition hover:bg-violet-700 focus:outline-none focus:ring-2 focus:ring-violet-300"
        >
          Ödemeyi Tamamla — {formatTRY(total)}
        </button>

        <button
          type="button"
          onClick={onBack}
          className="mt-3 w-full rounded-xl px-4 py-2.5 text-center text-sm font-medium text-gray-600 transition hover:text-gray-900"
        >
          ← Sepete Dön
        </button>
      </aside>
    </form>
  );
}
