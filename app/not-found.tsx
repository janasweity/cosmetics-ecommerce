import Link from "next/link";
import Button from "@/components/ui/Button";

// ============================================
// 404 Not Found Page
// ============================================

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center px-4">
        <h1 className="font-display text-8xl font-bold text-gradient mb-4">404</h1>
        <h2 className="font-display text-2xl font-bold text-text mb-3">
          Sayfa Bulunamadı
        </h2>
        <p className="text-text-muted mb-8 max-w-md mx-auto">
          Aradığınız sayfa kaldırılmış, yeniden adlandırılmış veya geçici olarak kullanılamıyor olabilir.
        </p>
        <Link href="/">
          <Button size="lg">Ana Sayfaya Dön</Button>
        </Link>
      </div>
    </div>
  );
}
