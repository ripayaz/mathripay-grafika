import nodemailer from 'nodemailer';

export interface MailerStatus {
  configured: boolean;
  provider: 'resend' | 'smtp' | 'none';
}

export interface PhoneMailerStatus {
  configured: boolean;
  provider: 'fonnte' | 'twilio' | 'none';
}

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function getMailerStatus(): MailerStatus {
  const resendKey = process.env.RESEND_API_KEY?.trim();
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpFrom = process.env.SMTP_FROM?.trim();

  if (resendKey && smtpFrom) {
    return { configured: true, provider: 'resend' };
  }
  if (smtpUser && smtpPass) {
    return { configured: true, provider: 'smtp' };
  }
  if (resendKey) {
    return { configured: true, provider: 'resend' };
  }
  return { configured: false, provider: 'none' };
}

export function getPhoneMailerStatus(): PhoneMailerStatus {
  if (process.env.FONNTE_TOKEN?.trim()) {
    return { configured: true, provider: 'fonnte' };
  }
  if (
    process.env.TWILIO_ACCOUNT_SID?.trim() &&
    process.env.TWILIO_AUTH_TOKEN?.trim() &&
    process.env.TWILIO_FROM?.trim()
  ) {
    return { configured: true, provider: 'twilio' };
  }
  return { configured: false, provider: 'none' };
}

export async function sendPhoneOtp(input: {
  toPhone: string;
  name: string;
  code: string;
  purpose: 'signup' | 'login';
}): Promise<
  | { ok: true; provider: 'fonnte' | 'twilio' }
  | { ok: false; code: 'PHONE_GATEWAY_NOT_CONFIGURED' | 'SEND_FAILED'; error: string }
> {
  const status = getPhoneMailerStatus();
  if (!status.configured) {
    return {
      ok: false,
      code: 'PHONE_GATEWAY_NOT_CONFIGURED',
      error:
        'Pengiriman OTP WhatsApp belum aktif di server. Tambahkan variabel lingkungan FONNTE_TOKEN (atau TWILIO_*) pada pengaturan server / Vercel.',
    };
  }

  const actionText = input.purpose === 'signup' ? 'pendaftaran akun' : 'masuk akun';
  const msg = `Halo ${input.name || 'Pengguna'}, kode OTP ${actionText} mathripay.grafika Anda: ${input.code}. Berlaku 10 menit. Jangan bagikan kode ini kepada siapa pun.`;

  if (status.provider === 'fonnte') {
    const token = process.env.FONNTE_TOKEN!.trim();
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
          countryCode: '62',
        }).toString(),
      });
      const result = (await resp.json().catch(() => null)) as { status?: boolean; reason?: string } | null;
      if (!resp.ok || result?.status === false) {
        console.error('[PhoneMailer/Fonnte] Failed:', resp.status, result?.reason || '');
        return {
          ok: false,
          code: 'SEND_FAILED',
          error: result?.reason
            ? `Gagal mengirim OTP WhatsApp (${result.reason}).`
            : 'Gagal mengirim OTP WhatsApp. Periksa nomor tujuan atau koneksi perangkat Fonnte.',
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

  const sid = process.env.TWILIO_ACCOUNT_SID!.trim();
  const authToken = process.env.TWILIO_AUTH_TOKEN!.trim();
  const fromNumber = process.env.TWILIO_FROM!.trim();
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
}): Promise<{ ok: true; provider: 'resend' | 'smtp' } | { ok: false; code: 'MAILER_NOT_CONFIGURED' | 'SEND_FAILED'; error: string }> {
  const status = getMailerStatus();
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
    const apiKey = process.env.RESEND_API_KEY!.trim();
    const fromAddr = process.env.SMTP_FROM?.trim() || 'mathripay.grafika <onboarding@resend.dev>';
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
            resp.status === 403 && !process.env.SMTP_FROM?.trim()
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
  const smtpHost = process.env.SMTP_HOST?.trim() || 'smtp.gmail.com';
  const smtpPort = Number(process.env.SMTP_PORT || 465);
  const smtpUser = process.env.SMTP_USER!.trim();
  const smtpPass = process.env.SMTP_PASS!.trim();
  const fromAddr = process.env.SMTP_FROM?.trim() || `mathripay.grafika <${smtpUser}>`;

  try {
    const transporter = nodemailer.createTransport({
      host: smtpHost,
      port: Number.isFinite(smtpPort) ? smtpPort : 465,
      secure: smtpPort === 465,
      auth: {
        user: smtpUser,
        pass: smtpPass,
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
      error: 'Gagal mengirim kode OTP melalui SMTP email. Periksa kredensial SMTP/App Password.',
    };
  }
}
