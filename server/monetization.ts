import crypto from 'crypto';
import {
  CATALOG_PRODUCTS,
  DEFAULT_AFFILIATES,
  DONATION_PRODUCTS,
  type AffiliateItem,
  type PaymentMethodId,
  type PaymentProviderId,
  type PublicMonetizationConfig,
} from '../src/data/monetization.ts';
import {
  createPaymentOrder,
  getPaymentOrderById,
  getSiteSetting,
  listPaymentOrders,
  setSiteSetting,
  updatePaymentOrderStatus,
  type PaymentOrderRow,
} from './db.ts';

function parseAffiliatesSetting(raw: string): AffiliateItem[] {
  if (!raw) return DEFAULT_AFFILIATES;
  try {
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_AFFILIATES;
    return parsed
      .filter((x) => x && typeof x.id === 'string' && typeof x.title === 'string' && typeof x.url === 'string')
      .map((x) => ({
        id: String(x.id).slice(0, 64),
        title: String(x.title).slice(0, 140),
        category: (x.category as AffiliateItem['category']) || 'Referensi Teknik',
        discipline: (x.discipline as AffiliateItem['discipline']) || 'semua',
        partner: String(x.partner || 'Partner Terkurasi').slice(0, 80),
        description: String(x.description || '').slice(0, 320),
        ctaLabel: String(x.ctaLabel || 'Kunjungi').slice(0, 40),
        url: /^https?:\/\//i.test(String(x.url)) ? String(x.url).slice(0, 400) : 'https://mathripay-grafika-c138.vercel.app',
        badgeText: x.badgeText ? String(x.badgeText).slice(0, 60) : undefined,
      }));
  } catch {
    return DEFAULT_AFFILIATES;
  }
}

function sanitizeQrisImageInput(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return '';
  if (/^https?:\/\/[^\s"'<>]+$/i.test(trimmed)) {
    return trimmed.slice(0, 400);
  }
  if (/^data:image\/(png|jpeg|jpg|webp);base64,[A-Za-z0-9+/=]+$/i.test(trimmed) && trimmed.length <= 480000) {
    return trimmed;
  }
  return null;
}

export function getPublicMonetizationConfig(): PublicMonetizationConfig {
  const providerRaw = getSiteSetting('payment_provider');
  const paymentProvider: PaymentProviderId =
    providerRaw === 'midtrans' || providerRaw === 'xendit' || providerRaw === 'mayar' || providerRaw === 'qris_hybrid'
      ? providerRaw
      : process.env.MIDTRANS_SERVER_KEY
        ? 'midtrans'
        : process.env.XENDIT_SECRET_KEY
          ? 'xendit'
          : process.env.MAYAR_API_KEY
            ? 'mayar'
            : 'qris_hybrid';

  const adsSetting = getSiteSetting('ads_enabled');
  const affiliateSetting = getSiteSetting('affiliate_enabled');

  return {
    adsEnabled: adsSetting ? adsSetting === 'true' : true,
    adsenseClientId: (
      getSiteSetting('adsense_client_id') ||
      process.env.VITE_ADSENSE_CLIENT_ID ||
      ''
    ).trim(),
    affiliateEnabled: affiliateSetting ? affiliateSetting === 'true' : true,
    paymentProvider,
    midtransIsProduction:
      (getSiteSetting('midtrans_is_production') || process.env.MIDTRANS_IS_PRODUCTION || 'false') === 'true',
    midtransClientKey: (
      getSiteSetting('midtrans_client_key') ||
      process.env.MIDTRANS_CLIENT_KEY ||
      ''
    ).trim(),
    qrisMerchantName: getSiteSetting('qris_merchant_name') || 'mathripay.grafika Studio',
    qrisNmid: getSiteSetting('qris_nmid') || '',
    qrisImageUrl: getSiteSetting('qris_image_url') || '',
    qrisPayload: getSiteSetting('qris_payload') || '',
    bankName: getSiteSetting('bank_name') || 'Bank Mandiri',
    bankAccountNumber: getSiteSetting('bank_account_number') || '1560022485165',
    bankAccountHolder: getSiteSetting('bank_account_holder') || 'Ahmad Rifai',
    ewalletInfo: getSiteSetting('ewallet_info') || '',
    bankTransferInfo:
      getSiteSetting('bank_transfer_info') ||
      'Transfer langsung ke Bank Mandiri No. Rek 1560022485165 a.n. Ahmad Rifai (QRIS belum tersedia), lalu konfirmasi lewat WhatsApp bila perlu aktivasi cepat.',
    ownerWhatsapp: getSiteSetting('owner_whatsapp') || '',
    externalProLink: getSiteSetting('external_pro_link') || '',
    externalBundleLink: getSiteSetting('external_bundle_link') || '',
    donationLink: getSiteSetting('donation_link') || '',
    affiliates: parseAffiliatesSetting(getSiteSetting('affiliates_json')),
    serverGateways: {
      midtransConfigured: Boolean(process.env.MIDTRANS_SERVER_KEY?.trim()),
      xenditConfigured: Boolean(process.env.XENDIT_SECRET_KEY?.trim()),
      mayarConfigured: Boolean(process.env.MAYAR_API_KEY?.trim()),
    },
  };
}

export function saveMonetizationConfig(body: Record<string, unknown>): PublicMonetizationConfig {
  if (typeof body.adsEnabled === 'boolean') {
    setSiteSetting('ads_enabled', body.adsEnabled ? 'true' : 'false');
  }
  if (typeof body.affiliateEnabled === 'boolean') {
    setSiteSetting('affiliate_enabled', body.affiliateEnabled ? 'true' : 'false');
  }
  if (typeof body.adsenseClientId === 'string') {
    const cleanPub = body.adsenseClientId.trim().slice(0, 48);
    if (!cleanPub || /^ca-pub-\d{10,20}$/.test(cleanPub)) {
      setSiteSetting('adsense_client_id', cleanPub);
    }
  }
  if (
    typeof body.paymentProvider === 'string' &&
    ['qris_hybrid', 'midtrans', 'xendit', 'mayar'].includes(body.paymentProvider)
  ) {
    setSiteSetting('payment_provider', body.paymentProvider);
  }
  if (typeof body.midtransIsProduction === 'boolean') {
    setSiteSetting('midtrans_is_production', body.midtransIsProduction ? 'true' : 'false');
  }
  if (typeof body.midtransClientKey === 'string') {
    setSiteSetting('midtrans_client_key', body.midtransClientKey.trim().slice(0, 120));
  }
  if (typeof body.qrisMerchantName === 'string') {
    setSiteSetting('qris_merchant_name', body.qrisMerchantName.trim().slice(0, 80));
  }
  if (typeof body.qrisNmid === 'string') {
    setSiteSetting('qris_nmid', body.qrisNmid.trim().slice(0, 64));
  }
  if (typeof body.qrisImageUrl === 'string') {
    const cleanQrImg = sanitizeQrisImageInput(body.qrisImageUrl);
    if (cleanQrImg !== null) {
      setSiteSetting('qris_image_url', cleanQrImg);
    }
  }
  if (typeof body.qrisPayload === 'string') {
    const cleanPayload = body.qrisPayload.replace(/[\r\n<>]/g, '').trim().slice(0, 1000);
    setSiteSetting('qris_payload', cleanPayload);
  }
  if (typeof body.bankName === 'string') {
    setSiteSetting('bank_name', body.bankName.trim().slice(0, 60));
  }
  if (typeof body.bankAccountNumber === 'string') {
    setSiteSetting('bank_account_number', body.bankAccountNumber.replace(/[^\d\s-]/g, '').trim().slice(0, 40));
  }
  if (typeof body.bankAccountHolder === 'string') {
    setSiteSetting('bank_account_holder', body.bankAccountHolder.trim().slice(0, 80));
  }
  if (typeof body.ewalletInfo === 'string') {
    setSiteSetting('ewallet_info', body.ewalletInfo.trim().slice(0, 160));
  }
  if (typeof body.bankTransferInfo === 'string') {
    setSiteSetting('bank_transfer_info', body.bankTransferInfo.trim().slice(0, 300));
  }
  if (typeof body.ownerWhatsapp === 'string') {
    const digits = body.ownerWhatsapp.replace(/[^\d]/g, '').slice(0, 18);
    setSiteSetting('owner_whatsapp', digits);
  }
  if (typeof body.externalProLink === 'string') {
    const url = body.externalProLink.trim();
    if (!url || /^https?:\/\//i.test(url)) {
      setSiteSetting('external_pro_link', url.slice(0, 300));
    }
  }
  if (typeof body.externalBundleLink === 'string') {
    const url = body.externalBundleLink.trim();
    if (!url || /^https?:\/\//i.test(url)) {
      setSiteSetting('external_bundle_link', url.slice(0, 300));
    }
  }
  if (typeof body.donationLink === 'string') {
    const url = body.donationLink.trim();
    if (!url || /^https?:\/\//i.test(url)) {
      setSiteSetting('donation_link', url.slice(0, 300));
    }
  }
  if (Array.isArray(body.affiliates)) {
    const sanitized = parseAffiliatesSetting(JSON.stringify(body.affiliates));
    setSiteSetting('affiliates_json', JSON.stringify(sanitized));
  }
  return getPublicMonetizationConfig();
}

export async function createCheckoutOrder(
  baseUrl: string,
  input: {
    productId: string;
    buyerName: string;
    buyerEmail: string;
    buyerWhatsapp?: string;
    companyName?: string;
    paymentMethod: PaymentMethodId;
    customAmountIdr?: number;
    notes?: string;
  }
): Promise<{
  ok: true;
  order: PaymentOrderRow;
  snapToken?: string;
  instructions: string[];
} | { ok: false; error: string }> {
  const allProducts = [...CATALOG_PRODUCTS, ...DONATION_PRODUCTS];
  const product = allProducts.find((p) => p.id === input.productId);
  if (!product) {
    return { ok: false, error: 'Produk atau paket tidak ditemukan.' };
  }

  let amountIdr = product.priceIdr;
  if (product.id === 'donasi-kustom') {
    const customNum = Math.round(Number(input.customAmountIdr));
    if (!Number.isFinite(customNum) || customNum < 5000 || customNum > 50000000) {
      return { ok: false, error: 'Nominal donasi minimal Rp 5.000 dan maksimal Rp 50.000.000.' };
    }
    amountIdr = customNum;
  }

  const buyerName = input.buyerName.trim().slice(0, 80);
  const rawEmail = (input.buyerEmail || '').trim().toLowerCase().slice(0, 120);
  const buyerEmail =
    product.category === 'donation' && !rawEmail ? 'supporter@mathripay.id' : rawEmail;

  if (buyerName.length < 2) {
    return { ok: false, error: 'Nama lengkap minimal 2 karakter.' };
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(buyerEmail)) {
    return { ok: false, error: 'Format email tidak valid.' };
  }

  const cfg = getPublicMonetizationConfig();
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  const orderId = `${product.category === 'donation' ? 'DON' : 'ORD'}-${datePart}-${randPart}`;
  const now = new Date().toISOString();

  let gatewayProvider: PaymentProviderId = cfg.paymentProvider;
  let gatewayRef = `INV-${randPart}`;
  let checkoutUrl = '';
  let snapToken = '';
  const instructions: string[] = [];

  // 1. Live Midtrans Snap Integration when MIDTRANS_SERVER_KEY is available
  const midtransServerKey = process.env.MIDTRANS_SERVER_KEY?.trim() || '';
  if (gatewayProvider === 'midtrans' && midtransServerKey) {
    const endpoint = cfg.midtransIsProduction
      ? 'https://app.midtrans.com/snap/v1/transactions'
      : 'https://app.sandbox.midtrans.com/snap/v1/transactions';
    try {
      const auth = Buffer.from(`${midtransServerKey}:`).toString('base64');
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          transaction_details: {
            order_id: orderId,
            gross_amount: amountIdr,
          },
          item_details: [
            {
              id: product.id,
              price: amountIdr,
              quantity: 1,
              name: product.title.slice(0, 50),
            },
          ],
          customer_details: {
            first_name: buyerName,
            email: buyerEmail,
            phone: input.buyerWhatsapp?.trim() || undefined,
          },
          callbacks: {
            finish: `${baseUrl}/layanan?order=${encodeURIComponent(orderId)}`,
          },
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { token?: string; redirect_url?: string };
        if (data.redirect_url) {
          checkoutUrl = data.redirect_url;
          snapToken = data.token || '';
          gatewayRef = data.token || orderId;
          instructions.push('Klik tombol "Lanjutkan ke Pembayaran Midtrans" untuk menyelesaikan via QRIS, VA, atau E-Wallet.');
        }
      }
    } catch {
      // Fallback cleanly to hybrid instruction mode below
    }
  }

  // 2. Live Xendit Invoice API when XENDIT_SECRET_KEY is available
  const xenditKey = process.env.XENDIT_SECRET_KEY?.trim() || '';
  if (!checkoutUrl && gatewayProvider === 'xendit' && xenditKey) {
    try {
      const auth = Buffer.from(`${xenditKey}:`).toString('base64');
      const resp = await fetch('https://api.xendit.co/v2/invoices', {
        method: 'POST',
        headers: {
          Authorization: `Basic ${auth}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          external_id: orderId,
          amount: amountIdr,
          payer_email: buyerEmail,
          description: `${product.title} — ${buyerName}`,
          currency: 'IDR',
          success_redirect_url: `${baseUrl}/layanan?order=${encodeURIComponent(orderId)}`,
          failure_redirect_url: `${baseUrl}/layanan?order=${encodeURIComponent(orderId)}`,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { id?: string; invoice_url?: string };
        if (data.invoice_url) {
          checkoutUrl = data.invoice_url;
          gatewayRef = data.id || orderId;
          instructions.push('Invoice Xendit siap. Klik tombol bayar untuk menyelesaikan via QRIS, Virtual Account, atau e-Wallet.');
        }
      }
    } catch {
      // Fallback below
    }
  }

  // 3. Live Mayar Payment Request API when MAYAR_API_KEY is available
  const mayarKey = process.env.MAYAR_API_KEY?.trim() || '';
  if (!checkoutUrl && gatewayProvider === 'mayar' && mayarKey) {
    try {
      const resp = await fetch('https://api.mayar.id/hl/v1/payment/create', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${mayarKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: buyerName,
          email: buyerEmail,
          amount: amountIdr,
          mobile: input.buyerWhatsapp?.trim() || '081200000000',
          redirectUrl: `${baseUrl}/layanan?order=${encodeURIComponent(orderId)}`,
          description: `${orderId} - ${product.title}`,
        }),
      });
      if (resp.ok) {
        const data = (await resp.json()) as { data?: { id?: string; link?: string } };
        if (data.data?.link) {
          checkoutUrl = data.data.link;
          gatewayRef = data.data.id || orderId;
          instructions.push('Link pembayaran Mayar siap. Klik tombol bayar untuk QRIS / VA / E-Wallet.');
        }
      }
    } catch {
      // Fallback below
    }
  }

  // 4. Configured External Checkout Link or Direct QRIS / Bank Transfer
  if (!checkoutUrl) {
    const fallbackLink =
      product.category === 'donation'
        ? cfg.donationLink
        : product.category === 'pro_plan'
          ? cfg.externalProLink
          : cfg.externalBundleLink;
    if (fallbackLink) {
      checkoutUrl = fallbackLink;
      instructions.push('Buka tautan pembayaran resmi atau langsung scan QRIS / transfer ke rekening di bawah.');
    } else {
      gatewayProvider = 'qris_hybrid';
      const hasStaticQr = Boolean(cfg.qrisImageUrl || cfg.qrisPayload);
      instructions.push(
        hasStaticQr
          ? `Lakukan transfer sebesar Rp ${amountIdr.toLocaleString('id-ID')} via QRIS atau rekening bank tertera.`
          : `Lakukan transfer sebesar Rp ${amountIdr.toLocaleString('id-ID')} ke rekening bank pengelola di bawah ini.`
      );
      if (cfg.bankName && cfg.bankAccountNumber) {
        instructions.push(`Transfer ke ${cfg.bankName} No. Rek ${cfg.bankAccountNumber}${cfg.bankAccountHolder ? ` a.n. ${cfg.bankAccountHolder}` : ''}.`);
      }
      instructions.push(`Cantumkan kode referensi ${orderId} pada berita transfer atau konfirmasi via WhatsApp.`);
    }
  }

  const order = createPaymentOrder({
    id: orderId,
    productId: product.id,
    productTitle: product.title,
    category: product.category,
    buyerName,
    buyerEmail,
    buyerWhatsapp: (input.buyerWhatsapp || '').trim().slice(0, 24),
    companyName: (input.companyName || '').trim().slice(0, 100),
    amountIdr,
    paymentMethod: input.paymentMethod,
    gatewayProvider,
    gatewayRef,
    checkoutUrl,
    status: 'pending',
    notes: (input.notes || '').trim().slice(0, 240),
    createdAt: now,
    paidAt: '',
  });

  return { ok: true, order, snapToken: snapToken || undefined, instructions };
}

export function handleMidtransWebhook(body: Record<string, unknown>): { ok: boolean; status: number; message: string } {
  const orderId = typeof body.order_id === 'string' ? body.order_id : '';
  const statusCode = typeof body.status_code === 'string' ? body.status_code : '';
  const grossAmount = typeof body.gross_amount === 'string' ? body.gross_amount : '';
  const signatureKey = typeof body.signature_key === 'string' ? body.signature_key : '';
  const txStatus = typeof body.transaction_status === 'string' ? body.transaction_status : '';
  const fraudStatus = typeof body.fraud_status === 'string' ? body.fraud_status : '';

  const serverKey = process.env.MIDTRANS_SERVER_KEY?.trim() || '';
  if (!serverKey) {
    return { ok: false, status: 503, message: 'MIDTRANS_SERVER_KEY belum dikonfigurasi.' };
  }
  const expectedSig = crypto
    .createHash('sha512')
    .update(`${orderId}${statusCode}${grossAmount}${serverKey}`)
    .digest('hex');

  if (!signatureKey || signatureKey !== expectedSig) {
    return { ok: false, status: 403, message: 'Signature webhook Midtrans tidak valid.' };
  }

  const order = getPaymentOrderById(orderId);
  if (!order) {
    return { ok: false, status: 404, message: 'Pesanan tidak ditemukan.' };
  }

  let nextStatus: PaymentOrderRow['status'] = order.status;
  if (txStatus === 'settlement' || (txStatus === 'capture' && fraudStatus === 'accept')) {
    nextStatus = 'paid';
  } else if (txStatus === 'expire') {
    nextStatus = 'expired';
  } else if (txStatus === 'cancel' || txStatus === 'deny') {
    nextStatus = 'cancelled';
  }

  updatePaymentOrderStatus(orderId, nextStatus, {
    gatewayRef: typeof body.transaction_id === 'string' ? body.transaction_id : order.gatewayRef,
  });
  return { ok: true, status: 200, message: `Order ${orderId} updated to ${nextStatus}` };
}

export function handleXenditWebhook(
  callbackToken: string,
  body: Record<string, unknown>
): { ok: boolean; status: number; message: string } {
  const expected = process.env.XENDIT_CALLBACK_TOKEN?.trim() || '';
  if (!expected) {
    return { ok: false, status: 503, message: 'XENDIT_CALLBACK_TOKEN belum dikonfigurasi.' };
  }
  if (callbackToken !== expected) {
    return { ok: false, status: 403, message: 'Token callback Xendit tidak valid.' };
  }
  const externalId = typeof body.external_id === 'string' ? body.external_id : '';
  const rawStatus = typeof body.status === 'string' ? body.status.toUpperCase() : '';
  const order = getPaymentOrderById(externalId);
  if (!order) {
    return { ok: false, status: 404, message: 'Pesanan tidak ditemukan.' };
  }
  const nextStatus: PaymentOrderRow['status'] =
    rawStatus === 'PAID' || rawStatus === 'SETTLED'
      ? 'paid'
      : rawStatus === 'EXPIRED'
        ? 'expired'
        : order.status;
  updatePaymentOrderStatus(externalId, nextStatus);
  return { ok: true, status: 200, message: `Order ${externalId} updated to ${nextStatus}` };
}

export function buildOrdersCsv(): string {
  const orders = listPaymentOrders(500);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const header = [
    'ID Invoice',
    'Produk / Paket',
    'Kategori',
    'Nama Pembeli',
    'Email',
    'WhatsApp',
    'Perusahaan / Kop',
    'Nominal (IDR)',
    'Metode Bayar',
    'Gateway',
    'Ref Gateway',
    'Status',
    'Dibuat',
    'Lunas Pada',
  ].join(',');
  const rows = orders.map((o) =>
    [
      o.id,
      o.productTitle,
      o.category,
      o.buyerName,
      o.buyerEmail,
      o.buyerWhatsapp,
      o.companyName,
      o.amountIdr,
      o.paymentMethod,
      o.gatewayProvider,
      o.gatewayRef,
      o.status,
      o.createdAt,
      o.paidAt,
    ]
      .map(esc)
      .join(',')
  );
  return [header, ...rows].join('\n');
}
