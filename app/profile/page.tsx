"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useAuth } from "@/lib/auth-context";
import { useWishlist } from "@/lib/wishlist-context";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import { formatCurrency } from "@/lib/formatCurrency";

// ============================================
// Profile Page Overhaul
// ============================================

export default function ProfilePage() {
  const { user, isAuthenticated, logout, updateProfile } = useAuth();
  const { itemCount: wishlistCount } = useWishlist();
  const [orders, setOrders] = useState<any[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const router = useRouter();


  // Form State
  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: ""
  });

  // Sync form data when user changes or modal opens
  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        phone: user.phone || "",
        address: user.address || ""
      });
    }
  }, [user, isModalOpen]);

  // Fetch Order History
  useEffect(() => {
    if (isAuthenticated && user?.email) {
      async function fetchOrders() {
        try {
          const res = await fetch(`/api/orders?email=${encodeURIComponent(user!.email!)}`);
          const data = await res.json();
          if (data.success) {
            setOrders(data.data);
          }
        } catch (error) {
          console.error("Failed to fetch orders:", error);
        } finally {
          setLoadingOrders(false);
        }
      }
      fetchOrders();
    }
  }, [isAuthenticated, user?.email]);

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-bg">
        <div className="text-center py-20 px-4 animate-fade-in">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center text-primary-dark">
            <svg className="w-12 h-12" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="font-display text-3xl font-bold text-text mb-4">Deneyiminizi Yükseltin</h2>
          <p className="text-text-muted mb-8 max-w-sm mx-auto">
            Lüks profilinizi görüntülemek, özel siparişlerinizi takip etmek ve güzellik istek listenizi yönetmek için lütfen giriş yapın.
          </p>
          <Link href="/login">
            <Button size="lg" className="px-10">Giriş Yap</Button>
          </Link>
        </div>
      </div>
    );
  }

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setErrorMessage(null);

    try {
      const res = await fetch("/api/auth/profile", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: user.email,
          ...formData
        })
      });

      const data = await res.json();
      if (data.success) {
        updateProfile(data.user);
        setIsModalOpen(false);
      } else {
        setErrorMessage(data.error || "Profil güncellenemedi");
      }
    } catch (error) {
      console.error("Update error:", error);
      setErrorMessage("Profil güncellenirken bir hata oluştu. Lütfen tekrar deneyin.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const getInitials = (name: string) => {
    return name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  return (
    <div className="min-h-screen bg-bg">
      {/* ===== PREMIUM HEADER ===== */}
      <div className="relative h-64 bg-gradient-to-br from-secondary via-nude to-rose-light">
        <div className="absolute inset-0 bg-black/5" />
        <div className="max-w-7xl mx-auto px-4 h-full flex flex-col justify-end pb-12">
          <div className="flex flex-col md:flex-row items-center md:items-end gap-6 translate-y-16 md:translate-y-20">
            {/* Avatar Section */}
            <div className="relative group">
              <div className="w-32 h-32 md:w-40 md:h-40 rounded-full border-4 border-white shadow-2xl bg-gradient-to-br from-primary to-gold flex items-center justify-center text-white text-4xl md:text-5xl font-display font-bold relative overflow-hidden">
                {user.avatar ? (
                  <img src={user.avatar} alt={user.name} className="w-full h-full object-cover" />
                ) : (
                  <span>{getInitials(user.name || "User")}</span>
                )}
                
                {/* Edit Overlay */}
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center cursor-pointer">
                  <svg className="w-6 h-6 text-white mb-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  <span className="text-[10px] text-white font-medium uppercase tracking-widest">Düzenle</span>
                </div>
              </div>
            </div>

            <div className="text-center md:text-left mb-4">
              <h1 className="font-display text-4xl font-bold text-text mb-1">{user.name}</h1>
              <p className="text-text-light font-medium tracking-wide flex items-center justify-center md:justify-start gap-2">
                <span className="w-2 h-2 rounded-full bg-primary" />
                {user.email}
              </p>
            </div>

            <div className="md:ml-auto mb-4 flex gap-3">
              <Button
                onClick={() => setIsModalOpen(true)}
                variant="outline"
                className="rounded-full border-error/30 text-error hover:bg-error hover:text-white transition-all px-6 flex items-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                Profili Düzenle
              </Button>
              <Button onClick={handleLogout} variant="outline" className="rounded-full border-error/30 text-error hover:bg-error hover:text-white transition-all px-6">
                Çıkış Yap
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* ===== GRID CONTENT ===== */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-32 md:pt-40 pb-20">
        <div className="grid lg:grid-cols-3 gap-8">
          
          {/* Left Col: Personal Information */}
          <div className="lg:col-span-1 space-y-8">
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-border-light hover:shadow-md transition-shadow">
              <h2 className="font-display text-2xl font-bold text-text mb-8 flex items-center gap-3">
                <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                Kimlik
              </h2>
              
              
              <div className="space-y-6">
                {[
                  { label: "Ad Soyad", value: user.name, icon: "M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" },
                  { label: "E-posta Adresi", value: user.email, icon: "M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" },
                  { label: "Telefon Numarası", value: user.phone, icon: "M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" },
                  { label: "Teslimat Adresi", value: user.address, icon: "M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z M15 11a3 3 0 11-6 0 3 3 0 016 0z" },
                ].map((field) => (
                  <div key={field.label} className="group">
                    <div className="flex items-start gap-4">
                      <div className="w-10 h-10 rounded-xl bg-secondary/30 flex items-center justify-center text-primary-dark group-hover:bg-primary group-hover:text-white transition-all">
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d={field.icon} />
                        </svg>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest mb-0.5">{field.label}</p>
                        {field.value ? (
                          <p className="text-sm text-text font-medium">{field.value}</p>
                        ) : (
                          <button
                            onClick={() => setIsModalOpen(true)}
                            className="text-sm text-primary font-bold hover:underline flex items-center gap-1 cursor-pointer"
                          >
                            Şimdi Ekle
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-gradient-to-br from-primary to-primary-dark rounded-3xl p-8 text-white shadow-lg overflow-hidden relative">
              <div className="relative z-10">
                <h3 className="font-display text-xl font-bold mb-2 text-white">Topluluğa Katılın</h3>
                <p className="text-white/80 text-sm mb-6">Özel ödüller, yeni koleksiyonlara erken erişim ve uzmanlardan güzellik ipuçları kazanın.</p>
                <button className="px-6 py-2 bg-white text-primary-dark rounded-full text-xs font-bold hover:bg-white/90 transition-all shadow-md">
                  Ayrıcalıkları Görüntüle
                </button>
              </div>
              <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full translate-x-1/2 -translate-y-1/2" />
              <div className="absolute bottom-0 left-0 w-16 h-16 bg-white/5 rounded-full -translate-x-1/2 translate-y-1/2" />
            </div>
          </div>

          {/* Right Col: Order History & Saved Items */}
          <div className="lg:col-span-2 space-y-8">
            {/* Quick Stats */}
            <div className="grid grid-cols-2 gap-4">
              {[
                { label: "Siparişler", value: orders.length, icon: "📦" },
                { label: "İstek Listesi", value: wishlistCount, icon: "❤️" },
              ].map((stat) => (
                <div key={stat.label} className="bg-white rounded-2xl p-5 border border-border-light flex flex-col items-center justify-center text-center hover-lift min-h-[120px]">
                  <span className="text-2xl mb-2 flex items-center justify-center">{stat.icon}</span>
                  <p className="text-2xl font-display font-bold text-text mb-0.5 lining-nums tabular-nums">
                    {stat.value}
                  </p>
                  <p className="text-[10px] font-bold text-text-muted uppercase tracking-widest">{stat.label}</p>
                </div>
              ))}
            </div>

            {/* Order History */}
            <div className="bg-white rounded-3xl p-8 shadow-sm border border-border-light">
              <div className="flex items-center justify-between mb-8">
                <h2 className="font-display text-2xl font-bold text-text flex items-center gap-3">
                  <svg className="w-6 h-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
                  </svg>
                  Sipariş Geçmişi
                </h2>
                <Link href="/orders" className="text-xs font-bold text-primary hover:underline uppercase tracking-widest">
                  Tümünü Gör
                </Link>
              </div>

              {loadingOrders ? (
                <div className="space-y-4">
                  {[1, 2, 3].map((i) => (
                    <div key={i} className="h-20 bg-secondary/10 animate-pulse rounded-2xl" />
                  ))}
                </div>
              ) : orders.length > 0 ? (
                <div className="space-y-4">
                  {orders.slice(0, 3).map((order) => (
                    <div key={order.id} className="flex items-center gap-4 p-4 rounded-2xl border border-border-light hover:bg-bg transition-colors group">
                      <div className="w-12 h-12 rounded-xl bg-secondary/40 flex items-center justify-center text-primary-dark font-bold text-xs">
                        #{order.id}
                      </div>
                      <div className="flex-1">
                        <p className="text-sm font-bold text-text">Sipariş verildi</p>
                        <p className="text-xs text-text-muted">{new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-bold text-text">{formatCurrency(order.totalAmount)}</p>
                        <span className="text-[10px] px-2 py-0.5 rounded-full bg-success/10 text-success font-bold uppercase tracking-tighter">
                          {order.status}
                        </span>
                      </div>
                      <svg className="w-5 h-5 text-text-muted group-hover:text-primary transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                      </svg>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-12 px-4 bg-secondary/5 rounded-2xl border border-dashed border-border">
                  <p className="text-text-muted text-sm italic">Henüz hiç sipariş vermediniz.</p>
                  <Link href="/products" className="inline-block mt-4 text-xs font-bold text-primary uppercase tracking-widest hover:underline">
                    Alışverişe Başla
                  </Link>
                </div>
              )}
            </div>

            {/* Saved Items / Promo */}
            <div className="bg-bg-card rounded-3xl border border-border-light overflow-hidden">
              <div className="grid md:grid-cols-2">
                <div className="p-8 flex flex-col justify-center">
                  <span className="text-rose font-bold text-[10px] uppercase tracking-[0.2em] mb-2">Size Özel</span>
                  <h3 className="font-display text-2xl font-bold text-text mb-4">Yaz Işıltısı Seti</h3>
                  <p className="text-text-light text-sm mb-6">Sınırlı sayıdaki yeni koleksiyonumuz erken erişim üyeleri için artık mevcut.</p>
                  <Link href="/products">
                    <Button variant="outline" className="rounded-full px-8">Koleksiyona Göz At</Button>
                  </Link>
                </div>
                <div className="h-64 md:h-auto overflow-hidden">
                  <img
                    src="https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=600&q=80"
                    alt="Promo"
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>
              </div>
            </div>

          </div>
        </div>
      </div>

      {/* ===== EDIT PROFILE MODAL ===== */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center px-4">
          <div 
            className="absolute inset-0 bg-text/40 backdrop-blur-sm animate-fade-in" 
            onClick={() => setIsModalOpen(false)}
          />
          <div className="relative w-full max-w-lg bg-white rounded-[2rem] shadow-2xl p-8 md:p-10 animate-slide-up overflow-hidden">
            <button 
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 p-2 rounded-full hover:bg-secondary/50 text-text-muted hover:text-primary transition-all"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            <div className="mb-8">
              <h2 className="font-display text-3xl font-bold text-text mb-2">Profili Düzenle</h2>
              <p className="text-text-muted text-sm">Daha iyi bir deneyim için kişisel bilgilerinizi güncelleyin.</p>
              
              {errorMessage && (
                <div className="mt-4 p-4 bg-error/10 border border-error/20 rounded-2xl text-error text-xs font-medium animate-shake">
                  {errorMessage}
                </div>
              )}
            </div>

            <form onSubmit={handleUpdateProfile} className="space-y-6">
              <Input
                label="Ad Soyad"
                placeholder="Ahmet Yılmaz"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                required
              />
              <Input
                label="Telefon Numarası"
                placeholder="+90 (555) 000 0000"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              />
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-text-muted uppercase tracking-[0.2em] ml-1">
                  Teslimat Adresi
                </label>
                <textarea
                  rows={3}
                  placeholder="Tam adresiniz..."
                  className="w-full px-5 py-3.5 bg-secondary/20 border border-border rounded-2xl text-sm focus:outline-none focus:ring-2 focus:ring-primary/20 focus:border-primary transition-all resize-none"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                />
              </div>

              <div className="pt-4 flex gap-4">
                <Button
                  type="button"
                  variant="outline"
                  fullWidth
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-2xl"
                >
                  İptal
                </Button>
                <Button
                  type="submit"
                  fullWidth
                  loading={isSubmitting}
                  className="rounded-2xl shadow-lg shadow-primary/20"
                >
                  Değişiklikleri Kaydet
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
