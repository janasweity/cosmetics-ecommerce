"use client";

import Link from "next/link";

// ============================================
// Footer Component
// ============================================

export default function Footer() {
  return (
    <footer className="bg-text text-white/80 mt-auto">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
          {/* Brand */}
          <div>
            <Link href="/" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-rose flex items-center justify-center">
                <span className="text-white text-sm font-bold">G</span>
              </div>
              <span className="font-display text-2xl font-bold text-white">
                GLAMOUR
              </span>
            </Link>
            <p className="text-sm text-white/60 leading-relaxed mb-6">
              Premium kozmetik ve cilt bakım ürünlerinden oluşan özenle seçilmiş
              koleksiyonumuzla güzelliğin sanatını keşfedin.
            </p>
            <div className="flex items-center gap-3">
              {["Instagram", "Twitter", "Facebook", "Pinterest"].map((social) => (
                <button
                  key={social}
                  suppressHydrationWarning
                  aria-label={social}
                  className="w-10 h-10 rounded-full bg-white/5 border border-white/10 hover:bg-primary hover:border-primary transition-all flex items-center justify-center cursor-pointer group"
                >
                  <span className="text-xs font-medium group-hover:text-white">{social[0]}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-6 uppercase tracking-wider">
              Mağaza
            </h3>
            <ul className="space-y-3">
              {[
                { label: "Tüm Ürünler", href: "/products" },
                { label: "Cilt Bakımı", href: "/products?category=skincare" },
                { label: "Makyaj", href: "/products?category=makeup" },
                { label: "Parfüm", href: "/products?category=fragrance" },
                { label: "Saç Bakımı", href: "/products?category=haircare" },
                { label: "Vücut Bakımı", href: "/products?category=bodycare" },
              ].map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="text-sm text-white/50 hover:text-primary transition-colors flex items-center gap-2"
                  >
                    <span className="w-1 h-1 rounded-full bg-white/20" />
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Company */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-6 uppercase tracking-wider">
              Şirket
            </h3>
            <ul className="space-y-3">
              {["Hakkımızda", "Kariyer", "Basın", "Sürdürülebilirlik", "İletişim"].map(
                (link) => (
                  <li key={link}>
                    <span className="text-sm text-white/50 hover:text-primary transition-colors cursor-pointer flex items-center gap-2">
                      <span className="w-1 h-1 rounded-full bg-white/20" />
                      {link}
                    </span>
                  </li>
                )
              )}
            </ul>
          </div>

          {/* Newsletter */}
          <div>
            <h3 className="font-display text-lg font-semibold text-white mb-6 uppercase tracking-wider">
              Güncel Kalın
            </h3>
            <p className="text-sm text-white/50 mb-6 leading-relaxed">
              Özel teklifler, güzellik ipuçları ve yeni gelen ürünlerden haberdar olmak için abone olun.
            </p>
            <form className="flex flex-col gap-3" onSubmit={(e) => e.preventDefault()}>
              <input
                suppressHydrationWarning
                type="email"
                placeholder="E-posta adresinizi girin"
                className="w-full px-5 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder:text-white/30 focus:outline-none focus:ring-2 focus:ring-primary/40 transition-all"
              />
              <button
                suppressHydrationWarning
                type="submit"
                className="w-full py-3 bg-primary hover:bg-primary-dark rounded-xl text-sm font-bold text-white uppercase tracking-widest transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                Hemen Katıl
              </button>
            </form>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-12 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-sm text-white/40">
            © 2026 GLAMOUR Beauty. Tüm hakları saklıdır.
          </p>
          <div className="flex items-center gap-6 text-sm text-white/40">
            <span className="hover:text-white/60 cursor-pointer transition-colors">Gizlilik Politikası</span>
            <span className="hover:text-white/60 cursor-pointer transition-colors">Kullanım Şartları</span>
            <span className="hover:text-white/60 cursor-pointer transition-colors">Çerezler</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
