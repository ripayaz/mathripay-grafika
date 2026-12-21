import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  CreditCard,
  Download,
  ExternalLink,
  ImagePlus,
  Loader2,
  Plus,
  RefreshCw,
  Save,
  Trash2,
} from 'lucide-react';
import {
  DEFAULT_AFFILIATES,
  formatIdr,
  type AffiliateItem,
  type PaymentProviderId,
  type PublicMonetizationConfig,
} from '../data/monetization';
import QrCodeBox from './QrCodeBox';
import { clearMonetizationConfigCache } from './CuratedRecommendations';

interface AdminOrderRecord {
  id: string;
  productId: string;
  productTitle: string;
  category: string;
  buyerName: string;
  buyerEmail: string;
  buyerWhatsapp: string;
  companyName: string;
  amountIdr: number;
  paymentMethod: string;
  gatewayProvider: string;
  gatewayRef: string;
  checkoutUrl: string;
  status: 'pending' | 'paid' | 'expired' | 'cancelled';
  notes: string;
  createdAt: string;
  paidAt: string;
}

interface AdminMonetizationResponse {
  ok: boolean;
  config: PublicMonetizationConfig;
  orders: AdminOrderRecord[];
  affiliateClicks: { totalClicks: number; byItem: Record<string, number> };
  summary: {
    totalOrders: number;
    paidCount: number;
    pendingCount: number;
    paidRevenueIdr: number;
    totalAffiliateClicks: number;
  };
}

export default function OwnerMonetizationPanel({
  getOwnerHeaders,
  downloadProtectedFile,
}: {
  getOwnerHeaders: () => Promise<Record<string, string>>;
  downloadProtectedFile: (url: string, filename: string, key: string) => Promise<void>;
}) {
  const [data, setData] = useState<AdminMonetizationResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [orderFilter, setOrderFilter] = useState<'all' | 'pending' | 'paid' | 'donation' | 'cancelled'>('all');
  const [updatingOrderId, setUpdatingOrderId] = useState<string | null>(null);

  // Editable config states
  const [adsEnabled, setAdsEnabled] = useState(true);
  const [adsenseClientId, setAdsenseClientId] = useState('');
  const [affiliateEnabled, setAffiliateEnabled] = useState(true);
  const [paymentProvider, setPaymentProvider] = useState<PaymentProviderId>('qris_hybrid');
  const [midtransIsProduction, setMidtransIsProduction] = useState(false);
  const [midtransClientKey, setMidtransClientKey] = useState('');
  const [qrisMerchantName, setQrisMerchantName] = useState('mathripay.grafika Studio');
  const [qrisNmid, setQrisNmid] = useState('');
  const [qrisImageUrl, setQrisImageUrl] = useState('');
  const [qrisPayload, setQrisPayload] = useState('');
  const [bankName, setBankName] = useState('Bank Mandiri');
  const [bankAccountNumber, setBankAccountNumber] = useState('1560022485165');
  const [bankAccountHolder, setBankAccountHolder] = useState('Ahmad Rifai');
  const [ewalletInfo, setEwalletInfo] = useState('');
  const [bankTransferInfo, setBankTransferInfo] = useState('');
  const [ownerWhatsapp, setOwnerWhatsapp] = useState('');
  const [externalProLink, setExternalProLink] = useState('');
  const [externalBundleLink, setExternalBundleLink] = useState('');
  const [donationLink, setDonationLink] = useState('');
  const [affiliates, setAffiliates] = useState<AffiliateItem[]>(DEFAULT_AFFILIATES);

  const hydrateConfig = (cfg: PublicMonetizationConfig) => {
    setAdsEnabled(cfg.adsEnabled);
    setAdsenseClientId(cfg.adsenseClientId || '');
    setAffiliateEnabled(cfg.affiliateEnabled);
    setPaymentProvider(cfg.paymentProvider);
    setMidtransIsProduction(cfg.midtransIsProduction);
    setMidtransClientKey(cfg.midtransClientKey || '');
    setQrisMerchantName(cfg.qrisMerchantName || 'mathripay.grafika Studio');
    setQrisNmid(cfg.qrisNmid || '');
    setQrisImageUrl(cfg.qrisImageUrl || '');
    setQrisPayload(cfg.qrisPayload || '');
    setBankName(cfg.bankName || 'Bank Mandiri');
    setBankAccountNumber(cfg.bankAccountNumber || '1560022485165');
    setBankAccountHolder(cfg.bankAccountHolder || 'Ahmad Rifai');
    setEwalletInfo(cfg.ewalletInfo || '');
    setBankTransferInfo(cfg.bankTransferInfo || '');
    setOwnerWhatsapp(cfg.ownerWhatsapp || '');
    setExternalProLink(cfg.externalProLink || '');
    setExternalBundleLink(cfg.externalBundleLink || '');
    setDonationLink(cfg.donationLink || '');
    setAffiliates(cfg.affiliates?.length ? cfg.affiliates : DEFAULT_AFFILIATES);
  };

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/monetization', { headers });
      if (!resp.ok) throw new Error('Gagal memuat pengaturan monetisasi.');
      const json: AdminMonetizationResponse = await resp.json();
      setData(json);
      hydrateConfig(json.config);
    } catch (e) {
      setMsg({ ok: false, text: e instanceof Error ? e.message : 'Gagal memuat data.' });
    } finally {
      setLoading(false);
    }
  }, [getOwnerHeaders]);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const handleSaveConfig = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch('/api/admin/monetization', {
        method: 'PUT',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({
          adsEnabled,
          adsenseClientId,
          affiliateEnabled,
          paymentProvider,
          midtransIsProduction,
          midtransClientKey,
          qrisMerchantName,
          qrisNmid,
          qrisImageUrl,
          qrisPayload,
          bankName,
          bankAccountNumber,
          bankAccountHolder,
          ewalletInfo,
          bankTransferInfo,
          ownerWhatsapp,
          externalProLink,
          externalBundleLink,
          donationLink,
          affiliates,
        }),
      });
      const json = await resp.json();
      if (!resp.ok || !json.ok) throw new Error(json.error || 'Gagal menyimpan konfigurasi.');
      clearMonetizationConfigCache();
      setMsg({ ok: true, text: 'Konfigurasi pembayaran, iklan & afiliasi berhasil disimpan.' });
      await loadData();
    } catch (err) {
      setMsg({ ok: false, text: err instanceof Error ? err.message : 'Gagal menyimpan.' });
    } finally {
      setSaving(false);
    }
  };

  const handleOrderStatus = async (orderId: string, status: AdminOrderRecord['status']) => {
    setUpdatingOrderId(orderId);
    try {
      const headers = await getOwnerHeaders();
      const resp = await fetch(`/api/admin/orders/${encodeURIComponent(orderId)}`, {
        method: 'PATCH',
        headers: { ...headers, 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      if (resp.ok) {
        await loadData();
      }
    } finally {
      setUpdatingOrderId(null);
    }
  };

  const addAffiliateRow = () => {
    setAffiliates((prev) => [
      ...prev,
      {
        id: `aff-${Date.now().toString(36)}`,
        title: 'Program / Produk Partner Baru',
        category: 'Referensi Teknik',
        discipline: 'semua',
        partner: 'Nama Partner',
        description: 'Deskripsi singkat manfaat produk atau program untuk insinyur.',
        ctaLabel: 'Lihat Program',
        url: 'https://mathripay-grafika-c138.vercel.app',
        badgeText: 'Rekomendasi',
      },
    ]);
  };

  const handleQrisFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(png|jpeg|jpg|webp)$/i.test(file.type)) {
      setMsg({ ok: false, text: 'Format gambar QRIS harus PNG, JPG, atau WEBP.' });
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxSide = 640;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.88);
        if (compressed.length > 460000) {
          setMsg({ ok: false, text: 'Ukuran gambar terlalu besar setelah dikompres. Pilih file lebih kecil.' });
          return;
        }
        setQrisImageUrl(compressed);
        setMsg({ ok: true, text: 'Gambar QRIS siap disimpan. Klik Simpan Pengaturan untuk mempublikasikan.' });
      };
      if (typeof reader.result === 'string') img.src = reader.result;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const filteredOrders = useMemo(() => {
    const list = data?.orders || [];
    if (orderFilter === 'all') return list;
    if (orderFilter === 'donation') return list.filter((o) => o.category === 'donation');
    return list.filter((o) => o.status === orderFilter);
  }, [data?.orders, orderFilter]);

  if (loading && !data) {
    return (
      <div className="rounded-xl border border-[var(--border)] bg-[var(--surface)] p-8 text-center text-xs text-[var(--muted)]">
        <Loader2 size={18} className="mx-auto mb-2 animate-spin text-[var(--accent)]" />
        Memuat data monetisasi &amp; pesanan...
      </div>
    );
  }

  return (
    <div className="min-w-0 space-y-6">
      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
          <div className="truncate text-[11px] sm:text-xs font-medium text-[var(--muted)]">Pendapatan Lunas</div>
          <div className="mt-1.5 truncate font-display text-lg sm:text-2xl font-bold text-[var(--success)] tabular-nums">
            {formatIdr(data?.summary.paidRevenueIdr ?? 0)}
          </div>
          <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)] tabular-nums">
            {data?.summary.paidCount ?? 0} pesanan lunas
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
          <div className="truncate text-[11px] sm:text-xs font-medium text-[var(--muted)]">Menunggu Verifikasi</div>
          <div className="mt-1.5 font-display text-lg sm:text-2xl font-bold text-[var(--warning)] tabular-nums">
            {data?.summary.pendingCount ?? 0}
          </div>
          <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)] tabular-nums">
            Total {data?.summary.totalOrders ?? 0} invoice
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
          <div className="truncate text-[11px] sm:text-xs font-medium text-[var(--muted)]">Klik Afiliasi</div>
          <div className="mt-1.5 font-display text-lg sm:text-2xl font-bold text-[var(--accent)] tabular-nums">
            {data?.summary.totalAffiliateClicks ?? 0}
          </div>
          <div className="mt-1 truncate text-[10px] sm:text-[11px] text-[var(--muted)]">
            {affiliates.length} item aktif
          </div>
        </div>

        <div className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-3.5 sm:p-5">
          <div className="truncate text-[11px] sm:text-xs font-medium text-[var(--muted)]">Gateway Server</div>
          <div className="mt-1.5 space-y-1 font-mono text-[10px] sm:text-[11px]">
            <div className="flex justify-between gap-1">
              <span className="text-[var(--muted)]">Midtrans:</span>
              <span className={`truncate ${data?.config.serverGateways.midtransConfigured ? 'text-[var(--success)] font-semibold' : 'text-[var(--muted)]'}`}>
                {data?.config.serverGateways.midtransConfigured ? 'Siap' : 'Manual'}
              </span>
            </div>
            <div className="flex justify-between gap-1">
              <span className="text-[var(--muted)]">Xendit/Mayar:</span>
              <span className={`truncate ${data?.config.serverGateways.xenditConfigured || data?.config.serverGateways.mayarConfigured ? 'text-[var(--success)] font-semibold' : 'text-[var(--muted)]'}`}>
                {data?.config.serverGateways.xenditConfigured || data?.config.serverGateways.mayarConfigured ? 'Siap' : 'QRIS'}
              </span>
            </div>
          </div>
        </div>
      </div>

      {msg && (
        <div
          className={`rounded-xl border p-3.5 text-xs ${
            msg.ok
              ? 'border-[var(--success)]/40 bg-[var(--success)]/10 text-[var(--success)]'
              : 'border-[var(--danger)]/40 bg-[var(--danger)]/10 text-[var(--danger)]'
          }`}
        >
          {msg.text}
        </div>
      )}

      {/* Orders Management */}
      <section className="min-w-0 rounded-xl border border-[var(--border)] bg-[var(--surface)] overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] px-4 py-3.5 sm:px-5 sm:py-4">
          <div className="min-w-0">
            <h2 className="font-display text-base font-bold text-[var(--ink)]">
              Daftar Invoice &amp; Pesanan ({filteredOrders.length})
            </h2>
            <p className="text-xs text-[var(--muted)]">
              Konfirmasi pembayaran manual/QRIS untuk langsung mengaktifkan hak Pro pada email pembeli.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
            <div className="flex flex-wrap items-center gap-1 w-full sm:w-auto rounded-lg border border-[var(--border)] bg-[var(--surface-subtle)] p-1">
              {(
                [
                  ['all', 'Semua'],
                  ['pending', 'Menunggu'],
                  ['paid', 'Lunas'],
                  ['donation', 'Donasi'],
                  ['cancelled', 'Batal'],
                ] as const
              ).map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setOrderFilter(k)}
                  className={`rounded-md px-2.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap ${
                    orderFilter === k
                      ? 'bg-[var(--surface)] text-[var(--ink)] shadow-sm'
                      : 'text-[var(--muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  {lbl}
                </button>
              ))}
            </div>
            <button
              type="button"
              onClick={() => void loadData()}
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <RefreshCw size={13} />
              Muat Ulang
            </button>
            <button
              type="button"
              onClick={() =>
                void downloadProtectedFile(
                  '/api/admin/orders/export.csv',
                  'mathripay-pesanan-pembayaran.csv',
                  'orders-csv'
                )
              }
              className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <Download size={13} />
              CSV Pesanan
            </button>
          </div>
        </div>

        {filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-xs text-[var(--muted)]">
            Belum ada transaksi pembayaran pada filter ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-[var(--muted)]">
                  <th className="px-4 py-2.5 font-semibold">Invoice</th>
                  <th className="px-4 py-2.5 font-semibold">Pembeli</th>
                  <th className="px-4 py-2.5 font-semibold">Produk / Paket</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Nominal</th>
                  <th className="px-4 py-2.5 font-semibold">Status</th>
                  <th className="px-4 py-2.5 font-semibold text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border)]">
                {filteredOrders.map((o) => (
                  <tr key={o.id} className="hover:bg-[var(--surface-subtle)]/40">
                    <td className="px-4 py-3 font-mono whitespace-nowrap">
                      <div className="font-semibold text-[var(--ink)]">{o.id}</div>
                      <div className="text-[10px] text-[var(--muted)]">
                        {o.paymentMethod} · {o.gatewayProvider}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-semibold text-[var(--ink)]">{o.buyerName}</div>
                      <div className="text-[11px] text-[var(--muted)]">{o.buyerEmail}</div>
                      {o.companyName && (
                        <div className="text-[10px] text-[var(--accent)]">{o.companyName}</div>
                      )}
                    </td>
                    <td className="px-4 py-3 font-medium text-[var(--ink)]">
                      <div>{o.productTitle}</div>
                      {o.notes && (
                        <div className="mt-0.5 text-[11px] italic text-[var(--muted)]">
                          &ldquo;{o.notes}&rdquo;
                        </div>
                      )}
                    </td>
                    <td className="px-4 py-3 text-right font-mono font-bold text-[var(--ink)] tabular-nums whitespace-nowrap">
                      {formatIdr(o.amountIdr)}
                    </td>
                    <td className="px-4 py-3 font-mono font-semibold whitespace-nowrap">
                      <span
                        className={
                          o.status === 'paid'
                            ? 'text-[var(--success)]'
                            : o.status === 'pending'
                              ? 'text-[var(--warning)]'
                              : 'text-[var(--danger)]'
                        }
                      >
                        {o.status === 'paid' ? 'Lunas' : o.status === 'pending' ? 'Menunggu' : o.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-1.5">
                        {o.status !== 'paid' && (
                          <button
                            type="button"
                            disabled={updatingOrderId === o.id}
                            onClick={() => void handleOrderStatus(o.id, 'paid')}
                            className="inline-flex items-center gap-1 rounded-md border border-[var(--success)]/40 bg-[var(--success)]/10 px-2.5 py-1 text-[11px] font-semibold text-[var(--success)] hover:opacity-90"
                          >
                            <CheckCircle2 size={12} />
                            Tandai Lunas
                          </button>
                        )}
                        {o.status === 'pending' && (
                          <button
                            type="button"
                            disabled={updatingOrderId === o.id}
                            onClick={() => void handleOrderStatus(o.id, 'cancelled')}
                            className="rounded-md border border-[var(--border)] px-2.5 py-1 text-[11px] font-semibold text-[var(--muted)] hover:text-[var(--danger)]"
                          >
                            Batalkan
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Gateway + AdSense Config Form */}
      <form
        onSubmit={handleSaveConfig}
        className="min-w-0 overflow-hidden rounded-xl border border-[var(--border)] bg-[var(--surface)] p-4 sm:p-6 space-y-5 sm:space-y-6"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--border)] pb-3.5">
          <div className="flex min-w-0 items-center gap-2">
            <CreditCard size={17} className="shrink-0 text-[var(--accent)]" />
            <h2 className="font-display text-sm sm:text-base font-bold text-[var(--ink)]">
              Pengaturan Gerbang Pembayaran &amp; Slot Iklan
            </h2>
          </div>
          <button
            type="submit"
            disabled={saving}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-[var(--accent)] px-4 py-2 text-xs font-semibold text-[var(--accent-fg)] hover:opacity-90 disabled:opacity-60"
          >
            {saving ? <Loader2 size={14} className="animate-spin" /> : <Save size={14} />}
            Simpan Pengaturan
          </button>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Mode Gerbang Pembayaran</span>
            <select
              value={paymentProvider}
              onChange={(e) => setPaymentProvider(e.target.value as PaymentProviderId)}
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            >
              <option value="qris_hybrid">QRIS / Transfer / Link Checkout (Siap Langsung)</option>
              <option value="midtrans">Midtrans Snap API</option>
              <option value="xendit">Xendit Invoice API</option>
              <option value="mayar">Mayar Payment API</option>
            </select>
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Nama Merchant QRIS</span>
            <input
              type="text"
              value={qrisMerchantName}
              onChange={(e) => setQrisMerchantName(e.target.value)}
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>NMID QRIS (Opsional)</span>
            <input
              type="text"
              value={qrisNmid}
              onChange={(e) => setQrisNmid(e.target.value)}
              placeholder="ID1020..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>No. WhatsApp Konfirmasi (628...)</span>
            <input
              type="text"
              value={ownerWhatsapp}
              onChange={(e) => setOwnerWhatsapp(e.target.value)}
              placeholder="62812xxxxxxxx"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Link Checkout Eksternal Paket Pro (Mayar/Lynk.id)</span>
            <input
              type="url"
              value={externalProLink}
              onChange={(e) => setExternalProLink(e.target.value)}
              placeholder="https://..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Link Checkout Produk Digital (Mayar/Lynk.id)</span>
            <input
              type="url"
              value={externalBundleLink}
              onChange={(e) => setExternalBundleLink(e.target.value)}
              placeholder="https://..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Link Donasi Eksternal (Saweria/Trakteer/Mayar)</span>
            <input
              type="url"
              value={donationLink}
              onChange={(e) => setDonationLink(e.target.value)}
              placeholder="https://saweria.co/..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Nama Bank Penerima</span>
            <input
              type="text"
              value={bankName}
              onChange={(e) => setBankName(e.target.value)}
              placeholder="cth. BCA / Bank Mandiri / BRI"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Nomor Rekening Bank</span>
            <input
              type="text"
              value={bankAccountNumber}
              onChange={(e) => setBankAccountNumber(e.target.value)}
              placeholder="cth. 1234567890"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Atas Nama Rekening</span>
            <input
              type="text"
              value={bankAccountHolder}
              onChange={(e) => setBankAccountHolder(e.target.value)}
              placeholder="cth. Ahmad Rifai"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Info E-Wallet (GoPay / DANA / OVO)</span>
            <input
              type="text"
              value={ewalletInfo}
              onChange={(e) => setEwalletInfo(e.target.value)}
              placeholder="cth. DANA / GoPay: 0812... a.n. Ahmad Rifai"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)] sm:col-span-2">
            <span>Catatan Tambahan Transfer (Opsional)</span>
            <input
              type="text"
              value={bankTransferInfo}
              onChange={(e) => setBankTransferInfo(e.target.value)}
              placeholder="Sertakan kode invoice saat transfer atau konfirmasi via WhatsApp..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 text-xs text-[var(--ink)]"
            />
          </label>

          {/* QRIS Image Upload / URL / Payload + Live Preview */}
          <div className="min-w-0 overflow-hidden sm:col-span-2 lg:col-span-3 rounded-xl border border-[var(--border)] bg-[var(--bg)] p-3.5 sm:p-4">
            <div className="grid gap-4 md:grid-cols-[1.2fr_0.8fr] md:items-start">
              <div className="min-w-0 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-bold text-[var(--ink)]">
                      Gambar QRIS atau String Payload QRIS
                    </div>
                    <p className="text-[11px] text-[var(--muted)]">
                      Unggah foto/PNG QRIS statis Anda atau tempel URL gambar / string QRIS agar tampil langsung di halaman Akses Pro &amp; Donasi.
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]">
                      <ImagePlus size={13} />
                      Unggah Gambar QRIS
                      <input
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={handleQrisFileUpload}
                        className="hidden"
                      />
                    </label>
                    {qrisImageUrl && (
                      <button
                        type="button"
                        onClick={() => setQrisImageUrl('')}
                        className="rounded-lg border border-[var(--border)] px-2.5 py-1.5 text-xs font-semibold text-[var(--danger)] hover:border-[var(--danger)]"
                      >
                        Hapus QR
                      </button>
                    )}
                  </div>
                </div>

                <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>URL Gambar QRIS (jika tidak unggah file)</span>
                  <input
                    type="text"
                    value={qrisImageUrl.startsWith('data:') ? '[Gambar QRIS Terunggah]' : qrisImageUrl}
                    readOnly={qrisImageUrl.startsWith('data:')}
                    onChange={(e) => setQrisImageUrl(e.target.value)}
                    placeholder="https://.../qris-anda.png"
                    className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--ink)]"
                  />
                </label>

                <label className="block space-y-1 text-xs font-semibold text-[var(--ink)]">
                  <span>Atau Tempel String EMV QRIS (Opsional, 000201...)</span>
                  <input
                    type="text"
                    value={qrisPayload}
                    onChange={(e) => setQrisPayload(e.target.value)}
                    placeholder="00020101021126..."
                    className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 font-mono text-xs text-[var(--ink)]"
                  />
                </label>
              </div>

              <QrCodeBox
                qrisImageUrl={qrisImageUrl}
                qrisPayload={qrisPayload}
                fallbackValue={donationLink || externalProLink || 'https://mathripay-grafika-c138.vercel.app/layanan?tab=donasi'}
                merchantName={qrisMerchantName}
                nmid={qrisNmid}
                size={152}
              />
            </div>
          </div>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Google AdSense Publisher ID (ca-pub-...)</span>
            <input
              type="text"
              value={adsenseClientId}
              onChange={(e) => setAdsenseClientId(e.target.value)}
              placeholder="ca-pub-1234567890123456"
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
            />
          </label>

          <label className="space-y-1 text-xs font-semibold text-[var(--ink)]">
            <span>Midtrans Client Key (Jika Pakai Snap)</span>
            <input
              type="text"
              value={midtransClientKey}
              onChange={(e) => setMidtransClientKey(e.target.value)}
              placeholder="SB-Mid-client-..."
              className="min-h-[38px] w-full rounded-lg border border-[var(--border)] bg-[var(--bg)] px-3 font-mono text-xs text-[var(--ink)]"
            />
          </label>

          <div className="flex flex-wrap items-center gap-4 pt-2 sm:col-span-2 lg:col-span-3">
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={adsEnabled}
                onChange={(e) => setAdsEnabled(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Tampilkan Slot Iklan / Sponsor
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={affiliateEnabled}
                onChange={(e) => setAffiliateEnabled(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Tampilkan Rekomendasi Afiliasi
            </label>
            <label className="inline-flex items-center gap-2 text-xs font-semibold text-[var(--ink)] cursor-pointer">
              <input
                type="checkbox"
                checked={midtransIsProduction}
                onChange={(e) => setMidtransIsProduction(e.target.checked)}
                className="accent-[var(--accent)]"
              />
              Midtrans Produksi (Non-Sandbox)
            </label>
          </div>
        </div>

        {/* Curated Affiliate Items Editor */}
        <div className="border-t border-[var(--border)] pt-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h3 className="font-display text-sm font-bold text-[var(--ink)]">
                Katalog Tautan Afiliasi Terkurasi ({affiliates.length})
              </h3>
              <p className="text-[11px] text-[var(--muted)]">
                Ubah tautan partner afiliasi Anda di bawah ini lalu klik Simpan Pengaturan.
              </p>
            </div>
            <button
              type="button"
              onClick={addAffiliateRow}
              className="inline-flex items-center gap-1.5 rounded-lg border border-[var(--border)] px-3 py-1.5 text-xs font-semibold text-[var(--ink)] hover:border-[var(--accent)]"
            >
              <Plus size={13} />
              Tambah Item Afiliasi
            </button>
          </div>

          <div className="space-y-3">
            {affiliates.map((item, idx) => {
              const clicks = data?.affiliateClicks.byItem[item.id] ?? 0;
              return (
                <div
                  key={item.id}
                  className="rounded-lg border border-[var(--border)] bg-[var(--bg)] p-4 space-y-3"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <span className="font-mono font-semibold text-[var(--accent)] tabular-nums">
                      #{idx + 1} · {clicks} klik tercatat
                    </span>
                    <div className="flex items-center gap-2">
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[11px] text-[var(--muted)] hover:text-[var(--ink)]"
                      >
                        Uji Tautan <ExternalLink size={11} />
                      </a>
                      <button
                        type="button"
                        onClick={() => setAffiliates((prev) => prev.filter((_, i) => i !== idx))}
                        className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--danger)] hover:underline"
                      >
                        <Trash2 size={12} />
                        Hapus
                      </button>
                    </div>
                  </div>

                  <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                    <input
                      type="text"
                      value={item.title}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, title: e.target.value } : x))
                        )
                      }
                      placeholder="Judul produk / kursus"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)] sm:col-span-2"
                    />
                    <select
                      value={item.category}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) =>
                            i === idx
                              ? { ...x, category: e.target.value as AffiliateItem['category'] }
                              : x
                          )
                        )
                      }
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                    >
                      <option value="CAD & CAE">CAD &amp; CAE</option>
                      <option value="Referensi Teknik">Referensi Teknik</option>
                      <option value="Perangkat Hitung">Perangkat Hitung</option>
                      <option value="Sertifikasi Profesi">Sertifikasi Profesi</option>
                    </select>
                    <input
                      type="text"
                      value={item.partner}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, partner: e.target.value } : x))
                        )
                      }
                      placeholder="Nama partner"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                    />
                    <input
                      type="url"
                      value={item.url}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, url: e.target.value } : x))
                        )
                      }
                      placeholder="https://..."
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 font-mono text-xs text-[var(--ink)] sm:col-span-2"
                    />
                    <input
                      type="text"
                      value={item.ctaLabel}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, ctaLabel: e.target.value } : x))
                        )
                      }
                      placeholder="Label tombol"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                    />
                    <input
                      type="text"
                      value={item.badgeText || ''}
                      onChange={(e) =>
                        setAffiliates((prev) =>
                          prev.map((x, i) => (i === idx ? { ...x, badgeText: e.target.value } : x))
                        )
                      }
                      placeholder="Keterangan singkat"
                      className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs text-[var(--ink)]"
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </form>
    </div>
  );
}
