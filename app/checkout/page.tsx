"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useRouter } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { useAuth } from "@/lib/auth-context";
import Input from "@/components/ui/Input";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/lib/formatCurrency";
import { getEffectivePrice } from "@/lib/discount";

// ============================================
// Checkout Page
// ============================================

type CardField = "number" | "expiry" | "cvv";

// ---- Ödeme alanı doğrulayıcıları --------------------------------

/** Kart numarası: rakam dışı karakterleri at, 13–19 hane olmalı. */
function validateCardNumber(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 13 || digits.length > 19) {
    return "Kart numarası 13–19 rakam olmalıdır";
  }
  return "";
}

/** Son kullanma: AA/YY veya AA/YYYY; içinde bulunulan ay/yıldan önceyse dolmuş. */
function validateExpiry(value: string): string {
  const match = value.match(/^(\d{1,2})\/(\d{2}|\d{4})$/);
  if (!match) return "";
  const month = Number(match[1]);
  const year =
    match[2].length === 2 ? 2000 + Number(match[2]) : Number(match[2]);
  if (month < 1 || month > 12) return "";
  const now = new Date();
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return "Kartın süresi dolmuş";
  }
  return "";
}

/** CVV: rakam dışı karakterleri at, 3–4 hane olmalı. */
function validateCvv(value: string): string {
  const digits = value.replace(/\D/g, "");
  if (digits.length < 3 || digits.length > 4) {
    return "CVV 3–4 rakam olmalıdır";
  }
  return "";
}

const cardValidators: Record<CardField, (value: string) => string> = {
  number: validateCardNumber,
  expiry: validateExpiry,
  cvv: validateCvv,
};

export default function CheckoutPage() {
  const { items, total, itemCount, clearCart } = useCart();
  const { user, isAuthenticated, loading: authLoading } = useAuth();
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [card, setCard] = useState<Record<CardField, string>>({
    number: "",
    expiry: "",
    cvv: "",
  });
  const [cardErrors, setCardErrors] = useState<Partial<Record<CardField, string>>>(
    {}
  );

  const handleCardChange =
    (field: CardField) => (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      setCard((prev) => ({ ...prev, [field]: value }));
      // Hatalı bir alan düzeltildikçe mesaj kendiliğinden temizlensin.
      setCardErrors((prev) =>
        prev[field] ? { ...prev, [field]: cardValidators[field](value) } : prev
      );
    };

  const handleCardBlur =
    (field: CardField) => (e: React.FocusEvent<HTMLInputElement>) => {
      setCardErrors((prev) => ({
        ...prev,
        [field]: cardValidators[field](e.target.value),
      }));
    };

  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      router.replace("/login?returnTo=/checkout");
    }
  }, [authLoading, isAuthenticated, router]);

  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-text-muted text-sm">Yönlendiriliyor...</p>
      </div>
    );
  }

  const shipping = total >= 50 ? 0 : 5.99;
  const tax = total * 0.08;
  const grandTotal = total + shipping + tax;

  const handlePlaceOrder = async (e: React.FormEvent) => {
    e.preventDefault();

    // Gönderimde tüm ödeme alanlarını doğrula; hata varsa engelle.
    const nextErrors: Partial<Record<CardField, string>> = {
      number: validateCardNumber(card.number),
      expiry: validateExpiry(card.expiry),
      cvv: validateCvv(card.cvv),
    };
    setCardErrors(nextErrors);
    if (Object.values(nextErrors).some(Boolean)) return;

    setLoading(true);

    try {
      const orderItems = items.map(i => ({ id: i.product.id, name: i.product.name, qty: i.quantity, image: i.product.image, price: getEffectivePrice(i.product) }));
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: user ? user.name : "Guest",
          customerEmail: user ? user.email : "",
          totalAmount: grandTotal,
          items: orderItems
        })
      });
      const data = await res.json();
      if (data.success) {
        clearCart();
        router.push(`/order-success/${data.data.id}`);
        return;
      }
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (items.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center py-20 px-4">
          <h2 className="font-display text-2xl font-bold text-text mb-3">Sepetiniz boş</h2>
          <p className="text-text-muted mb-8">Ödeme yapmadan önce sepetinize ürün ekleyin.</p>
          <Link href="/products">
            <Button size="lg">Ürünlere Göz At</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-secondary via-bg to-rose-light py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-text text-center">Ödeme</h1>
          <p className="text-center text-text-muted mt-2">{itemCount} ürün • {formatCurrency(total)}</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <form onSubmit={handlePlaceOrder}>
          <div className="grid lg:grid-cols-3 gap-10">
            {/* Form */}
            <div className="lg:col-span-2 space-y-8">
              {/* Shipping Info */}
              <div className="bg-bg-card rounded-2xl border border-border-light p-6 md:p-8">
                <h2 className="font-display text-xl font-semibold text-text mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary text-white text-sm flex items-center justify-center">1</span>
                  Teslimat Bilgileri
                </h2>
                <div className="grid md:grid-cols-2 gap-4">
                  <Input label="Ad" placeholder="Ahmet" required />
                  <Input label="Soyad" placeholder="Yılmaz" required />
                  <div className="md:col-span-2">
                    <Input label="E-posta" type="email" placeholder="ornek@eposta.com" required />
                  </div>
                  <div className="md:col-span-2">
                    <Input label="Adres" placeholder="Atatürk Cad. No: 12" required />
                  </div>
                  <Input label="Şehir" placeholder="İstanbul" required />
                  <Input label="Posta Kodu" placeholder="34000" required />
                  <Input label="Telefon" type="tel" placeholder="+90 (555) 123 4567" />
                </div>
              </div>

              {/* Payment Info */}
              <div className="bg-bg-card rounded-2xl border border-border-light p-6 md:p-8">
                <h2 className="font-display text-xl font-semibold text-text mb-6 flex items-center gap-2">
                  <span className="w-8 h-8 rounded-full bg-primary text-white text-sm flex items-center justify-center">2</span>
                  Ödeme Bilgileri
                </h2>
                <div className="space-y-4">
                  <Input
                    label="Kart Numarası"
                    placeholder="4242 4242 4242 4242"
                    inputMode="numeric"
                    value={card.number}
                    onChange={handleCardChange("number")}
                    onBlur={handleCardBlur("number")}
                    error={cardErrors.number}
                    required
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <Input
                      label="Son Kullanma Tarihi"
                      placeholder="AA/YY"
                      inputMode="numeric"
                      value={card.expiry}
                      onChange={handleCardChange("expiry")}
                      onBlur={handleCardBlur("expiry")}
                      error={cardErrors.expiry}
                      required
                    />
                    <Input
                      label="CVV"
                      placeholder="123"
                      inputMode="numeric"
                      value={card.cvv}
                      onChange={handleCardChange("cvv")}
                      onBlur={handleCardBlur("cvv")}
                      error={cardErrors.cvv}
                      required
                    />
                  </div>
                  <Input label="Kart Üzerindeki İsim" placeholder="Ahmet Yılmaz" required />
                </div>
              </div>
            </div>

            {/* Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-bg-card rounded-2xl border border-border-light p-6 sticky top-24">
                <h3 className="font-display text-xl font-semibold text-text mb-6">Sipariş Özeti</h3>

                {/* Items Preview */}
                <div className="space-y-3 mb-6">
                  {items.map(({ product, quantity }) => (
                    <div key={product.id} className="flex items-center gap-3">
                      <ProductImage src={product.image} alt={product.name} className="w-12 h-12 rounded-lg object-cover" />
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-text truncate">{product.name}</p>
                        <p className="text-xs text-text-muted">Adet: {quantity}</p>
                      </div>
                      <p className="text-sm font-medium text-text">{formatCurrency(getEffectivePrice(product) * quantity)}</p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border-light pt-4 space-y-2 text-sm">
                  <div className="flex justify-between text-text-light">
                    <span>Ara Toplam</span>
                    <span>{formatCurrency(total)}</span>
                  </div>
                  <div className="flex justify-between text-text-light">
                    <span>Kargo</span>
                    <span className={shipping === 0 ? "text-success font-medium" : ""}>
                      {shipping === 0 ? "Ücretsiz" : formatCurrency(shipping)}
                    </span>
                  </div>
                  <div className="flex justify-between text-text-light">
                    <span>Vergi</span>
                    <span>{formatCurrency(tax)}</span>
                  </div>
                  <div className="border-t border-border-light pt-2">
                    <div className="flex justify-between text-lg font-bold text-text">
                      <span>Toplam</span>
                      <span>{formatCurrency(grandTotal)}</span>
                    </div>
                  </div>
                </div>

                <Button type="submit" fullWidth size="lg" loading={loading} className="mt-6">
                  Siparişi Tamamla
                </Button>

                <p className="text-xs text-text-muted text-center mt-4">
                  🔒 Ödeme bilgileriniz güvenli ve şifrelidir
                </p>
              </div>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
