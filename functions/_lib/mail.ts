// Account mails (confirm address, reset password) via Resend.
import type { AppEnv } from './app';

interface Mail {
  to: string;
  subject: string;
  text: string;
  html: string;
  reply_to?: string;
}

/** What the back office shows for a sent mail: who it was for and what kind it was. */
export interface MailMeta { kind: string; userId?: string | null }

export async function sendMail(env: AppEnv, mail: Mail, meta?: MailMeta): Promise<boolean> {
  let ok = false;
  if (!env.RESEND_API_KEY) {
    console.log('[mail not configured]', mail.to, mail.subject);
  } else {
    const r = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: { authorization: `Bearer ${env.RESEND_API_KEY}`, 'content-type': 'application/json' },
      body: JSON.stringify({ from: env.MAIL_FROM || 'Prepvio <noreply@prepvio.de>', ...mail }),
    });
    if (!r.ok) console.error('mail failed', r.status, await r.text().catch(() => ''));
    ok = r.ok;
  }
  if (meta && env.DB) {
    await env.DB.prepare('INSERT INTO mail_log (user_id, to_addr, kind, subject, ok, created_at) VALUES (?, ?, ?, ?, ?, ?)')
      .bind(meta.userId ?? null, mail.to, meta.kind, mail.subject.slice(0, 200), ok ? 1 : 0, Date.now()).run().catch(() => {});
  }
  return ok;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!);

function layout(title: string, intro: string, button: string, link: string, outro: string): { text: string; html: string } {
  const text = `${title}\n\n${intro}\n\n${link}\n\n${outro}\n\nPrepvio`;
  const html = `<!doctype html><html lang="de"><body style="margin:0;background:#f4f5f8;font-family:system-ui,-apple-system,Segoe UI,sans-serif;color:#141a2e">
<div style="max-width:520px;margin:0 auto;padding:32px 20px">
<div style="font-weight:700;font-size:20px;margin-bottom:20px">Prepvio</div>
<div style="background:#fff;border-radius:14px;padding:28px">
<h1 style="font-size:20px;margin:0 0 12px">${esc(title)}</h1>
<p style="line-height:1.55;margin:0 0 22px">${esc(intro)}</p>
<a href="${esc(link)}" style="display:inline-block;background:#3b5bfd;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:600">${esc(button)}</a>
<p style="line-height:1.55;margin:22px 0 0;font-size:13px;color:#5b6378">${esc(outro)}</p>
<p style="font-size:12px;color:#8a91a5;word-break:break-all;margin:16px 0 0">${esc(link)}</p>
</div></div></body></html>`;
  return { text, html };
}

export function verifyMail(link: string) {
  return {
    subject: 'Bitte bestätige deine E-Mail-Adresse',
    ...layout(
      'Fast geschafft',
      'Bestätige deine E-Mail-Adresse, dann ist dein Prepvio-Konto bereit. Der Link gilt 24 Stunden.',
      'E-Mail bestätigen',
      link,
      'Du hast dich nicht bei Prepvio registriert? Dann ignoriere diese Mail einfach.',
    ),
  };
}

export function resetMail(link: string) {
  return {
    subject: 'Neues Passwort für Prepvio',
    ...layout(
      'Passwort zurücksetzen',
      'Über den Button legst du ein neues Passwort fest. Der Link gilt 1 Stunde und funktioniert nur einmal.',
      'Neues Passwort festlegen',
      link,
      'Du hast das nicht angefordert? Dann ignoriere diese Mail, dein Passwort bleibt unverändert.',
    ),
  };
}

export function existsMail(link: string) {
  return {
    subject: 'Du hast schon ein Prepvio-Konto',
    ...layout(
      'Dein Konto gibt es schon',
      'Jemand wollte mit dieser Adresse ein neues Konto anlegen. Du hast bereits eins. Falls du dein Passwort vergessen hast, kannst du es hier neu festlegen (Link gilt 1 Stunde).',
      'Passwort neu festlegen',
      link,
      'Du warst das nicht? Dann ignoriere diese Mail einfach.',
    ),
  };
}
