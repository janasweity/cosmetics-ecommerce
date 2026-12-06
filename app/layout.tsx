import type { Metadata } from "next";
import { Geist } from "next/font/google";
import './globals.css';
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CartProvider } from "@/lib/cart-context";
import { WishlistProvider } from "@/lib/wishlist-context";
import { AuthProvider } from "@/lib/auth-context";


const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "GLAMOUR Beauty | Premium Kozmetik ve Cilt Bakımı",
  description:
    "GLAMOUR ile güzelliğin sanatını keşfedin — premium cilt bakımı, makyaj, parfüm, saç bakımı ve güzellik aletleri için adresiniz. En seçkin kozmetik ürünlerini çevrimiçi satın alın.",
  keywords: "kozmetik, cilt bakımı, makyaj, parfüm, güzellik, premium, lüks",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr"suppressHydrationWarning>
      <body suppressHydrationWarning className="min-h-full flex flex-col antialiased" >
        <AuthProvider>
          <CartProvider>
            <WishlistProvider>
              <Navbar />
              <main className="flex-1">{children}</main>
              <Footer />
            </WishlistProvider>
          </CartProvider>
        </AuthProvider>
      </body>
    </html>
  );
}
