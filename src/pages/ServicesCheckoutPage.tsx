import React, { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Crown,
  ExternalLink,
  FileSpreadsheet,
  Heart,
  Landmark,
  Loader2,
  QrCode,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Smartphone,
  Wallet,
} from 'lucide-react';
import { TOPICS } from '../data/topics';
import {
  CATALOG_PRODUCTS,
  DONATION_PRODUCTS,
  formatIdr,
  type CatalogProduct,
  type PaymentMethodId,
  type ProductCategory,
} from '../data/monetization';
import { useAuth } from '../lib/auth';
import { copyTextSafe } from '../lib/reportExport';
import DynamicPaymentQr from '../components/DynamicPaymentQr';
import {
  CuratedAdSlot,
  CuratedRecommendations,
  useMonetizationConfig,
} from '../components/CuratedRecommendations';

interface OrderReceipt {
  id: string;
  productId: string;
  productTitle: string;
  category: string;
  buyerName: string;
  companyName: string;
  amountIdr: number;
  paymentMethod: string;
  gatewayProvider: string;
  gatewayRef: string;
  checkoutUrl: string;
  status: 'pending' | 'paid' | 'expired' | 'cancelled';
  createdAt: string;
  paidAt: string;
}

const ALL_PAYMENT_METHODS: { id: PaymentMethodId; label: string; desc: string; requiresQris?: boolean }[] = [
  { id: 'transfer_bank', label: 'Transfer Bank Mandiri', desc: 'No. Rek 1560022485165 a.n. Ahmad Rifai' },
  { id: 'qris', label: 'QRIS Instan', desc: 'GoPay, OVO, DANA, ShopeePay, m-Banking', requiresQris: true },
  { id: 'va_bca', label: 'Virtual Account', desc: 'Pembayaran via gateway otomatis' },
  { id: 'ewallet_gopay', label: 'Tautan / E-Wallet', desc: 'Dompet digital & link checkout' },
];

export default function ServicesCheckoutPage() {
  const { user, isOwner, getOwnerHeaders } = useAuth();
  const config = useMonetizationConfig();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialTab = searchParams.get('tab') === 'donasi' ? 'donasi' : 'pro';
  const [pageTab, setPageTab] = useState<'pro' | 'donasi'>(initialTab);
  const [catFilter, setCatFilter] = useState<'semua' | Exclude<ProductCategory, 'donation'>>('semua');
  const [selectedProductId, setSelectedProductId] = useState<string>(
    () => searchParams.get('produk') || CATALOG_PRODUCTS[0].id
  );

  // Donation states (also supports URL pre-fill when scanned via QR payment link)
  const [selectedDonationId, setSelectedDonationId] = useState<string>(() => {
    const paket = searchParams.get('paket');
    return DONATION_PRODUCTS.some((d) => d.id === paket) ? String(paket) : 'donasi-riset';
  });
  const [customDonationAmount, setCustomDonationAmount] = useState<string>(() => {
    const nominal = Number(searchParams.get('nominal') || '');
    return Number.isFinite(nominal) && nominal >= 5000 ? String(nominal) : '25000';
  });
  const [donorMessage, setDonorMessage] = useState<string>('');

  // Buyer / Supporter info
  const [buyerName, setBuyerName] = useState<string>('');
  const [buyerEmail, setBuyerEmail] = useState<string>('');
  const [buyerWhatsapp, setBuyerWhatsapp] = useState<string>('');
  const [companyName, setCompanyName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('transfer_bank');

  // Pro entitlement status
  const [isProActive, setIsProActive] = useState(false);

  // Order / Feedback states
  const [submitting, setSubmitting] = useState(false);
  const [checkingOrder, setCheckingOrder] = useState(false);
  const [checkoutError, setCheckoutError] = useState<string | null>(null);
  const [activeOrder, setActiveOrder] = useState<OrderReceipt | null>(null);
  const [instructions, setInstructions] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<'inv' | 'rek' | 'ewallet' | null>(null);

  useEffect(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'donasi') setPageTab('donasi');
    else if (tabParam === 'pro') setPageTab('pro');
  }, [searchParams]);

  useEffect(() => {
    if (user) {
      setBuyerName((prev) => prev || user.name || '');
      setBuyerEmail((prev) => prev || user.email || '');
      setBuyerWhatsapp((prev) => prev || user.phone || '');
    }
  }, [user]);

  useEffect(() => {
    if (!user?.email) {
      setIsProActive(false);
      return;
    }
    let cancelled = false;
    (async () => {
      try {
        const headers = await getOwnerHeaders();
        const r = await fetch('/api/payments/entitlement', {
          headers,
          credentials: 'include',
        });
        if (!r.ok || cancelled) return;
        const d = await r.json();
        if (!cancelled && d?.ok) {
          setIsProActive(Boolean(d.isPro));
        }
      } catch {
        // Ignore network error during entitlement check
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [user, getOwnerHeaders]);

  useEffect(() => {
    const orderId = searchParams.get('order');
    if (!orderId) return;
    setCheckingOrder(true);
    fetch(`/api/payments/orders/${encodeURIComponent(orderId)}`)
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.order) {
          setActiveOrder(d.order);
          if (d.order.category === 'donation') setPageTab('donasi');
        }
      })
      .catch(() => {})
      .finally(() => setCheckingOrder(false));
  }, [searchParams]);

  const filteredProducts = useMemo(() => {
    if (catFilter === 'semua') return CATALOG_PRODUCTS;
    return CATALOG_PRODUCTS.filter((p) => p.category === catFilter);
  }, [catFilter]);

  const selectedProduct: CatalogProduct =
    CATALOG_PRODUCTS.find((p) => p.id === selectedProductId) || CATALOG_PRODUCTS[0];

  const selectedDonation: CatalogProduct =
    DONATION_PRODUCTS.find((d) => d.id === selectedDonationId) || DONATION_PRODUCTS[1];

  const effectiveDonationAmount =
    selectedDonation.id === 'donasi-kustom'
      ? Math.max(0, Number(customDonationAmount.replace(/\D/g, '')) || 0)
      : selectedDonation.priceIdr;

  const switchTab = (next: 'pro' | 'donasi') => {
    setPageTab(next);
    setCheckoutError(null);
    const params = new URLSearchParams(searchParams);
    params.set('tab', next);
    params.delete('order');
    setActiveOrder(null);
    setSearchParams(params, { replace: true });
  };

  const handleSelectProduct = (productId: string) => {
    setSelectedProductId(productId);
    setActiveOrder(null);
    setCheckoutError(null);
    const el = document.getElementById('checkout');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const submitOrderRequest = async (payload: {
    productId: string;
    customAmountIdr?: number;
    notes?: string;
    requireEmail: boolean;
  }) => {
    setCheckoutError(null);
    setSubmitting(true);
    try {
      const resp = await fetch('/api/payments/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: payload.productId,
          buyerName,
          buyerEmail: payload.requireEmail ? buyerEmail : buyerEmail || 'supporter@mathripay.id',
          buyerWhatsapp,
          companyName,
          paymentMethod,
          customAmountIdr: payload.customAmountIdr,
          notes: payload.notes,
        }),
      });
      const data = await resp.json();
      if (!resp.ok || !data.ok) {
        setCheckoutError(data.error || 'Gagal membuat transaksi pembayaran.');
        return;
      }
      setActiveOrder(data.order);
      setInstructions(Array.isArray(data.instructions) ? data.instructions : []);
      const next = new URLSearchParams(searchParams);
      next.set('order', data.order.id);
      setSearchParams(next, { replace: true });
    } catch {
      setCheckoutError('Tidak dapat terhubung ke server pembayaran.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateProOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitOrderRequest({
      productId: selectedProduct.id,
      requireEmail: true,
    });
  };

  const handleCreateDonationOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitOrderRequest({
      productId: selectedDonation.id,
      customAmountIdr: selectedDonation.id === 'donasi-kustom' ? effectiveDonationAmount : undefined,
      notes: donorMessage,
      requireEmail: false,
    });
  };

  const refreshOrderStatus = async () => {
    if (!activeOrder) return;
    setCheckingOrder(true);
    try {
      const resp = await fetch(`/api/payments/orders/${encodeURIComponent(activeOrder.id)}`);
      const data = await resp.json();
      if (resp.ok && data.order) {
        setActiveOrder(data.order);
      }
    } catch {
      // ignore
    } finally {
      setCheckingOrder(false);
    }
  };

  const copyValue = (key: 'inv' | 'rek' | 'ewallet', text: string) => {
    if (!text) return;
    void copyTextSafe(text);
    setCopiedKey(key);
    setTimeout(() => setCopiedKey((prev) => (prev === key ? null : prev)), 1800);
  };

  const waHref = useMemo(() => {
    if (!config.ownerWhatsapp) return '';
    if (activeOrder) {
      const msg =
        activeOrder.category === 'donation'
          ? `Halo Pengembang mathripay.grafika, saya ingin konfirmasi dukungan/donasi (${activeOrder.id}) sebesar ${formatIdr(activeOrder.amountIdr)} atas nama ${activeOrder.buyerName}.${donorMessage ? ` Pesan: "${donorMessage}"` : ''}`
          : `Halo Admin mathripay.grafika, saya sudah membuat pesanan ${activeOrder.id} untuk "${activeOrder.productTitle}" senilai ${formatIdr(activeOrder.amountIdr)} atas nama ${activeOrder.buyerName}. Mohon verifikasi aktivasi.`;
      return `https://wa.me/${config.ownerWhatsapp}?text=${encodeURIComponent(msg)}`;
    }
    const defaultMsg =
      pageTab === 'donasi'
        ? 'Halo Pengembang mathripay.grafika, saya sudah mengirim donasi dukungan melalui QRIS/Transfer.'
        : 'Halo Admin mathripay.grafika, saya ingin berlangganan Paket Pro.';
    return `https://wa.me/${config.ownerWhatsapp}?text=${encodeURIComponent(defaultMsg)}`;
  }, [activeOrder, config.ownerWhatsapp, donorMessage, pageTab]);

  const originUrl =
    typeof window !== 'undefined'
      ? window.location.origin
      : 'https://mathripay-grafika-c138.vercel.app';

  const dynamicPaymentUrl = useMemo(() => {
    if (activeOrder?.checkoutUrl) {
      return activeOrder.checkoutUrl;
    }
    if (pageTab === 'donasi') {
      if (config.donationLink.trim()) {
        return config.donationLink.trim();
      }
      return `${originUrl}/layanan?tab=donasi&paket=${encodeURIComponent(selectedDonation.id)}&nominal=${effectiveDonationAmount}`;
    }
    if (config.externalProLink.trim()) {
      return config.externalProLink.trim();
    }
    return `${originUrl}/layanan?tab=pro&produk=${encodeURIComponent(selectedProduct.id)}`;
  }, [
    activeOrder?.checkoutUrl,
    config.donationLink,
    config.externalProLink,
    effectiveDonationAmount,
    originUrl,
    pageTab,
    selectedDonation.id,
    selectedProduct.id,
  ]);

  const hasBankAccount = Boolean(config.bankName.trim() && config.bankAccountNumber.trim());
  const hasCustomQr = Boolean(config.qrisImageUrl.trim() || config.qrisPayload.trim());
  const availablePaymentMethods = useMemo(
    () =>
      ALL_PAYMENT_METHODS.filter((m) => !m.requiresQris || hasCustomQr).map((m) =>
        m.id === 'transfer_bank' && hasBankAccount
          ? {
              ...m,
              label: `Transfer ${config.bankName}`,
              desc: `No. Rek ${config.bankAccountNumber}${config.bankAccountHolder ? ` a.n. ${config.bankAccountHolder}` : ''}`,
            }
          : m
      ),
    [config.bankAccountHolder, config.bankAccountNumber, config.bankName, hasBankAccount, hasCustomQr]
  );

  const renderBankAccountCard = () => (
    <div className="w-full min-w-0 overflow-hidden rounded-xl border border-[var(--accent)]/40 bg-[var(--surface)] p-4 sm:p-5 space-y-3 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 text-xs font-bold text-[var(--ink)]">
          <Landmark size={16} className="text-[var(--accent)] shrink-0" />
          <span>Transfer Rekening Bank</span>
        </div>
        <div className="flex items-center gap-2">
          {!hasCustomQr && (
            <span className="rounded-md bg-[var(--accent-soft)] px-2 py-0.5 text-[10.5px] font-bold text-[var(--accent)]">
              Metode Utama
            </span>
          )}
          {isOwner && (
            <Link
              to="/kelola-studio-rifai"
              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--accent)] hover:underline"
            >
              <Settings2 size={12} />
              Atur Rek / QR
            </Link>
          )}
        </div>
      </div>

      {hasBankAccount ? (
        <div className="border-t border-[var(--border)] pt-3 space-y-2.5">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
            <span className="font-bold text-[var(--ink)]">{config.bankName}</span>
            {config.bankAccountHolder && (
              <span className="font-medium text-[var(--muted)]">a.n. {config.bankAccountHolder}</span>
            )}
          </div>
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5">
            <span
              data-testid="bank-account-number"
              className="font-mono text-lg sm:text-xl font-extrabold tracking-wide text-[var(--ink)] tabular-nums select-all"
            >
              {config.bankAccountNumber}
            </span>
            <button
              type="button"
              onClick={() => copyValue('rek', config.bankAccountNumber)}
              className="inline-flex min-h-[44px] sm:min-h-[38px] shrink-0 items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 text-xs font-bold text-[var(--accent-fg)] transition-opacity hover:opacity-90"
            >
              {copiedKey === 'rek' ? (
                <>
                  <Check size={13} />
                  Tersalin
                </>
              ) : (
                <>
                  <Copy size={13} />
                  Salin No. Rek
                </>
              )}
            </button>
          </div>
          {!hasCustomQr && (
            <p className="text-[11px] leading-relaxed text-[var(--muted)]">
              QRIS saat ini belum tersedia — silakan lakukan transfer langsung ke rekening{' '}
              <strong className="text-[var(--ink)]">{config.bankName}</strong> di atas.
            </p>
          )}
        </div>
      ) : (
        <div className="border-t border-dashed border-[var(--border)] pt-3 text-xs text-[var(--muted)] leading-relaxed">
          {config.bankTransferInfo}
        </div>
      )}

      {config.ewalletInfo && (
        <div className="flex items-center justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3.5 py-2.5 text-xs">
          <div className="min-w-0 flex items-center gap-2">
            <Wallet size={14} className="shrink-0 text-[var(--accent)]" />
            <span className="truncate font-medium text-[var(--ink)]">{config.ewalletInfo}</span>
          </div>
          <button
            type="button"
            onClick={() => copyValue('ewallet', config.ewalletInfo)}
            className="shrink-0 text-[11px] font-semibold text-[var(--accent)] hover:underline"
          >
            {copiedKey === 'ewallet' ? 'Tersalin' : 'Salin'}
          </button>
        </div>
      )}

      {pageTab === 'donasi' && config.donationLink && (
        <a
          href={config.donationLink}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex min-h-[40px] w-full items-center justify-center gap-2 rounded-lg border border-[var(--accent)]/40 bg-[var(--accent-soft)] px-4 py-2 text-xs font-semibold text-[var(--accent)] hover:opacity-90"
        >
          <Heart size={14} />
          Dukung via Tautan Donasi Eksternal
          <ExternalLink size={13} />
        </a>
      )}
    </div>
  );

  const renderDirectPaymentSection = (compact = false) => {
    const qrWidget = (
      <DynamicPaymentQr
        paymentUrl={dynamicPaymentUrl}
        qrisImageUrl={config.qrisImageUrl}
        qrisPayload={config.qrisPayload}
        merchantName={config.qrisMerchantName}
        nmid={config.qrisNmid}
        amountIdr={
          pageTab === 'donasi'
            ? activeOrder?.amountIdr || effectiveDonationAmount
            : activeOrder?.amountIdr || selectedProduct.priceIdr
        }
        itemLabel={
          pageTab === 'donasi'
            ? activeOrder?.productTitle || selectedDonation.title
            : activeOrder?.productTitle || selectedProduct.title
        }
        size={compact ? 176 : 196}
        allowCustomUrlInput={pageTab === 'donasi'}
      />
    );

    return (
      <div className="w-full min-w-0 space-y-4">
        {hasCustomQr ? (
          <>
            {qrWidget}
            {renderBankAccountCard()}
          </>
        ) : (
          <>
            {renderBankAccountCard()}
            {qrWidget}
          </>
        )}
      </div>
    );
  };

  return (
    <div className="min-w-0 py-5 sm:py-9 space-y-7 sm:space-y-9">
      {/* Header & Top Mode Switcher */}
      <div className="flex flex-col gap-4 sm:gap-5 border-b border-[var(--border)] pb-5 sm:pb-6 lg:flex-row lg:items-end lg:justify-between">
        <div className="min-w-0 max-w-2xl space-y-2 sm:space-y-2.5">
          <div className="text-[11px] sm:text-xs font-semibold tracking-wide text-[var(--accent)] leading-snug">
            Akses Pro · Template Rekayasa · Support Pengembang
          </div>
          <h1 className="balance font-display text-[26px] leading-[1.15] font-extrabold text-[var(--ink)] sm:text-4xl lg:text-5xl">
            Akses Pro &amp; Dukungan Pengembang
          </h1>
          <p className="text-[13.5px] sm:text-base leading-relaxed text-[var(--muted)]">
            Berlangganan fitur Pro berstandar industri atau dukung pengembangan berkelanjutan{' '}
            {TOPICS.length} laboratorium simulasi gratis melalui{' '}
            {hasCustomQr ? 'QRIS dan transfer rekening langsung' : `transfer langsung ${config.bankName || 'Bank Mandiri'}`}.
          </p>
        </div>

        <div
          role="tablist"
          aria-label="Pilih mode layanan atau dukungan"
          className="grid w-full min-w-0 grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1 lg:w-auto lg:min-w-[360px]"
        >
          <button
            type="button"
            role="tab"
            aria-selected={pageTab === 'pro'}
            data-testid="tab-akses-pro"
            onClick={() => switchTab('pro')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-[11.5px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
              pageTab === 'pro'
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Crown size={14} className={pageTab === 'pro' ? 'text-[var(--accent)] shrink-0' : 'shrink-0'} />
            <span className="truncate">Akses Pro &amp; Paket</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={pageTab === 'donasi'}
            data-testid="tab-support-donasi"
            onClick={() => switchTab('donasi')}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 sm:gap-2 rounded-lg px-2.5 sm:px-4 py-2 text-[11.5px] sm:text-xs font-semibold transition-colors whitespace-nowrap ${
              pageTab === 'donasi'
                ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                : 'text-[var(--muted)] hover:text-[var(--ink)]'
            }`}
          >
            <Heart size={14} className={pageTab === 'donasi' ? 'text-[var(--accent)] shrink-0' : 'shrink-0'} />
            <span className="truncate">Support &amp; Donasi</span>
          </button>
        </div>
      </div>

      {/* Pro Status Banner when active */}
      {user && isProActive && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[var(--success)]/35 bg-[var(--success)]/10 px-4 py-3 text-xs">
          <div className="flex items-center gap-2.5 text-[var(--ink)]">
            <CheckCircle2 size={16} className="shrink-0 text-[var(--success)]" />
            <span>
              Status akun <strong>{user.email || user.name}</strong> saat ini: <strong>Insinyur Pro Aktif</strong>.
            </span>
          </div>
          <Link to="/progres" className="font-semibold text-[var(--accent)] hover:underline">
            Buka Workspace
          </Link>
        </div>
      )}

      {/* TAB 1: AKSES PRO & PRODUK DIGITAL */}
      {pageTab === 'pro' && (
        <>
          <section className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[var(--ink)]">
                  Pilih Paket Berlangganan atau Produk Digital
                </h2>
                <p className="text-xs text-[var(--muted)]">
                  Seluruh {TOPICS.length} simulasi pembelajaran inti tetap terbuka gratis untuk pelajar dan mahasiswa.
                </p>
              </div>

              <div
                role="group"
                aria-label="Filter kategori produk"
                className="grid w-full grid-cols-2 gap-1 rounded-xl border border-[var(--border)] bg-[var(--surface-subtle)] p-1 sm:inline-flex sm:w-auto sm:flex-wrap sm:items-center"
              >
                {(
                  [
                    ['semua', 'Semua'],
                    ['pro_plan', 'Paket Pro'],
                    ['digital_template', 'Template & E-Book'],
                    ['consulting', 'Jasa B2B'],
                  ] as const
                ).map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setCatFilter(k)}
                    className={`touch-target-pill min-h-[44px] sm:min-h-[38px] inline-flex items-center justify-center whitespace-nowrap rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                      catFilter === k
                        ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                        : 'text-[var(--muted)] hover:text-[var(--ink)]'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-5 sm:gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filteredProducts.map((product) => {
                const isSelected = selectedProduct.id === product.id;
                return (
                  <article
                    key={product.id}
                    data-testid={`product-card-${product.id}`}
                    className={`studio-panel flex flex-col justify-between p-5 sm:p-6 transition-colors ${
                      isSelected
                        ? 'border-[var(--accent)]'
                        : 'hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="space-y-3">
                      <div className="flex items-center justify-between gap-2 text-xs text-[var(--muted)]">
                        <span className="font-semibold text-[var(--accent)]">{product.audience}</span>
                        {product.popular && (
                          <span className="font-semibold text-[var(--ink)]">Rekomendasi</span>
                        )}
                      </div>
                      <h3 className="font-display text-lg font-bold leading-snug text-[var(--ink)]">
                        {product.title}
                      </h3>
                      <div className="flex items-baseline gap-1.5 font-mono tabular-nums">
                        <span className="text-2xl font-extrabold text-[var(--ink)]">
                          {formatIdr(product.priceIdr)}
                        </span>
                        <span className="text-xs text-[var(--muted)]">{product.billingLabel}</span>
                      </div>
                      <p className="text-xs leading-relaxed text-[var(--muted)]">{product.summary}</p>
                      <ul className="space-y-2 border-t border-[var(--border)] pt-3.5 text-xs text-[var(--ink)]/90">
                        {product.deliverables.map((d) => (
                          <li key={d} className="flex items-start gap-2">
                            <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-[var(--success)]" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleSelectProduct(product.id)}
                      className={`mt-6 min-h-[44px] w-full rounded-lg px-4 py-2.5 text-xs font-semibold transition-colors ${
                        isSelected
                          ? 'bg-[var(--accent)] text-[var(--accent-fg)]'
                          : 'border border-[var(--border)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--accent)]'
                      }`}
                    >
                      {isSelected ? 'Terpilih untuk Checkout' : 'Pilih Paket Ini'}
                    </button>
                  </article>
                );
              })}
            </div>
          </section>

          {/* Checkout & Direct QR/Rekening Section */}
          <section
            id="checkout"
            aria-label="Checkout dan pembayaran QRIS atau rekening"
            className="studio-panel min-w-0 overflow-hidden p-4 sm:p-7 space-y-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-4">
              <div>
                <div className="text-xs font-semibold text-[var(--accent)]">
                  Pembayaran Langsung &amp; Penerbitan Invoice
                </div>
                <h2 className="mt-1 font-display text-2xl font-bold text-[var(--ink)]">
                  Checkout {selectedProduct.title}
                </h2>
              </div>
              <div className="flex items-center gap-2 text-xs font-mono text-[var(--muted)]">
                <ShieldCheck size={15} className="text-[var(--success)]" />
                <span>
                  Gateway:{' '}
                  <strong className="text-[var(--ink)] uppercase">{config.paymentProvider}</strong>
                </span>
              </div>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.08fr_0.92fr] lg:items-start">
              {/* Left Form */}
              <form onSubmit={handleCreateProOrder} className="min-w-0 space-y-5">
                <div className="flex flex-wrap items-baseline justify-between gap-2 rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4">
                  <div>
                    <div className="text-[11px] font-medium text-[var(--muted)]">Paket Dipilih</div>
                    <div className="font-display text-base font-bold text-[var(--ink)]">
                      {selectedProduct.title}
                    </div>
                  </div>
                  <div className="font-mono text-xl font-extrabold text-[var(--accent)] tabular-nums">
                    {formatIdr(selectedProduct.priceIdr)}
                  </div>
                </div>

                <div className="grid gap-3.5 sm:grid-cols-2">
                  <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>Nama Lengkap / Pemesan</span>
                    <input
                      type="text"
                      required
                      value={buyerName}
                      onChange={(e) => setBuyerName(e.target.value)}
                      placeholder="cth. Budi Santoso, ST"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>Email Penerima Akses / File</span>
                    <input
                      type="email"
                      required
                      value={buyerEmail}
                      onChange={(e) => setBuyerEmail(e.target.value)}
                      placeholder="nama@gmail.com"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>No. WhatsApp (Opsional)</span>
                    <input
                      type="tel"
                      value={buyerWhatsapp}
                      onChange={(e) => setBuyerWhatsapp(e.target.value)}
                      placeholder="0812xxxxxxxx"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>

                  <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                    <span>Nama Perusahaan / Kop (Opsional)</span>
                    <input
                      type="text"
                      value={companyName}
                      onChange={(e) => setCompanyName(e.target.value)}
                      placeholder="PT Rekayasa Nusantara"
                      className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                    />
                  </label>
                </div>

                <div className="space-y-2">
                  <div className="text-xs font-semibold text-[var(--ink)]">Metode Pembayaran</div>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    {availablePaymentMethods.map((m) => {
                      const active = paymentMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          type="button"
                          onClick={() => setPaymentMethod(m.id)}
                          className={`min-h-[44px] rounded-lg border p-3 text-left transition-colors ${
                            active
                              ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                              : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
                          }`}
                        >
                          <div className="text-xs font-bold text-[var(--ink)]">{m.label}</div>
                          <div className="mt-0.5 text-[11px] text-[var(--muted)]">{m.desc}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {checkoutError && (
                  <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
                    {checkoutError}
                  </div>
                )}

                <button
                  type="submit"
                  data-testid="checkout-submit-btn"
                  disabled={submitting}
                  className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
                >
                  {submitting ? <Loader2 size={16} className="animate-spin" /> : <CreditCard size={16} />}
                  Buat Invoice &amp; Aktifkan Berlangganan
                </button>
              </form>

              {/* Right Column: Live QR & Rekening OR Generated Invoice */}
              <div className="min-w-0 space-y-4">
                {activeOrder ? (
                  <div
                    data-testid="checkout-invoice-card"
                    className="rounded-xl border border-[var(--border)] bg-[var(--bg)] p-5 space-y-4"
                  >
                    <div className="flex items-start justify-between gap-2 border-b border-[var(--border)] pb-3">
                      <div>
                        <div className="text-[11px] font-medium text-[var(--muted)]">Invoice Resmi</div>
                        <div className="mt-0.5 flex items-center gap-1.5 font-mono text-sm font-bold text-[var(--ink)]">
                          <span>{activeOrder.id}</span>
                          <button
                            type="button"
                            onClick={() => copyValue('inv', activeOrder.id)}
                            aria-label="Salin ID Invoice"
                            className="rounded p-1 text-[var(--muted)] hover:text-[var(--ink)]"
                          >
                            {copiedKey === 'inv' ? (
                              <Check size={13} className="text-[var(--success)]" />
                            ) : (
                              <Copy size={13} />
                            )}
                          </button>
                        </div>
                      </div>
                      <span
                        className={`font-mono text-xs font-bold uppercase ${
                          activeOrder.status === 'paid'
                            ? 'text-[var(--success)]'
                            : activeOrder.status === 'pending'
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--danger)]'
                        }`}
                      >
                        {activeOrder.status === 'paid'
                          ? 'Lunas'
                          : activeOrder.status === 'pending'
                            ? 'Menunggu Bayar'
                            : activeOrder.status}
                      </span>
                    </div>

                    <div className="space-y-1.5 font-mono text-xs tabular-nums">
                      <div className="flex justify-between gap-2">
                        <span className="text-[var(--muted)]">Paket:</span>
                        <span className="font-sans font-semibold text-right text-[var(--ink)]">
                          {activeOrder.productTitle}
                        </span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[var(--muted)]">Pemesan:</span>
                        <span className="font-sans text-[var(--ink)]">{activeOrder.buyerName}</span>
                      </div>
                      <div className="flex justify-between gap-2">
                        <span className="text-[var(--muted)]">Total:</span>
                        <span className="text-base font-extrabold text-[var(--accent)]">
                          {formatIdr(activeOrder.amountIdr)}
                        </span>
                      </div>
                    </div>

                    {activeOrder.status === 'paid' ? (
                      <div className="rounded-lg border border-[var(--success)]/35 bg-[var(--success)]/10 p-3 text-xs text-[var(--success)] space-y-1">
                        <div className="font-bold">Pembayaran Terkonfirmasi Lunas</div>
                        <p className="text-[var(--ink)]/85">
                          Akses Pro / paket digital Anda telah aktif.
                        </p>
                      </div>
                    ) : (
                      <div className="space-y-3 border-t border-[var(--border)] pt-3">
                        {activeOrder.checkoutUrl && (
                          <a
                            href={activeOrder.checkoutUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-[42px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90"
                          >
                            Bayar via Gateway ({activeOrder.gatewayProvider.toUpperCase()})
                            <ExternalLink size={14} />
                          </a>
                        )}

                        {instructions.length > 0 && (
                          <div className="rounded-lg border border-[var(--border)] bg-[var(--surface)] p-3 space-y-1.5">
                            {instructions.map((step) => (
                              <div key={step} className="text-[11px] leading-relaxed text-[var(--ink)]/85">
                                • {step}
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="flex flex-wrap gap-2">
                          <button
                            type="button"
                            onClick={refreshOrderStatus}
                            disabled={checkingOrder}
                            className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-2 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                          >
                            <RefreshCw size={13} className={checkingOrder ? 'animate-spin' : ''} />
                            Cek Status
                          </button>
                          {waHref && (
                            <a
                              href={waHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex min-h-[44px] flex-1 items-center justify-center gap-1.5 rounded-lg border border-[var(--success)]/40 bg-[var(--success)]/10 px-3 py-2 text-xs font-semibold text-[var(--success)] hover:opacity-90"
                            >
                              Konfirmasi WA
                              <ExternalLink size={12} />
                            </a>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                ) : null}

                {renderDirectPaymentSection(true)}
              </div>
            </div>
          </section>
        </>
      )}

      {/* TAB 2: SUPPORT PENGEMBANG & DONASI */}
      {pageTab === 'donasi' && (
        <section
          id="donasi"
          aria-label="Support pengembang dan donasi"
          className="grid gap-6 lg:grid-cols-[0.95fr_1.05fr] lg:items-start"
        >
          {/* Left: Direct Bank Mandiri & Payment Link Card */}
          <div className="studio-panel min-w-0 overflow-hidden p-4 sm:p-7 space-y-5">
            <div className="space-y-1.5 border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
                {hasCustomQr ? <QrCode size={15} /> : <Landmark size={15} />}
                <span>{hasCustomQr ? 'Scan QR atau Transfer Langsung' : 'Transfer Rekening Bank & Tautan Dukungan'}</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                {hasCustomQr ? 'QRIS & Rekening Donasi' : 'Rekening Donasi & Dukungan'}
              </h2>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Setiap dukungan Anda membantu biaya server dan pengembangan simulasi matematika, fisika, serta teknik mesin gratis bagi pelajar Indonesia.
              </p>
            </div>

            {renderDirectPaymentSection(false)}

            <div className="space-y-2 border-t border-[var(--border)] pt-3 text-xs text-[var(--muted)]">
              <div className="flex items-center gap-2 text-[var(--ink)]">
                <FileSpreadsheet size={14} className="shrink-0 text-[var(--accent)]" />
                <span>100% dukungan disalurkan ke riset modul &amp; biaya infrastruktur</span>
              </div>
              <div className="flex items-center gap-2 text-[var(--ink)]">
                <Building2 size={14} className="shrink-0 text-[var(--accent)]" />
                <span>
                  {hasCustomQr
                    ? 'Mendukung seluruh m-Banking & e-Wallet berlogo QRIS'
                    : `Transfer mudah via Livin' by Mandiri atau antar-bank ke No. Rek ${config.bankAccountNumber || '1560022485165'}`}
                </span>
              </div>
              <div className="flex items-center gap-2 text-[var(--ink)]">
                <Smartphone size={14} className="shrink-0 text-[var(--accent)]" />
                <span>Bisa langsung salin nomor rekening atau bagikan tautan dukungan</span>
              </div>
            </div>
          </div>

          {/* Right: Donation Presets + Optional Receipt Generator */}
          <div className="studio-panel min-w-0 overflow-hidden p-4 sm:p-7 space-y-5">
            <div className="space-y-1.5 border-b border-[var(--border)] pb-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-[var(--accent)]">
                <Heart size={15} />
                <span>Apresiasi &amp; Catatan Dukungan</span>
              </div>
              <h2 className="font-display text-2xl font-bold text-[var(--ink)]">
                Kirim Dukungan untuk Pengembang
              </h2>
              <p className="text-xs leading-relaxed text-[var(--muted)]">
                Pilih nominal dukungan untuk mencatat tanda terima dan mengirim pesan/usulan materi baru.
              </p>
            </div>

            {/* Donation Presets Grid */}
            <div className="grid grid-cols-1 min-[420px]:grid-cols-2 gap-2.5">
              {DONATION_PRODUCTS.map((item) => {
                const active = selectedDonationId === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    data-testid={`donation-preset-${item.id}`}
                    onClick={() => {
                      setSelectedDonationId(item.id);
                      setActiveOrder(null);
                      setCheckoutError(null);
                    }}
                    className={`rounded-xl border p-3.5 text-left transition-colors ${
                      active
                        ? 'border-[var(--accent)] bg-[var(--accent-soft)]'
                        : 'border-[var(--border)] bg-[var(--bg)] hover:border-[var(--border-strong)]'
                    }`}
                  >
                    <div className="text-[11px] font-medium text-[var(--muted)]">{item.audience}</div>
                    <div className="mt-0.5 text-xs font-bold text-[var(--ink)]">{item.title}</div>
                    <div className="mt-1.5 font-mono text-sm font-extrabold text-[var(--accent)] tabular-nums">
                      {item.id === 'donasi-kustom' ? 'Nominal Bebas' : formatIdr(item.priceIdr)}
                    </div>
                  </button>
                );
              })}
            </div>

            <form onSubmit={handleCreateDonationOrder} className="space-y-4">
              {selectedDonation.id === 'donasi-kustom' && (
                <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Nominal Donasi (Rp, min. 5.000)</span>
                  <input
                    type="number"
                    min={5000}
                    max={50000000}
                    step={1000}
                    required
                    value={customDonationAmount}
                    onChange={(e) => setCustomDonationAmount(e.target.value)}
                    placeholder="25000"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-sm font-bold text-[var(--ink)] tabular-nums focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              )}

              <div className="grid gap-3.5 sm:grid-cols-2">
                <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Nama Pendukung</span>
                  <input
                    type="text"
                    required
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="cth. Andi / Mahasiswa Mesin"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>

                <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Email (Opsional)</span>
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="nama@gmail.com"
                    className="min-h-[44px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-sm text-[var(--ink)] focus:border-[var(--accent)] focus:outline-none"
                  />
                </label>
              </div>

              <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                <span>Pesan / Usulan Materi untuk Pengembang (Opsional)</span>
                <textarea
                  rows={2}
                  maxLength={240}
                  value={donorMessage}
                  onChange={(e) => setDonorMessage(e.target.value)}
                  placeholder="cth. Semangat terus kembangkan lab mekanika dan kalkulus!"
                  className="w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] p-3 text-xs text-[var(--ink)] placeholder:text-[var(--muted)] focus:border-[var(--accent)] focus:outline-none"
                />
              </label>

              {checkoutError && (
                <div className="rounded-lg border border-[var(--danger)]/40 bg-[var(--danger)]/10 p-3 text-xs text-[var(--danger)]">
                  {checkoutError}
                </div>
              )}

              <button
                type="submit"
                data-testid="donation-submit-btn"
                disabled={submitting}
                className="inline-flex min-h-[44px] w-full items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-5 py-2.5 text-sm font-semibold text-[var(--accent-fg)] transition-opacity hover:opacity-90 disabled:opacity-60"
              >
                {submitting ? <Loader2 size={16} className="animate-spin" /> : <Heart size={16} />}
                Catat Dukungan ({formatIdr(effectiveDonationAmount)})
              </button>
            </form>

            {activeOrder && activeOrder.category === 'donation' && (
              <div
                data-testid="donation-receipt-card"
                className="rounded-xl border border-[var(--success)]/35 bg-[var(--success)]/10 p-4 space-y-2.5 text-xs"
              >
                <div className="flex items-center justify-between gap-2 font-bold text-[var(--ink)]">
                  <span>Tanda Terima Dukungan Tercatat</span>
                  <span className="font-mono text-[var(--success)]">{activeOrder.id}</span>
                </div>
                <p className="text-[var(--ink)]/85 leading-relaxed">
                  Terima kasih <strong>{activeOrder.buyerName}</strong> atas dukungan sebesar{' '}
                  <strong className="font-mono tabular-nums">{formatIdr(activeOrder.amountIdr)}</strong>. Silakan selesaikan transfer lewat{' '}
                  {hasCustomQr ? 'QRIS / rekening' : `${config.bankName || 'Bank Mandiri'} (${config.bankAccountNumber || '1560022485165'})`} di samping.
                </p>
                <div className="flex flex-wrap gap-2 pt-1">
                  {activeOrder.checkoutUrl && (
                    <a
                      href={activeOrder.checkoutUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg bg-[var(--accent)] px-3.5 py-2 font-semibold text-[var(--accent-fg)]"
                    >
                      Buka Link Donasi <ExternalLink size={12} />
                    </a>
                  )}
                  {waHref && (
                    <a
                      href={waHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
                    >
                      Konfirmasi ke Pengembang <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>
            )}
          </div>
        </section>
      )}

      {/* Curated Affiliate & Software Recommendations */}
      <div id="rekomendasi">
        <CuratedRecommendations
          title="Rekomendasi Software CAD/FEA, Literatur Teknik & Sertifikasi"
        />
      </div>

      {/* AdSense / Sponsor Placement */}
      <div id="sponsor" className="space-y-3">
        <CuratedAdSlot placement="layanan" />
      </div>
    </div>
  );
}
