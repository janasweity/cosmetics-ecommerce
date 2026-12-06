"use client";

import { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/lib/auth-context";
import ProductImage from "@/components/ProductImage";
import { useRouter } from "next/navigation";
import { 
  PlusCircle, Package, ImageIcon, DollarSign, LayoutList, 
  LayoutDashboard, ShoppingBag, Users, Pencil, Trash2, CheckCircle, Activity,
  TrendingUp, BarChart3, Clock, X, Upload
} from "lucide-react";
import Papa from "papaparse";
import { formatCurrency } from "@/lib/formatCurrency";

const toEnglishDigits = (str: string | number) => {
  return String(str).replace(/[٠١٢٣٤٥٦٧٨٩]/g, function (d) {
    return (d.charCodeAt(0) - 1632).toString();
  }).replace(/[۰۱۲۳۴۵۶۷۸۹]/g, function (d) {
    return (d.charCodeAt(0) - 1776).toString();
  });
};

const CATEGORY_TR: Record<string, string> = {
  skincare: "Cilt Bakımı",
  makeup: "Makyaj",
  haircare: "Saç Bakımı",
  fragrance: "Parfüm",
  "beauty-tools": "Güzellik Aletleri",
  "beauty tools": "Güzellik Aletleri",
  bodycare: "Vücut Bakımı",
  "body care": "Vücut Bakımı",
};
const translateCategory = (cat: string) => CATEGORY_TR[cat?.toLowerCase?.()] || cat || "";

const STATUS_TR: Record<string, string> = {
  pending: "Beklemede",
  processing: "İşleniyor",
  shipped: "Kargoda",
  completed: "Tamamlandı",
  cancelled: "İptal Edildi",
  delivered: "Teslim Edildi",
};
const translateStatus = (s: string) => STATUS_TR[s?.toLowerCase?.()] || s || "";

export default function AdminPage() {
  const { user, loading: authLoading } = useAuth();
  const router = useRouter();
  
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("dashboard");
  
  // Data States
  const [products, setProducts] = useState<any[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [orders, setOrders] = useState<any[]>([]);

  // Form States
  const [isEditing, setIsEditing] = useState(false);
  const [editingId, setEditingId] = useState<number | string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [showProductModal, setShowProductModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    brand: "Glamour",
    price: "",
    category: "skincare",
    image: "",
    stock: "10",
    shortDescription: "",
    fullDescription: "",
    discountActive: false,
    discountPercentage: "0",
  });

  // Discount validation: percentage must be between 0 and 100.
  const discountError =
    formData.discountActive &&
    (() => {
      const n = parseInt(toEnglishDigits(formData.discountPercentage));
      return Number.isNaN(n) || n < 0 || n > 100;
    })()
      ? "İndirim oranı 0 ile 100 arasında olmalıdır"
      : "";

  // Derived Stats
  const stats = useMemo(() => {
    const totalRevenue = orders.reduce((sum, o) => sum + (o.status === "completed" ? o.totalAmount : 0), 0);
    const totalOrders = orders.length;
    const totalProducts = products.length;
    const totalUsers = users.length;
    return { totalRevenue, totalOrders, totalProducts, totalUsers };
  }, [products, users, orders]);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== "admin") {
        router.push("/login");
      } else {
        fetchData();
      }
    }
  }, [user, authLoading, router]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const timestamp = new Date().getTime();
      const [resProducts, resUsers, resOrders] = await Promise.all([
        fetch(`/api/products?t=${timestamp}`),
        fetch(`/api/users?t=${timestamp}`),
        fetch(`/api/orders?t=${timestamp}`)
      ]);
      
      const dataProducts = await resProducts.json();
      const dataUsers = await resUsers.json();
      const dataOrders = await resOrders.json();
      
      if (dataProducts.success) setProducts(dataProducts.data);
      else if (Array.isArray(dataProducts)) setProducts(dataProducts);
      
      if (dataUsers.success) setUsers(dataUsers.data);
      if (dataOrders.success) setOrders(dataOrders.data);
    } catch (err) {
      console.error("Fetch Data Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleProductSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Block submit if the discount rate is invalid.
    if (discountError) {
      alert(discountError);
      return;
    }

    setSubmitting(true);

    try {
      const url = isEditing ? `/api/products/${editingId}` : "/api/products";
      const method = isEditing ? "PUT" : "POST";
      
      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          price: parseFloat(toEnglishDigits(formData.price)),
          stock: parseInt(toEnglishDigits(formData.stock)),
          rating: 5,
          reviewCount: 0,
          description: formData.fullDescription, // API expects description
          discountActive: formData.discountActive,
          discountPercentage: formData.discountActive
            ? parseInt(toEnglishDigits(formData.discountPercentage)) || 0
            : 0,
        }),
      });

      if (response.ok) {
        alert(`🎉 Başarılı! Ürün ${isEditing ? 'güncellendi' : 'eklendi'}.`);
        setShowProductModal(false);
        fetchData();
        resetForm();
      } else {
        const errorData = await response.json();
        alert(`Hata: ${errorData.error || "Kaydedilemedi"}`);
      }
    } catch (error) {
      console.error(error);
      alert("Bir şeyler ters gitti.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleBulkUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: async (results) => {
        const productsToUpload = results.data;
        let successCount = 0;
        let errorCount = 0;

        for (const row of productsToUpload as any[]) {
          try {
            const mappedData = {
              name: row["Product Name"],
              price: row["Price"],
              category: row["Category"]?.toLowerCase(),
              image: row["Image URL"],
              fullDescription: row["Description"],
              stock: row["Stock Quantity"] || "10",
              brand: "Glamour",
              tags: row["Tags"] || "",
              isFeatured: results.data.indexOf(row) < 6, // Mark first 6 as featured for the slider
              isBestSeller: results.data.indexOf(row) % 4 === 0,
              isNewArrival: true
            };

            const response = await fetch("/api/products", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(mappedData),
            });

            if (response.ok) successCount++;
            else errorCount++;
          } catch (err) {
            errorCount++;
          }
        }

        alert(`✅ Yükleme Tamamlandı!\nBaşarılı: ${successCount}\nHatalı: ${errorCount}`);
        fetchData();
        setLoading(false);
      }
    });
  };

  const handleDeleteProduct = async (id: number | string) => {

    if (!confirm("Bu ürünü silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(prev => prev.filter(p => p.id !== id));
      } else {
        alert("Ürün silinemedi.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const openEditModal = (product: any) => {
    setIsEditing(true);
    setEditingId(product.id);
    setFormData({
      name: product.name || "",
      brand: product.brand || "Glamour",
      price: product.price?.toString() || "",
      category: product.category || "skincare",
      image: product.image || "",
      stock: product.stock?.toString() || "10",
      shortDescription: product.shortDescription || "",
      fullDescription: product.description || product.fullDescription || "",
      discountActive: !!product.discountActive,
      discountPercentage: (product.discountPercentage ?? 0).toString(),
    });
    setShowProductModal(true);
  };

  const resetForm = () => {
    setIsEditing(false);
    setEditingId(null);
    setFormData({ name: "", brand: "Glamour", price: "", category: "skincare", image: "", stock: "10", shortDescription: "", fullDescription: "", discountActive: false, discountPercentage: "0" });
  };

  const updateOrderStatus = async (orderId: string, newStatus: string) => {
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });
      if (res.ok) {
        setOrders(orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o));
      } else {
        alert("Sipariş durumu güncellenemedi.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const updateUserRole = async (userId: number, newRole: string) => {
    try {
      const res = await fetch(`/api/users/${userId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: newRole }),
      });
      if (res.ok) {
        setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
      } else {
        alert("Kullanıcı rolü güncellenemedi.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const deleteUser = async (userId: number) => {
    if (!confirm("Bu kullanıcıyı silmek istediğinizden emin misiniz?")) return;
    try {
      const res = await fetch(`/api/users/${userId}`, { method: "DELETE" });
      if (res.ok) {
        setUsers(users.filter(u => u.id !== userId));
      } else {
        alert("Kullanıcı silinemedi.");
      }
    } catch (err) {
      console.error(err);
    }
  };

  const getAvatarColor = (name: string) => {
    const colors = [
      "bg-orange-500", "bg-purple-500", "bg-pink-500", "bg-blue-500",
      "bg-green-500", "bg-yellow-500", "bg-red-500", "bg-indigo-500"
    ];
    const index = (name || "U").charCodeAt(0) % colors.length;
    return colors[index];
  };

  if (authLoading || (loading && products.length === 0)) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-pink-500"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#fafafa] flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-white border-r border-gray-200 shrink-0 sticky top-0 md:h-screen z-20">
        <div className="p-6">
          <h2 className="text-2xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-pink-500 to-rose-400">
            Yönetici Paneli
          </h2>
          <p className="text-xs text-gray-500 mt-1">Glamour Mağaza Yönetimi</p>
        </div>

        <nav className="px-4 py-2 space-y-1">
          {[
            { id: "dashboard", label: "Gösterge Paneli", icon: LayoutDashboard },
            { id: "products", label: "Ürünler", icon: Package },
            { id: "orders", label: "Siparişler", icon: ShoppingBag },
            { id: "users", label: "Kullanıcılar", icon: Users },
          ].map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors
                ${activeTab === item.id 
                  ? "bg-pink-50 text-pink-600" 
                  : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"}`}
            >
              <item.icon className="w-5 h-5" />
              {item.label}
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-6 md:p-10 overflow-auto">
        
        {/* ================= DASHBOARD TAB ================= */}
        {activeTab === "dashboard" && (
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-900 mb-6">Genel Bakış</h1>

            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              {[
                { label: "Teslim Edilen Gelir", value: formatCurrency(stats.totalRevenue), icon: DollarSign, color: "bg-green-100 text-green-600" },
                { label: "Toplam Sipariş", value: stats.totalOrders, icon: ShoppingBag, color: "bg-blue-100 text-blue-600" },
                { label: "Toplam Ürün", value: stats.totalProducts, icon: Package, color: "bg-pink-100 text-pink-600" },
                { label: "Aktif Kullanıcı", value: stats.totalUsers, icon: Users, color: "bg-purple-100 text-purple-600" },
              ].map((stat, i) => (
                <div key={i} className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm flex items-center gap-4">
                  <div className={`p-4 rounded-xl ${stat.color}`}>
                    <stat.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-500 font-medium">{stat.label}</p>
                    <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                  </div>
                </div>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mt-8">
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><TrendingUp className="w-5 h-5 text-pink-500"/> Son Satış Hareketleri</h3>
                <div className="space-y-4">
                  {orders.slice(0, 5).map(o => (
                    <div key={o.id} className="flex justify-between items-center py-2 border-b border-gray-50 last:border-0">
                      <div>
                        <p className="font-medium text-sm text-gray-900">{o.customerName}</p>
                        <p className="text-xs text-gray-500">{new Date(o.createdAt).toLocaleDateString()}</p>
                      </div>
                      <div className="text-right">
                        <p className="font-bold text-gray-900">{formatCurrency(o.totalAmount)}</p>
                        <p className={`text-[10px] font-bold uppercase ${o.status === 'completed' ? 'text-green-500' : 'text-blue-500'}`}>{o.status}</p>
                      </div>
                    </div>
                  ))}
                  {orders.length === 0 && <p className="text-sm text-gray-500 text-center py-4">Son hareket yok.</p>}
                </div>
              </div>
              <div className="bg-white p-6 rounded-2xl border border-gray-100 shadow-sm">
                <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><BarChart3 className="w-5 h-5 text-blue-500"/> Kategori Dağılımı</h3>
                <div className="space-y-4">
                  {[
                    { id: "skincare", label: "Cilt Bakımı" },
                    { id: "makeup", label: "Makyaj" },
                    { id: "haircare", label: "Saç Bakımı" },
                    { id: "fragrance", label: "Parfüm" },
                    { id: "beauty-tools", label: "Güzellik Aletleri" },
                    { id: "bodycare", label: "Vücut Bakımı" },
                  ].map(cat => {
                    const count = products.filter(p => p.category === cat.id).length;
                    const percent = products.length > 0 ? Math.round((count / products.length) * 100) : 0;
                    return (
                      <div key={cat.id}>
                        <div className="flex justify-between text-sm mb-1">
                          <span>{cat.label}</span>
                          <span className="font-medium text-gray-600">{percent}% ({count})</span>
                        </div>
                        <div className="w-full bg-gray-100 rounded-full h-2">
                          <div className="bg-pink-400 h-2 rounded-full transition-all duration-500" style={{width: `${percent}%`}}></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ================= PRODUCTS TAB ================= */}
        {activeTab === "products" && (
          <div className="space-y-6 animate-fade-in">
            <div className="flex justify-between items-center">
              <h1 className="text-2xl font-bold text-gray-900">Ürünleri Yönet</h1>
              <div className="flex gap-3">
                <label className="bg-white border border-pink-500 text-pink-500 hover:bg-pink-50 px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors cursor-pointer">
                  <Upload className="w-4 h-4" /> Toplu CSV Yükle
                  <input type="file" accept=".csv" className="hidden" onChange={handleBulkUpload} />
                </label>
                <button
                  onClick={() => { resetForm(); setShowProductModal(true); }}
                  className="bg-pink-500 hover:bg-pink-600 text-white px-4 py-2 rounded-xl flex items-center gap-2 text-sm font-medium transition-colors"
                >
                  <PlusCircle className="w-4 h-4" /> Ürün Ekle
                </button>
              </div>
            </div>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-6 py-4 font-medium">Ürün</th>
                      <th className="px-6 py-4 font-medium">Kategori</th>
                      <th className="px-6 py-4 font-medium">Fiyat</th>
                      <th className="px-6 py-4 font-medium">Stok</th>
                      <th className="px-6 py-4 font-medium text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {products.map(product => (
                      <tr key={product.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <ProductImage src={product.image} alt={product.name} className="w-10 h-10 rounded-lg object-cover" />
                          <span className="font-medium text-gray-900">{product.name}</span>
                        </td>
                        <td className="px-6 py-4">{translateCategory(product.category)}</td>
                        <td className="px-6 py-4">{formatCurrency(product.price)}</td>
                        <td className="px-6 py-4">{product.stock || 0}</td>
                        <td className="px-6 py-4 text-right">
                          <button onClick={() => openEditModal(product)} className="text-blue-500 hover:bg-blue-50 p-2 rounded-lg transition-colors">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => handleDeleteProduct(product.id)} className="text-red-500 hover:bg-red-50 p-2 rounded-lg transition-colors ml-2">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </td>
                      </tr>
                    ))}
                    {products.length === 0 && (
                      <tr><td colSpan={5} className="px-6 py-8 text-center text-gray-500">Ürün bulunamadı.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= ORDERS TAB ================= */}
        {activeTab === "orders" && (
          <div className="space-y-6 animate-fade-in">
            <h1 className="text-2xl font-bold text-gray-900">Siparişleri Yönet</h1>

            <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm text-gray-600">
                  <thead className="bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-6 py-4 font-medium">Sipariş No</th>
                      <th className="px-6 py-4 font-medium">Müşteri</th>
                      <th className="px-6 py-4 font-medium">Tarih</th>
                      <th className="px-6 py-4 font-medium">Toplam</th>
                      <th className="px-6 py-4 font-medium">Durum</th>
                      <th className="px-6 py-4 font-medium">İşlem</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {orders.map(order => (
                      <tr key={order.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 font-medium text-gray-900">{order.id}</td>
                        <td className="px-6 py-4">{order.customerName}</td>
                        <td className="px-6 py-4">{new Date(order.createdAt).toLocaleDateString()}</td>
                        <td className="px-6 py-4">{formatCurrency(order.totalAmount)}</td>
                        <td className="px-6 py-4">
                          <span className={`px-2.5 py-1 rounded-full text-xs font-medium
                            ${order.status === 'completed' ? 'bg-green-100 text-green-700' :
                              order.status === 'pending' ? 'bg-yellow-100 text-yellow-700' : 'bg-blue-100 text-blue-700'}`}>
                            {translateStatus(order.status)}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <select
                            className="bg-gray-50 border border-gray-200 text-gray-900 text-xs rounded-lg focus:ring-pink-500 focus:border-pink-500 block p-2"
                            value={order.status}
                            onChange={(e) => updateOrderStatus(order.id, e.target.value)}
                          >
                            <option value="pending">Beklemede</option>
                            <option value="processing">İşleniyor</option>
                            <option value="shipped">Kargoda</option>
                            <option value="completed">Tamamlandı</option>
                            <option value="cancelled">İptal Edildi</option>
                          </select>
                        </td>
                      </tr>
                    ))}
                    {orders.length === 0 && (
                      <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Sipariş bulunamadı.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* ================= USERS TAB ================= */}
        {activeTab === "users" && (
          <div className="space-y-6 animate-fade-in">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Kullanıcıları Yönet</h1>
              <p className="text-sm text-gray-500 mt-1">
                {users.length} kullanıcı · {users.filter(u => u.role === 'admin').length} yönetici · {users.filter(u => u.role !== 'admin').length} standart
              </p>
            </div>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="bg-gray-900 text-white rounded-2xl p-5 border border-gray-700">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Toplam Kullanıcı</p>
                <p className="text-3xl font-bold">{users.length}</p>
              </div>
              <div className="bg-gray-900 text-white rounded-2xl p-5 border border-gray-700">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Yöneticiler</p>
                <p className="text-3xl font-bold" style={{color: 'var(--color-primary)'}}>{users.filter(u => u.role === 'admin').length}</p>
              </div>
              <div className="bg-gray-900 text-white rounded-2xl p-5 border border-gray-700">
                <p className="text-[10px] uppercase tracking-widest text-gray-400 font-semibold mb-2">Standart Kullanıcılar</p>
                <p className="text-3xl font-bold" style={{color: 'var(--color-rose)'}}>{users.filter(u => u.role !== 'admin').length}</p>
              </div>
            </div>

            {/* Users Table - Dark Theme */}
            <div className="bg-gray-900 rounded-2xl border border-gray-700 overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-gray-700">
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Kullanıcı</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">E-posta</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-gray-400 font-semibold">Rol</th>
                      <th className="px-6 py-4 text-[10px] uppercase tracking-widest text-gray-400 font-semibold text-right">İşlemler</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-800">
                    {users.map(u => (
                      <tr key={u.id} className="hover:bg-gray-800/50 transition-colors">
                        <td className="px-6 py-4">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-full ${getAvatarColor(u.name || u.email)} flex items-center justify-center text-white text-sm font-bold`}>
                              {(u.name || u.email || "U").charAt(0).toUpperCase()}
                            </div>
                            <span className="font-medium text-white">{u.name || "İsimsiz"}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 text-gray-400">{u.email}</td>
                        <td className="px-6 py-4">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
                            style={{color: u.role === 'admin' ? 'var(--color-primary)' : 'var(--color-rose)'}}>
                            <span className="w-1.5 h-1.5 rounded-full bg-green-400"></span>
                            {u.role === 'admin' ? 'yönetici' : 'kullanıcı'}
                          </span>
                        </td>
                        <td className="px-6 py-4 text-right">
                          <div className="flex items-center justify-end gap-4">
                            <button
                              onClick={() => updateUserRole(u.id, u.role === 'admin' ? 'user' : 'admin')}
                              className="text-xs font-medium transition-opacity hover:opacity-80"
                              style={{color: 'var(--color-primary)'}}
                            >
                              {u.role === 'admin' ? 'Kullanıcıya Düşür' : 'Yönetici Yap'}
                            </button>
                            <button
                              onClick={() => deleteUser(u.id)}
                              className="text-xs font-medium transition-opacity hover:opacity-80"
                              style={{color: 'var(--color-error)'}}
                            >
                              Sil
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                    {users.length === 0 && (
                      <tr><td colSpan={4} className="px-6 py-12 text-center text-gray-500">Kullanıcı bulunamadı.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* ================= PRODUCT MODAL ================= */}
      {showProductModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-3xl w-full max-w-2xl max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center z-10">
              <h2 className="text-xl font-bold text-gray-900">{isEditing ? 'Ürünü Düzenle' : 'Yeni Ürün Ekle'}</h2>
              <button onClick={() => setShowProductModal(false)} className="text-gray-400 hover:text-gray-700 p-1">
                <X className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleProductSubmit} className="p-6 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Ürün Adı</label>
                  <input required type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.name} onChange={(e) => setFormData({...formData, name: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Kategori</label>
                  <select className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.category} onChange={(e) => setFormData({...formData, category: e.target.value})}>
                    <option value="skincare">Cilt Bakımı</option>
                    <option value="makeup">Makyaj</option>
                    <option value="haircare">Saç Bakımı</option>
                    <option value="fragrance">Parfüm</option>
                    <option value="beauty-tools">Güzellik Aletleri</option>
                    <option value="bodycare">Vücut Bakımı</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Fiyat ($)</label>
                  <input required type="number" step="0.01" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.price} onChange={(e) => setFormData({...formData, price: e.target.value})} />
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-gray-700">Stok Miktarı</label>
                  <input type="number" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.stock} onChange={(e) => setFormData({...formData, stock: e.target.value})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Görsel URL</label>
                  <input required type="url" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.image} onChange={(e) => setFormData({...formData, image: e.target.value})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Kısa Açıklama</label>
                  <input type="text" className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none" value={formData.shortDescription} onChange={(e) => setFormData({...formData, shortDescription: e.target.value})} />
                </div>
                <div className="space-y-2 md:col-span-2">
                  <label className="text-sm font-medium text-gray-700">Detaylı Açıklama</label>
                  <textarea rows={3} className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:ring-2 focus:ring-pink-500 outline-none resize-none" value={formData.fullDescription} onChange={(e) => setFormData({...formData, fullDescription: e.target.value})} />
                </div>

                {/* İndirim (Discount) */}
                <div className="md:col-span-2 rounded-xl border border-gray-200 p-4 space-y-4">
                  <label className="flex items-center gap-3 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      className="w-4 h-4 rounded border-gray-300 text-pink-500 focus:ring-pink-500 accent-pink-500"
                      checked={formData.discountActive}
                      onChange={(e) => setFormData({...formData, discountActive: e.target.checked})}
                    />
                    <span className="text-sm font-medium text-gray-700">İndirim Aktif</span>
                  </label>

                  <div className="space-y-2">
                    <label className="text-sm font-medium text-gray-700">İndirim Oranı (%)</label>
                    <input
                      type="number"
                      min={0}
                      max={100}
                      disabled={!formData.discountActive}
                      className={`w-full px-4 py-2.5 rounded-xl border focus:ring-2 focus:ring-pink-500 outline-none disabled:bg-gray-100 disabled:text-gray-400 disabled:cursor-not-allowed ${discountError ? "border-red-400" : "border-gray-200"}`}
                      value={formData.discountPercentage}
                      onChange={(e) => setFormData({...formData, discountPercentage: e.target.value})}
                    />
                    {discountError && (
                      <p className="text-sm text-red-500">{discountError}</p>
                    )}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t flex justify-end gap-3">
                <button type="button" onClick={() => setShowProductModal(false)} className="px-6 py-2.5 rounded-xl font-medium text-gray-600 bg-gray-100 hover:bg-gray-200 transition-colors">
                  İptal
                </button>
                <button type="submit" disabled={submitting || !!discountError} className="px-6 py-2.5 rounded-xl font-medium text-white bg-pink-500 hover:bg-pink-600 disabled:bg-pink-300 transition-colors flex items-center gap-2">
                  {submitting ? "Kaydediliyor..." : (isEditing ? "Ürünü Güncelle" : "Ürünü Kaydet")}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}