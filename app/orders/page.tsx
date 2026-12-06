"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { useAuth } from "@/lib/auth-context";
import Button from "@/components/ui/Button";
import { formatCurrency } from "@/lib/formatCurrency";

// ============================================
// Orders History Page
// ============================================

export default function OrdersPage() {
  const { user, isAuthenticated } = useAuth();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (isAuthenticated && user) {
      fetchOrders();
    } else {
      setLoading(false);
    }
  }, [user, isAuthenticated]);

  const fetchOrders = async () => {
    try {
      const res = await fetch(`/api/orders?email=${user?.email}`);
      const data = await res.json();
      if (data.success) {
        setOrders(data.data);
      }
    } catch (err) {
      console.error("Failed to fetch orders", err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!isAuthenticated || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center py-20 px-4">
          <div className="w-24 h-24 mx-auto mb-6 rounded-full bg-secondary flex items-center justify-center">
            <svg className="w-12 h-12 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
            </svg>
          </div>
          <h2 className="font-display text-2xl font-bold text-text mb-3">
            Lütfen Giriş Yapın
          </h2>
          <p className="text-text-muted mb-8">
            Sipariş geçmişinizi görüntülemek için giriş yapın.
          </p>
          <Link href="/login">
            <Button size="lg">Giriş Yap</Button>
          </Link>
        </div>
      </div>
    );
  }

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "delivered":
        return "bg-success/10 text-success";
      case "processing":
        return "bg-primary/10 text-primary";
      case "shipped":
        return "bg-blue-100 text-blue-700";
      case "cancelled":
        return "bg-error/10 text-error";
      default:
        return "bg-gray-100 text-gray-700";
    }
  };

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="bg-gradient-to-br from-secondary via-bg to-rose-light py-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h1 className="font-display text-3xl md:text-4xl font-bold text-text text-center">
            Sipariş Geçmişi
          </h1>
          <p className="text-center text-text-muted mt-2">
            Son alışverişlerinizi görüntüleyin ve takip edin
          </p>
        </div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <Link href="/profile" className="inline-flex items-center text-sm text-text-muted hover:text-primary transition-colors mb-6">
          <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
          </svg>
          Profile Dön
        </Link>

        {orders.length === 0 ? (
          <div className="text-center py-20 bg-bg-card rounded-2xl border border-border-light">
            <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-secondary flex items-center justify-center">
              <svg className="w-10 h-10 text-text-muted" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <h3 className="font-display text-xl font-bold text-text mb-2">Henüz sipariş yok</h3>
            <p className="text-text-muted mb-6">Sipariş verdiğinizde burada görünecek.</p>
            <Link href="/products">
              <Button>Alışverişe Başla</Button>
            </Link>
          </div>
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <div key={order.id} className="bg-bg-card rounded-2xl border border-border-light overflow-hidden hover-lift transition-shadow">
                <div className="p-6 border-b border-border-light bg-secondary/10 flex flex-wrap gap-4 items-center justify-between">
                  <div>
                    <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Sipariş Tarihi</p>
                    <p className="text-sm font-medium text-text">{new Date(order.createdAt).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Toplam Tutar</p>
                    <p className="text-sm font-medium text-text">{formatCurrency(order.totalAmount)}</p>
                  </div>
                  <div>
                    <p className="text-xs font-medium text-text-muted uppercase tracking-wider mb-1">Sipariş No</p>
                    <p className="text-sm font-medium text-text">{order.id}</p>
                  </div>
                  <div className="text-right">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(order.status)}`}>
                      {({pending: "Beklemede", processing: "İşleniyor", shipped: "Kargoda", completed: "Tamamlandı", cancelled: "İptal Edildi", delivered: "Teslim Edildi"} as Record<string,string>)[order.status?.toLowerCase?.()] || order.status}
                    </span>
                  </div>
                </div>

                <div className="p-6">
                  <h4 className="text-sm font-medium text-text mb-4">Siparişinizdeki ürünler:</h4>
                  <div className="space-y-4">
                    {Array.isArray(order.items) && order.items.map((item: any, idx: number) => (
                      <div key={idx} className="flex items-center gap-4">
                        <ProductImage src={item.image} alt={item.name} className="w-16 h-16 rounded-lg object-cover bg-secondary/30" />
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-text truncate">{item.name}</p>
                          <p className="text-xs text-text-muted">Adet: {item.qty}</p>
                        </div>
                        <div className="hidden sm:block">
                          <Button variant="outline" size="sm">Yorum Yaz</Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
