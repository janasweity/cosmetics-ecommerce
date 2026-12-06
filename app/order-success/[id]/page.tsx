import Link from "next/link";
import ProductImage from "@/components/ProductImage";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { formatCurrency } from "@/lib/formatCurrency";

// ============================================
// Order Success / Confirmation Page
// Fetches the real order by id (route param) via Prisma.
// Fields the schema doesn't store (address, card) fall back gracefully.
// ============================================

type OrderItem = {
  id?: number;
  name: string;
  qty: number;
  image?: string;
  price?: number;
};

// Accent (design) color
const PURPLE = "#7C3AED";

const formatPrice = (n: number) => formatCurrency(n);

// Mask a card number, revealing only the last 4 digits.
const maskCard = (raw?: string | null) => {
  const digits = (raw ?? "").replace(/\D/g, "");
  if (digits.length < 4) return "•••• •••• •••• ••••";
  return `•••• •••• •••• ${digits.slice(-4)}`;
};

const STATUS_MAP: Record<string, { label: string; color: string }> = {
  pending: { label: "BEKLEMEDE", color: "#D4A855" },
  processing: { label: "İŞLENİYOR", color: PURPLE },
  paid: { label: "PAID", color: "#16A34A" },
  shipped: { label: "KARGODA", color: "#3B82F6" },
  completed: { label: "TAMAMLANDI", color: "#16A34A" },
  delivered: { label: "TESLİM EDİLDİ", color: "#16A34A" },
  cancelled: { label: "İPTAL EDİLDİ", color: "#DC2626" },
};

export default async function OrderSuccessPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const orderId = parseInt(id, 10);
  if (Number.isNaN(orderId)) notFound();

  const order = await prisma.order.findUnique({ where: { id: orderId } });
  if (!order) notFound();

  const items: OrderItem[] = Array.isArray(order.items)
    ? (order.items as unknown as OrderItem[])
    : [];

  const hasPrices = items.some((i) => typeof i.price === "number");
  const subtotal = hasPrices
    ? items.reduce((s, i) => s + (i.price ?? 0) * (i.qty ?? 1), 0)
    : order.totalAmount;
  const shipping = hasPrices ? (subtotal >= 50 ? 0 : 5.99) : 0;

  const status = STATUS_MAP[order.status?.toLowerCase()] ?? {
    label: order.status?.toUpperCase() ?? "—",
    color: "#9CA3AF",
  };

  return (
    <main className="min-h-screen bg-white px-4 py-12">
      <div className="mx-auto w-full max-w-[640px]">
        {/* ---------- Header ---------- */}
        <header className="text-center">
          <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-full bg-[#DCFCE7]">
            <svg className="h-7 w-7 text-[#16A34A]" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
            </svg>
          </div>

          <h1 className="text-[28px] font-bold leading-tight text-[#111827]">
            Siparişiniz için teşekkürler!
          </h1>
          <p className="mt-2 text-[#6B7280]">
            Siparişiniz onaylandı ve işleniyor.
          </p>

          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-[#E5E7EB] px-4 py-2 text-sm">
            <span className="text-[#6B7280]">Sipariş No</span>
            <span className="font-bold tracking-wide" style={{ color: PURPLE }}>
              {order.id}
            </span>
          </div>
        </header>

        <hr className="my-8 border-[#E5E7EB]" />

        {/* ---------- Cards ---------- */}
        <div className="space-y-5">
          {/* Card 1 — Teslimat Bilgileri */}
          <section className="rounded-xl border border-[#E5E7EB] p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#111827]">
              <svg className="h-5 w-5" style={{ color: PURPLE }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657L13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              Teslimat Bilgileri
            </h2>
            <dl className="grid grid-cols-1 gap-x-6 gap-y-4 sm:grid-cols-2">
              <Field label="Ad" value={order.customerName || "—"} />
              <Field label="E-posta" value={order.customerEmail || "—"} />
              <Field label="Adres" value="—" />
              <Field label="Şehir" value="—" />
              <Field label="Ülke" value="—" />
              <div>
                <dt className="text-xs text-[#6B7280]">Durum</dt>
                <dd className="mt-1 flex items-center gap-2 text-sm font-medium" style={{ color: status.color }}>
                  <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: status.color }} />
                  {status.label}
                </dd>
              </div>
            </dl>
          </section>

          {/* Card 2 — Sipariş Edilen Ürünler */}
          <section className="rounded-xl border border-[#E5E7EB] p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#111827]">
              <svg className="h-5 w-5" style={{ color: PURPLE }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" />
              </svg>
              Sipariş Edilen Ürünler
            </h2>
            <ul className="space-y-3">
              {items.map((item, idx) => (
                <li key={item.id ?? idx} className="flex items-center gap-4 rounded-lg bg-[#F9FAFB] p-3">
                  {item.image ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <ProductImage src={item.image} alt={item.name} className="h-14 w-14 rounded-md object-cover" />
                  ) : (
                    <div className="h-14 w-14 rounded-md bg-[#E5E7EB]" />
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium text-[#111827]">{item.name}</p>
                    <p className="text-xs text-[#6B7280]">Adet: {item.qty}</p>
                  </div>
                  {typeof item.price === "number" && (
                    <p className="text-sm font-semibold text-[#111827]">
                      {formatPrice(item.price * (item.qty ?? 1))}
                    </p>
                  )}
                </li>
              ))}
              {items.length === 0 && (
                <li className="rounded-lg bg-[#F9FAFB] p-3 text-sm text-[#6B7280]">
                  Ürün bilgisi bulunamadı.
                </li>
              )}
            </ul>
          </section>

          {/* Card 3 — Ödeme Yöntemi */}
          <section className="rounded-xl border border-[#E5E7EB] p-5">
            <h2 className="mb-4 flex items-center gap-2 text-base font-semibold text-[#111827]">
              <svg className="h-5 w-5" style={{ color: PURPLE }} fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
              </svg>
              Ödeme Yöntemi
            </h2>
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg" style={{ backgroundColor: PURPLE }}>
                <svg className="h-5 w-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M3 10h18M3 7a2 2 0 012-2h14a2 2 0 012 2v10a2 2 0 01-2 2H5a2 2 0 01-2-2V7z" />
                </svg>
              </div>
              <div>
                <p className="text-sm font-medium text-[#111827]">Kredi Kartı</p>
                <p className="text-sm text-[#6B7280]">{maskCard(null)}</p>
              </div>
            </div>
          </section>

          {/* Card 4 — Order summary */}
          <section className="rounded-xl border border-[#E5E7EB] p-5">
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between text-[#6B7280]">
                <dt>Ara Toplam</dt>
                <dd>{formatPrice(subtotal)}</dd>
              </div>
              <div className="flex justify-between text-[#6B7280]">
                <dt>Kargo</dt>
                <dd>{shipping === 0 ? "Ücretsiz" : formatPrice(shipping)}</dd>
              </div>
              <div className="mt-2 flex items-center justify-between border-t border-[#E5E7EB] pt-3">
                <dt className="font-bold text-[#111827]">Toplam</dt>
                <dd className="text-lg font-bold text-[#111827]">{formatPrice(order.totalAmount)}</dd>
              </div>
            </dl>
          </section>
        </div>

        {/* ---------- Footer ---------- */}
        <footer className="mt-10 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 rounded-full bg-primary px-8 py-3.5 font-bold text-white shadow-sm transition-all duration-300 hover:bg-primary-dark hover:shadow-md active:scale-[0.97] focus:outline-none focus:ring-2 focus:ring-primary/30"
          >
            Alışverişe Devam Et
            <span aria-hidden="true">→</span>
          </Link>
          <div className="mt-4">
            <Link href="/" className="text-sm text-[#6B7280] transition-colors hover:text-[#111827]">
              Ana Sayfaya Dön
            </Link>
          </div>
        </footer>
      </div>
    </main>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-[#6B7280]">{label}</dt>
      <dd className="mt-1 break-words text-sm font-medium text-[#111827]">{value}</dd>
    </div>
  );
}
