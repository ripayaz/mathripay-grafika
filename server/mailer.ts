import nodemailer from 'nodemailer';
import { getSiteSetting, setSiteSetting } from './db.ts';

export interface MailerStatus {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'none';
  source: 'env' | 'console' | 'none';
}

export interface PhoneMailerStatus {
  configured: boolean;
  provider: 'fonnte' | 'infobip' | 'twilio' | 'none';
  source: 'env' | 'console' | 'none';
}

export interface AdminOtpGatewayStatus {
  email: {
    configured: boolean;
    provider: 'resend' | 'smtp' | 'none';
    source: 'env' | 'console' | 'none';
    smtpHost: string;
    smtpPort: number;
    smtpUser: string;
    smtpFrom: string;
    hasSmtpPass: boolean;
    smtpPassMasked: string;
    hasResendKey: boolean;
    resendKeyMasked: string;
  };
  phone: {
    configured: boolean;
    provider: 'fonnte' | 'infobip' | 'twilio' | 'none';
    source: 'env' | 'console' | 'none';
    hasFonnteToken: boolean;
    fonnteTokenMasked: string;
    hasInfobip: boolean;
    infobipBaseUrl: string;
    infobipWhatsappFrom: string;
    infobipTemplateName: string;
    infobipTemplateLang: string;
    hasInfobipApiKey: boolean;
    infobipApiKeyMasked: string;
    hasTwilio: boolean;
  };
  isServerlessTmp: boolean;
}

interface ResolvedGatewayConfig {
  smtpHost: string;
  smtpPort: number;
  smtpUser: string;
  smtpPass: string;
  smtpFrom: string;
  resendApiKey: string;
  fonnteToken: string;
  infobipBaseUrl: string;
  infobipApiKey: string;
  infobipWhatsappFrom: string;
  infobipTemplateName: string;
  infobipTemplateLang: string;
  twilioSid: string;
  twilioAuthToken: string;
  twilioFrom: string;
  emailSource: 'env' | 'console' | 'none';
  phoneSource: 'env' | 'console' | 'none';
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function cleanSecretValue(raw: string | undefined): string {
  if (!raw) return '';
  let s = raw.trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    s = s.slice(1, -1).trim();
  }
  return s;
}

function maskSecret(val: string): string {
  const s = val.trim();
  if (!s) return '';
  if (s.length <= 4) return '••••';
  return `${'•'.repeat(Math.min(12, Math.max(4, s.length - 4)))}${s.slice(-4)}`;
}

function isDisallowedSmtpHost(host: string): boolean {
  const h = host.trim().toLowerCase();
  if (!h) return true;
  if (
    h === 'localhost' ||
    h === '::1' ||
    h === '[::1]' ||
    h.endsWith('.local') ||
    h.endsWith('.internal')
  ) {
    return true;
  }
  if (/^(127\.|10\.|192\.168\.|169\.254\.|0\.0\.0\.0)/.test(h)) return true;
  if (/^172\.(1[6-9]|2\d|3[0-1])\./.test(h)) return true;
  return !/^[a-z0-9.-]{3,120}$/.test(h) || !h.includes('.');
}

export function normalizeInfobipBaseUrl(raw: string): string {
  const trimmed = cleanSecretValue(raw)
    .replace(/^https?:\/\//i, '')
    .replace(/[/?#].*$/, '')
    .replace(/:\d+$/, '')
    .toLowerCase();
  if (!trimmed) return '';
  if (/^(?:[a-z0-9-]{1,64}\.)+infobip\.com$/.test(trimmed)) {
    return trimmed;
  }
  if (/^[a-z0-9-]{3,40}\.api$/.test(trimmed)) {
    return `${trimmed}.infobip.com`;
  }
  if (/^[a-z0-9-]{4,32}$/.test(trimmed) && !/^(?:localhost|127|10|172|192)$/.test(trimmed)) {
    return `${trimmed}.api.infobip.com`;
  }
  return '';
}

function cleanInfobipApiKey(raw: string | undefined): string {
  return cleanSecretValue(raw)
    .replace(/^(?:App|Bearer)\s+/i, '')
    .replace(/\s+/g, '')
    .trim();
}

function resolveGatewayConfig(): ResolvedGatewayConfig {
  const envSmtpHost = cleanSecretValue(process.env.SMTP_HOST);
  const envSmtpPort = cleanSecretValue(process.env.SMTP_PORT);
  const envSmtpUser = cleanSecretValue(process.env.SMTP_USER);
  const envSmtpPass = cleanSecretValue(process.env.SMTP_PASS).replace(/\s+/g, '');
  const envSmtpFrom = cleanSecretValue(process.env.SMTP_FROM);
  const envResendKey = cleanSecretValue(process.env.RESEND_API_KEY);

  const envFonnteToken = cleanSecretValue(process.env.FONNTE_TOKEN);
  const envRawInfobipBaseUrl = cleanSecretValue(
    process.env.INFOBIP_BASE_URL || process.env.INFOBIP_URL || process.env.INFOBIP_HOST
  );
  const envInfobipBaseUrl = normalizeInfobipBaseUrl(envRawInfobipBaseUrl);
  const envInfobipApiKey = cleanInfobipApiKey(process.env.INFOBIP_API_KEY);
  const envInfobipFrom = cleanSecretValue(process.env.INFOBIP_WHATSAPP_FROM).replace(/\D/g, '').slice(0, 20);
  const envInfobipTemplate = cleanSecretValue(process.env.INFOBIP_TEMPLATE_NAME).slice(0, 120);
  const envInfobipLang = cleanSecretValue(process.env.INFOBIP_TEMPLATE_LANG).slice(0, 16);

  const envTwilioSid = cleanSecretValue(process.env.TWILIO_ACCOUNT_SID);
  const envTwilioToken = cleanSecretValue(process.env.TWILIO_AUTH_TOKEN);
  const envTwilioFrom = cleanSecretValue(process.env.TWILIO_FROM);

  const dbSmtpHost = cleanSecretValue(getSiteSetting('otp_smtp_host'));
  const dbSmtpPort = cleanSecretValue(getSiteSetting('otp_smtp_port'));
  const dbSmtpUser = cleanSecretValue(getSiteSetting('otp_smtp_user'));
  const dbSmtpPass = cleanSecretValue(getSiteSetting('otp_smtp_pass')).replace(/\s+/g, '');
  const dbSmtpFrom = cleanSecretValue(getSiteSetting('otp_smtp_from'));
  const dbResendKey = cleanSecretValue(getSiteSetting('otp_resend_api_key'));
  const dbFonnteToken = cleanSecretValue(getSiteSetting('otp_fonnte_token'));
  const dbRawInfobipBaseUrl = cleanSecretValue(getSiteSetting('otp_infobip_base_url'));
  const dbInfobipBaseUrl = normalizeInfobipBaseUrl(dbRawInfobipBaseUrl);
  const dbInfobipApiKey = cleanInfobipApiKey(getSiteSetting('otp_infobip_api_key'));
  const dbInfobipFrom = cleanSecretValue(getSiteSetting('otp_infobip_from')).replace(/\D/g, '').slice(0, 20);
  const dbInfobipTemplate = cleanSecretValue(getSiteSetting('otp_infobip_template_name')).slice(0, 120);
  const dbInfobipLang = cleanSecretValue(getSiteSetting('otp_infobip_template_lang')).slice(0, 16);

  const smtpHostRaw = envSmtpHost || dbSmtpHost || 'smtp.gmail.com';
  const smtpHost = isDisallowedSmtpHost(smtpHostRaw) ? 'smtp.gmail.com' : smtpHostRaw;
  const parsedPort = Number(envSmtpPort || dbSmtpPort || 465);
  const smtpPort = Number.isFinite(parsedPort) && parsedPort >= 1 && parsedPort <= 65535 ? parsedPort : 465;

  const smtpUser = envSmtpUser || dbSmtpUser;
  const smtpPass = envSmtpPass || dbSmtpPass;
  const smtpFrom = envSmtpFrom || dbSmtpFrom;
  const resendApiKey = envResendKey || dbResendKey;
  const fonnteToken = envFonnteToken || dbFonnteToken;

  const infobipApiKey = envInfobipApiKey || dbInfobipApiKey;
  const infobipWhatsappFrom = envInfobipFrom || dbInfobipFrom;
  const hasAnyRawBaseUrl = Boolean(envRawInfobipBaseUrl || dbRawInfobipBaseUrl);
  const infobipBaseUrl =
    envInfobipBaseUrl ||
    dbInfobipBaseUrl ||
    (!hasAnyRawBaseUrl && infobipApiKey && infobipWhatsappFrom ? 'api.infobip.com' : '');
  const infobipTemplateName = envInfobipTemplate || dbInfobipTemplate;
  const infobipTemplateLang = envInfobipLang || dbInfobipLang || 'en';

  const hasEnvEmail = Boolean(envResendKey || (envSmtpUser && envSmtpPass));
  const hasConsoleEmail = Boolean(dbResendKey || (dbSmtpUser && dbSmtpPass));
  const emailSource: 'env' | 'console' | 'none' = hasEnvEmail
    ? 'env'
    : hasConsoleEmail
      ? 'console'
      : 'none';

  const hasEnvInfobip = Boolean((envInfobipBaseUrl || (!envRawInfobipBaseUrl && envInfobipApiKey && envInfobipFrom)) && envInfobipApiKey && envInfobipFrom);
  const hasConsoleInfobip = Boolean((dbInfobipBaseUrl || (!dbRawInfobipBaseUrl && dbInfobipApiKey && dbInfobipFrom)) && dbInfobipApiKey && dbInfobipFrom);
  const hasEnvTwilio = Boolean(envTwilioSid && envTwilioToken && envTwilioFrom);
  const hasEnvPhone = Boolean(envFonnteToken || hasEnvInfobip || hasEnvTwilio);
  const hasConsolePhone = Boolean(dbFonnteToken || hasConsoleInfobip);
  const phoneSource: 'env' | 'console' | 'none' = hasEnvPhone
    ? 'env'
    : hasConsolePhone
      ? 'console'
      : 'none';

  return {
    smtpHost,
    smtpPort,
    smtpUser,
    smtpPass,
    smtpFrom,
    resendApiKey,
    fonnteToken,
    infobipBaseUrl,
    infobipApiKey,
    infobipWhatsappFrom,
    infobipTemplateName,
    infobipTemplateLang,
    twilioSid: envTwilioSid,
    twilioAuthToken: envTwilioToken,
    twilioFrom: envTwilioFrom,
    emailSource,
    phoneSource,
  };
}

export function getMailerStatus(): MailerStatus {
  const cfg = resolveGatewayConfig();
  if (cfg.resendApiKey && cfg.smtpFrom) {
    return { configured: true, provider: 'resend', source: cfg.emailSource };
  }
  if (cfg.smtpUser && cfg.smtpPass) {
    return { configured: true, provider: 'smtp', source: cfg.emailSource };
  }
  if (cfg.resendApiKey) {
    return { configured: true, provider: 'resend', source: cfg.emailSource };
  }
  return { configured: false, provider: 'none', source: 'none' };
}

export function getPhoneMailerStatus(): PhoneMailerStatus {
  const cfg = resolveGatewayConfig();
  if (cfg.fonnteToken) {
    return { configured: true, provider: 'fonnte', source: cfg.phoneSource };
  }
  if (cfg.infobipBaseUrl && cfg.infobipApiKey && cfg.infobipWhatsappFrom) {
    return { configured: true, provider: 'infobip', source: cfg.phoneSource };
  }
  if (cfg.twilioSid && cfg.twilioAuthToken && cfg.twilioFrom) {
    return { configured: true, provider: 'twilio', source: cfg.phoneSource };
  }
  return { configured: false, provider: 'none', source: 'none' };
}

export function getAdminOtpGatewayStatus(): AdminOtpGatewayStatus {
  const cfg = resolveGatewayConfig();
  const emailStatus = getMailerStatus();
  const phoneStatus = getPhoneMailerStatus();

  return {
    email: {
      configured: emailStatus.configured,
      provider: emailStatus.provider,
      source: emailStatus.source,
      smtpHost: cfg.smtpHost,
      smtpPort: cfg.smtpPort,
      smtpUser: cfg.smtpUser,
      smtpFrom: cfg.smtpFrom,
      hasSmtpPass: Boolean(cfg.smtpPass),
      smtpPassMasked: maskSecret(cfg.smtpPass),
      hasResendKey: Boolean(cfg.resendApiKey),
      resendKeyMasked: maskSecret(cfg.resendApiKey),
    },
    phone: {
      configured: phoneStatus.configured,
      provider: phoneStatus.provider,
      source: phoneStatus.source,
      hasFonnteToken: Boolean(cfg.fonnteToken),
      fonnteTokenMasked: maskSecret(cfg.fonnteToken),
      hasInfobip: Boolean(cfg.infobipBaseUrl && cfg.infobipApiKey && cfg.infobipWhatsappFrom),
      infobipBaseUrl: cfg.infobipBaseUrl,
      infobipWhatsappFrom: cfg.infobipWhatsappFrom,
      infobipTemplateName: cfg.infobipTemplateName,
      infobipTemplateLang: cfg.infobipTemplateLang,
      hasInfobipApiKey: Boolean(cfg.infobipApiKey),
      infobipApiKeyMasked: maskSecret(cfg.infobipApiKey),
      hasTwilio: Boolean(cfg.twilioSid && cfg.twilioAuthToken && cfg.twilioFrom),
    },
    isServerlessTmp: Boolean(process.env.VERCEL),
  };
}

export function saveOtpGatewaySettings(
  body: Record<string, unknown>
): { ok: true; status: AdminOtpGatewayStatus } | { ok: false; error: string } {
  if (typeof body.smtpHost === 'string') {
    const host = body.smtpHost.trim().toLowerCase();
    if (host && isDisallowedSmtpHost(host)) {
      return {
        ok: false,
        error: 'Host SMTP tidak valid. Gunakan domain mail publik seperti smtp.gmail.com.',
      };
    }
    setSiteSetting('otp_smtp_host', host || 'smtp.gmail.com');
  }

  if (body.smtpPort !== undefined) {
    const port = Math.floor(Number(body.smtpPort));
    if (!Number.isFinite(port) || port < 1 || port > 65535) {
      return { ok: false, error: 'Port SMTP harus antara 1 dan 65535 (contoh: 465 atau 587).' };
    }
    setSiteSetting('otp_smtp_port', String(port));
  }

  if (typeof body.smtpUser === 'string') {
    const user = body.smtpUser.trim().slice(0, 120);
    if (user && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(user)) {
      return { ok: false, error: 'Format SMTP_USER harus berupa alamat email yang valid.' };
    }
    setSiteSetting('otp_smtp_user', user);
  }

  if (body.clearSmtpPass === true) {
    setSiteSetting('otp_smtp_pass', '');
  } else if (typeof body.smtpPass === 'string' && body.smtpPass.trim()) {
    const cleanPass = body.smtpPass.replace(/\s+/g, '').trim().slice(0, 160);
    setSiteSetting('otp_smtp_pass', cleanPass);
  }

  if (typeof body.smtpFrom === 'string') {
    setSiteSetting('otp_smtp_from', body.smtpFrom.replace(/[\r\n]/g, '').trim().slice(0, 160));
  }

  if (body.clearResendApiKey === true) {
    setSiteSetting('otp_resend_api_key', '');
  } else if (typeof body.resendApiKey === 'string' && body.resendApiKey.trim()) {
    setSiteSetting('otp_resend_api_key', body.resendApiKey.trim().slice(0, 200));
  }

  if (body.clearFonnteToken === true) {
    setSiteSetting('otp_fonnte_token', '');
  } else if (typeof body.fonnteToken === 'string' && body.fonnteToken.trim()) {
    setSiteSetting('otp_fonnte_token', body.fonnteToken.trim().slice(0, 240));
  }

  if (typeof body.infobipBaseUrl === 'string') {
    const rawUrl = body.infobipBaseUrl.trim();
    if (!rawUrl) {
      setSiteSetting('otp_infobip_base_url', '');
    } else {
      const normalizedHost = normalizeInfobipBaseUrl(rawUrl);
      if (!normalizedHost) {
        return {
          ok: false,
          error: 'Base URL Infobip harus berupa domain resmi *.api.infobip.com (contoh: xxxxx.api.infobip.com).',
        };
      }
      setSiteSetting('otp_infobip_base_url', normalizedHost);
    }
  }

  if (body.clearInfobipApiKey === true) {
    setSiteSetting('otp_infobip_api_key', '');
  } else if (typeof body.infobipApiKey === 'string' && body.infobipApiKey.trim()) {
    setSiteSetting('otp_infobip_api_key', body.infobipApiKey.trim().slice(0, 240));
  }

  if (typeof body.infobipWhatsappFrom === 'string') {
    const digits = body.infobipWhatsappFrom.replace(/\D/g, '').slice(0, 20);
    if (body.infobipWhatsappFrom.trim() && (digits.length < 7 || digits.length > 16)) {
      return {
        ok: false,
        error: 'Nomor pengirim WhatsApp Infobip tidak valid (gunakan format angka negara, misal 447860099299 atau 628xxx).',
      };
    }
    setSiteSetting('otp_infobip_from', digits);
  }

  if (typeof body.infobipTemplateName === 'string') {
    const cleanTpl = body.infobipTemplateName.trim().slice(0, 120);
    if (cleanTpl && !/^[a-z0-9_]{1,120}$/.test(cleanTpl)) {
      return {
        ok: false,
        error: 'Nama template Infobip hanya boleh berisi huruf kecil, angka, dan garis bawah (_).',
      };
    }
    setSiteSetting('otp_infobip_template_name', cleanTpl);
  }

  if (typeof body.infobipTemplateLang === 'string') {
    const cleanLang = body.infobipTemplateLang.trim().slice(0, 16) || 'en';
    setSiteSetting('otp_infobip_template_lang', cleanLang);
  }

  return { ok: true, status: getAdminOtpGatewayStatus() };
}

export async function sendPhoneOtp(input: {
  toPhone: string;
  name: string;
  code: string;
  purpose: 'signup' | 'login';
}): Promise<
  | { ok: true; provider: 'fonnte' | 'infobip' | 'twilio' }
  | { ok: false; code: 'PHONE_GATEWAY_NOT_CONFIGURED' | 'SEND_FAILED'; error: string }
> {
  const status = getPhoneMailerStatus();
  const cfg = resolveGatewayConfig();
  if (!status.configured) {
    const rawInfobipUrl =
      cleanSecretValue(process.env.INFOBIP_BASE_URL || process.env.INFOBIP_URL || process.env.INFOBIP_HOST) ||
      cleanSecretValue(getSiteSetting('otp_infobip_base_url'));
    const hasAnyInfobip = Boolean(rawInfobipUrl || cfg.infobipApiKey || cfg.infobipWhatsappFrom);
    if (hasAnyInfobip) {
      const missing: string[] = [];
      if (!cfg.infobipBaseUrl) {
        missing.push(
          rawInfobipUrl
            ? 'INFOBIP_BASE_URL (isi host Infobip seperti xxxxx.api.infobip.com)'
            : 'INFOBIP_BASE_URL'
        );
      }
      if (!cfg.infobipApiKey) missing.push('INFOBIP_API_KEY');
      if (!cfg.infobipWhatsappFrom) missing.push('INFOBIP_WHATSAPP_FROM');
      return {
        ok: false,
        code: 'PHONE_GATEWAY_NOT_CONFIGURED',
        error: `Konfigurasi Infobip WhatsApp belum lengkap (${missing.join(', ')} belum terisi/valid). Lengkapi lalu Redeploy/Simpan.`,
      };
    }
    return {
      ok: false,
      code: 'PHONE_GATEWAY_NOT_CONFIGURED',
      error:
        'Pengiriman OTP WhatsApp belum aktif di server. Tambahkan FONNTE_TOKEN atau kredensial Infobip WhatsApp pada Konsol Pengelola atau pengaturan Secrets/Vercel.',
    };
  }

  const actionText = input.purpose === 'signup' ? 'pendaftaran akun' : 'masuk akun';
  const msg = `Halo ${input.name || 'Pengguna'}, kode OTP ${actionText} mathripay.grafika Anda: ${input.code}. Berlaku 10 menit. Jangan bagikan kode ini kepada siapa pun.`;

  if (status.provider === 'fonnte') {
    const token = cfg.fonnteToken;
    const targetDigits = input.toPhone.replace(/^\+/, '');
    try {
      const resp = await fetch('https://api.fonnte.com/send', {
        method: 'POST',
        headers: {
          Authorization: token,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          target: targetDigits,
          message: msg,
          countryCode: targetDigits.startsWith('62') ? '62' : '0',
        }).toString(),
      });
      const result = (await resp.json().catch(() => null)) as {
        status?: boolean;
        reason?: string;
        detail?: string;
      } | null;
      const failReason = result?.reason || result?.detail || '';
      if (!resp.ok || result?.status === false) {
        console.error('[PhoneMailer/Fonnte] Failed:', resp.status, failReason);
        return {
          ok: false,
          code: 'SEND_FAILED',
          error: failReason
            ? `Gagal mengirim OTP WhatsApp (${failReason}).`
            : 'Gagal mengirim OTP WhatsApp. Periksa nomor tujuan atau status perangkat Fonnte.',
        };
      }
      return { ok: true, provider: 'fonnte' };
    } catch (err) {
      console.error('[PhoneMailer/Fonnte] Error:', err instanceof Error ? err.message : String(err));
      return {
        ok: false,
        code: 'SEND_FAILED',
        error: 'Terjadi gangguan jaringan saat mengirim OTP WhatsApp.',
      };
    }
  }

  if (status.provider === 'infobip') {
    const safeHost = normalizeInfobipBaseUrl(cfg.infobipBaseUrl);
    if (!safeHost) {
      return {
        ok: false,
        code: 'SEND_FAILED',
        error: 'Base URL Infobip tidak valid.',
      };
    }
    const targetDigits = input.toPhone.replace(/^\+/, '');
    const senderDigits = cfg.infobipWhatsappFrom.replace(/\D/g, '');
    const useTemplate = Boolean(cfg.infobipTemplateName);
    const endpoint = useTemplate
      ? `https://${safeHost}/whatsapp/1/message/template`
      : `https://${safeHost}/whatsapp/1/message/text`;

    const requestBody = useTemplate
      ? {
          messages: [
            {
              from: senderDigits,
              to: targetDigits,
              content: {
                templateName: cfg.infobipTemplateName,
                templateData: {
                  body: {
                    placeholders: [input.code],
                  },
                },
                language: cfg.infobipTemplateLang || 'en',
              },
            },
          ],
        }
      : {
          from: senderDigits,
          to: targetDigits,
          content: {
            text: msg,
          },
        };

    const cleanKey = cleanInfobipApiKey(cfg.infobipApiKey);
    if (!cleanKey || !/^[\x21-\x7E]+$/.test(cleanKey)) {
      return {
        ok: false,
        code: 'SEND_FAILED',
        error:
          'Format INFOBIP_API_KEY tidak valid (pastikan hanya berisi API Key dari Infobip tanpa spasi, baris baru, atau karakter khusus).',
      };
    }

    try {
      const resp = await fetch(endpoint, {
        method: 'POST',
        headers: {
          Authorization: `App ${cleanKey}`,
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify(requestBody),
        signal: AbortSignal.timeout(12_000),
      });
      const result = (await resp.json().catch(() => null)) as {
        requestError?: { serviceException?: { text?: string } };
        messages?: Array<{ status?: { groupName?: string; description?: string } }>;
      } | null;
      const msgStatus = result?.messages?.[0]?.status;
      const isRejected = msgStatus?.groupName === 'REJECTED';
      const errDetail =
        result?.requestError?.serviceException?.text || (isRejected ? msgStatus?.description : '') || '';

      if (!resp.ok || isRejected) {
        console.error('[PhoneMailer/Infobip] Failed:', resp.status, errDetail);
        return {
          ok: false,
          code: 'SEND_FAILED',
          error: errDetail
            ? `Gagal mengirim OTP WhatsApp Infobip (${errDetail}).`
            : `Gagal mengirim OTP WhatsApp melalui Infobip (HTTP ${resp.status}). Periksa Base URL, API Key, nomor pengirim, atau template.`,
        };
      }
      return { ok: true, provider: 'infobip' };
    } catch (err) {
      const causeCode =
        err && typeof err === 'object' && 'cause' in err && err.cause && typeof err.cause === 'object' && 'code' in err.cause
          ? String((err.cause as { code?: unknown }).code || '')
          : '';
      const rawMsg = err instanceof Error ? err.message : String(err);
      const safeReason = (causeCode || rawMsg).replace(/[^a-zA-Z0-9_ .:()-]/g, '').slice(0, 60);
      console.error('[PhoneMailer/Infobip] Error:', rawMsg, causeCode);
      return {
        ok: false,
        code: 'SEND_FAILED',
        error: safeReason
          ? `Terjadi gangguan jaringan saat mengirim OTP WhatsApp Infobip (${safeReason}).`
          : 'Terjadi gangguan jaringan saat mengirim OTP WhatsApp Infobip.',
      };
    }
  }

  const sid = cfg.twilioSid;
  const authToken = cfg.twilioAuthToken;
  const fromNumber = cfg.twilioFrom;
  try {
    const basic = Buffer.from(`${sid}:${authToken}`).toString('base64');
    const resp = await fetch(
      `https://api.twilio.com/2010-04-01/Accounts/${encodeURIComponent(sid)}/Messages.json`,
      {
        method: 'POST',
        headers: {
          Authorization: `Basic ${basic}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
        body: new URLSearchParams({
          To: input.toPhone,
          From: fromNumber,
          Body: msg,
        }).toString(),
      }
    );
    if (!resp.ok) {
      console.error('[PhoneMailer/Twilio] HTTP', resp.status);
      return {
        ok: false,
        code: 'SEND_FAILED',
        error: 'Gagal mengirim SMS OTP melalui Twilio.',
      };
    }
    return { ok: true, provider: 'twilio' };
  } catch (err) {
    console.error('[PhoneMailer/Twilio] Error:', err instanceof Error ? err.message : String(err));
    return {
      ok: false,
      code: 'SEND_FAILED',
      error: 'Terjadi gangguan jaringan saat mengirim SMS OTP.',
    };
  }
}

export async function sendOtpEmail(input: {
  to: string;
  name: string;
  code: string;
  purpose: 'signup' | 'verify_email' | 'login';
}): Promise<
  | { ok: true; provider: 'resend' | 'smtp' }
  | { ok: false; code: 'MAILER_NOT_CONFIGURED' | 'SEND_FAILED'; error: string }
> {
  const status = getMailerStatus();
  const cfg = resolveGatewayConfig();
  if (!status.configured) {
    return {
      ok: false,
      code: 'MAILER_NOT_CONFIGURED',
      error:
        'Pengiriman OTP email belum aktif di server. Tambahkan SMTP_USER & SMTP_PASS (App Password Gmail) atau RESEND_API_KEY pada pengaturan server / Vercel.',
    };
  }

  const recipientName = escapeHtml((input.name || 'Pengguna').trim() || 'Pengguna');
  const safeCode = escapeHtml(input.code);
  const actionLabel =
    input.purpose === 'signup'
      ? 'menyelesaikan pendaftaran akun'
      : input.purpose === 'login'
        ? 'masuk ke akun Anda tanpa kata sandi'
        : 'memverifikasi alamat email';
  const subject = `Kode OTP ${input.code} — Verifikasi mathripay.grafika`;

  const textBody = [
    `Halo ${input.name || 'Pengguna'},`,
    '',
    `Gunakan kode OTP berikut untuk ${actionLabel} di mathripay.grafika:`,
    '',
    `KODE OTP: ${input.code}`,
    '',
    'Kode ini berlaku selama 10 menit. Jangan bagikan kode ini kepada siapa pun.',
    'Jika Anda tidak meminta verifikasi ini, abaikan email ini.',
  ].join('\n');

  const htmlBody = `
    <div style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; max-width: 480px; margin: 0 auto; padding: 24px; color: #0f172a; background: #ffffff; border: 1px solid #e2e8f0; border-radius: 12px;">
      <div style="font-size: 13px; font-weight: 700; color: #2563eb; letter-spacing: 0.04em; text-transform: uppercase;">mathripay.grafika</div>
      <h2 style="margin: 10px 0 8px; font-size: 20px; font-weight: 700; color: #0f172a;">Kode Verifikasi Email</h2>
      <p style="margin: 0 0 18px; font-size: 14px; line-height: 1.6; color: #475569;">
        Halo <strong>${recipientName}</strong>, masukkan kode 6 digit berikut untuk ${actionLabel}:
      </p>
      <div style="margin: 20px 0; padding: 16px; text-align: center; background: #f8fafc; border: 1px solid #cbd5e1; border-radius: 10px; font-family: 'JetBrains Mono', Consolas, monospace; font-size: 28px; font-weight: 800; letter-spacing: 0.28em; color: #0f172a;">
        ${safeCode}
      </div>
      <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #64748b;">
        Kode berlaku selama <strong>10 menit</strong>. Demi keamanan, jangan pernah membagikan kode ini kepada siapa pun.
      </p>
    </div>
  `;

  if (status.provider === 'resend') {
    const apiKey = cfg.resendApiKey;
    const fromAddr = cfg.smtpFrom || 'mathripay.grafika <onboarding@resend.dev>';
    try {
      const resp = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: fromAddr,
          to: [input.to],
          subject,
          html: htmlBody,
          text: textBody,
        }),
      });
      if (!resp.ok) {
        const errPayload = (await resp.json().catch(() => null)) as { message?: string } | null;
        console.error('[Mailer/Resend] HTTP', resp.status, errPayload?.message || '');
        return {
          ok: false,
          code: 'SEND_FAILED',
          error:
            resp.status === 403 && !cfg.smtpFrom
              ? 'Resend mode uji tidak bisa mengirim ke email pendaftar lain. Verifikasi domain di Resend (SMTP_FROM) atau gunakan Gmail SMTP (SMTP_USER & SMTP_PASS).'
              : 'Gagal mengirim email OTP. Pastikan konfigurasi email pengirim valid.',
        };
      }
      return { ok: true, provider: 'resend' };
    } catch (err) {
      console.error('[Mailer/Resend] Error:', err instanceof Error ? err.message : String(err));
      return {
        ok: false,
        code: 'SEND_FAILED',
        error: 'Terjadi gangguan jaringan saat mengirim kode OTP ke email.',
      };
    }
  }

  // Nodemailer SMTP (Gmail SMTP or custom SMTP)
  const fromAddr = cfg.smtpFrom || `mathripay.grafika <${cfg.smtpUser}>`;

  try {
    const transporter = nodemailer.createTransport({
      host: cfg.smtpHost,
      port: cfg.smtpPort,
      secure: cfg.smtpPort === 465,
      auth: {
        user: cfg.smtpUser,
        pass: cfg.smtpPass,
      },
    });
    await transporter.sendMail({
      from: fromAddr,
      to: input.to,
      subject,
      text: textBody,
      html: htmlBody,
    });
    return { ok: true, provider: 'smtp' };
  } catch (err) {
    console.error('[Mailer/SMTP] Error:', err instanceof Error ? err.message : String(err));
    return {
      ok: false,
      code: 'SEND_FAILED',
      error: 'Gagal mengirim kode OTP melalui SMTP email. Periksa SMTP_USER & App Password Gmail 16-digit.',
    };
  }
}
