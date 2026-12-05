import { NextRequest, NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

const ALLOWED_BOOK_TYPES = new Set(['novel', 'heritage', 'academic', 'identity']);
const ALLOWED_PAPER_STOCKS = new Set(['chamois80', 'offset90', 'matte115']);

function sanitizeHeaderValue(value: string): string {
  return value.replace(/[\r\n]+/g, ' ').trim();
}

function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && email.length <= 150;
}

function isSafeHttpsWebhook(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:') return false;
    const host = parsed.hostname.toLowerCase();
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host.endsWith('.local') ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host) ||
      host.startsWith('169.254.')
    ) {
      return false;
    }
    return true;
  } catch {
    return false;
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const name = typeof body?.name === 'string' ? sanitizeHeaderValue(body.name) : '';
    const email = typeof body?.email === 'string' ? sanitizeHeaderValue(body.email) : '';
    const bookTitle =
      typeof body?.bookTitle === 'string' ? sanitizeHeaderValue(body.bookTitle) : '';
    const notes = typeof body?.notes === 'string' ? body.notes.trim().slice(0, 2000) : '';
    const bookType = typeof body?.bookType === 'string' ? body.bookType : 'novel';
    const bookTypeLabel =
      typeof body?.bookTypeLabel === 'string'
        ? sanitizeHeaderValue(body.bookTypeLabel).slice(0, 100)
        : bookType;
    const paperStockId =
      typeof body?.paperStockId === 'string' ? body.paperStockId : 'chamois80';
    const paperStockLabel =
      typeof body?.paperStockLabel === 'string'
        ? sanitizeHeaderValue(body.paperStockLabel).slice(0, 80)
        : paperStockId;
    const pageCount = Number(body?.pageCount);
    const spineWidthMm =
      typeof body?.spineWidthMm === 'string'
        ? sanitizeHeaderValue(body.spineWidthMm).slice(0, 20)
        : '';
    const estimatedRange =
      typeof body?.estimatedRange === 'string'
        ? sanitizeHeaderValue(body.estimatedRange).slice(0, 40)
        : '';
    const estimatedDays = Number(body?.estimatedDays) || 0;
    const addons = Array.isArray(body?.addons)
      ? body.addons
          .filter((item: unknown): item is string => typeof item === 'string')
          .map((item: string) => sanitizeHeaderValue(item).slice(0, 100))
          .slice(0, 5)
      : [];

    if (name.length < 2 || name.length > 100) {
      return NextResponse.json(
        { ok: false, error: 'يرجى إدخال الاسم الكامل بشكل صحيح.' },
        { status: 400 }
      );
    }

    if (!isValidEmail(email)) {
      return NextResponse.json(
        { ok: false, error: 'يرجى إدخال بريد إلكتروني صالح للتواصل.' },
        { status: 400 }
      );
    }

    if (bookTitle.length < 2 || bookTitle.length > 200) {
      return NextResponse.json(
        { ok: false, error: 'يرجى كتابة عنوان الكتاب أو المخطوط.' },
        { status: 400 }
      );
    }

    if (!ALLOWED_BOOK_TYPES.has(bookType) || !ALLOWED_PAPER_STOCKS.has(paperStockId)) {
      return NextResponse.json(
        { ok: false, error: 'بيانات نوع الكتاب أو الورق غير صالحة.' },
        { status: 400 }
      );
    }

    if (!Number.isFinite(pageCount) || pageCount < 40 || pageCount > 2000) {
      return NextResponse.json(
        { ok: false, error: 'عدد الصفحات خارج النطاق المسموح.' },
        { status: 400 }
      );
    }

    // Recipient email stays strictly on the server and is never returned to the client
    const recipientEmail = process.env.ORDER_RECIPIENT_EMAIL || 'mohtedaei@gmail.com';
    const subject = `طلب تنضيد جديد من منصة مهتدائي: ${bookTitle}`;
    const addonsText = addons.length > 0 ? addons.join('، ') : 'بدون إضافات';

    const plainMessage = [
      'طلب تنضيد جديد عبر منصة مهتدائي',
      '----------------------------------------',
      `الاسم: ${name}`,
      `البريد الإلكتروني للعميل: ${email}`,
      `عنوان الكتاب: ${bookTitle}`,
      `نوع الإصدار: ${bookTypeLabel}`,
      `عدد الصفحات التقديري: ${pageCount} صفحة`,
      `نوع الورق: ${paperStockLabel}`,
      `عرض الكعب التقديري: ${spineWidthMm} mm`,
      `الخدمات الإضافية: ${addonsText}`,
      `النطاق التقديري: ${estimatedRange}`,
      `مدة التنفيذ المتوقعة: ${estimatedDays} يوماً`,
      'ملاحظات إضافية:',
      notes || 'لا توجد ملاحظات إضافية.',
    ].join('\n');

    // 1. Direct delivery via Resend if RESEND_API_KEY is configured
    const resendApiKey = process.env.RESEND_API_KEY;
    if (resendApiKey) {
      const resendRes = await fetch('https://api.resend.com/emails', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${resendApiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          from: process.env.RESEND_FROM_EMAIL || 'Mohtadaei Orders <onboarding@resend.dev>',
          to: [recipientEmail],
          reply_to: email,
          subject,
          text: plainMessage,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!resendRes.ok) {
        return NextResponse.json(
          { ok: false, error: 'تعذر إرسال الطلب حالياً، يرجى المحاولة مرة أخرى.' },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // 2. Direct delivery via Gmail SMTP if GMAIL_APP_PASSWORD is configured
    const gmailAppPassword = process.env.GMAIL_APP_PASSWORD;
    if (gmailAppPassword) {
      const gmailUser = process.env.GMAIL_USER || recipientEmail;
      const transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
          user: gmailUser,
          pass: gmailAppPassword.replace(/\s+/g, ''),
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });

      await transporter.sendMail({
        from: `"منصة مهتدائي" <${gmailUser}>`,
        to: recipientEmail,
        replyTo: email,
        subject,
        text: plainMessage,
      });

      return NextResponse.json({ ok: true });
    }

    // 3. Generic SMTP relay if SMTP_HOST + SMTP_USER + SMTP_PASS are configured
    const smtpHost = process.env.SMTP_HOST;
    const smtpUser = process.env.SMTP_USER;
    const smtpPass = process.env.SMTP_PASS;
    if (smtpHost && smtpUser && smtpPass) {
      const smtpPort = Number(process.env.SMTP_PORT) || 465;
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      });

      await transporter.sendMail({
        from: `"منصة مهتدائي" <${smtpUser}>`,
        to: recipientEmail,
        replyTo: email,
        subject,
        text: plainMessage,
      });

      return NextResponse.json({ ok: true });
    }

    // 4. Optional HTTPS server-side webhook (e.g. Google Apps Script Web App)
    const webhookUrl = process.env.ORDER_WEBHOOK_URL;
    if (webhookUrl && isSafeHttpsWebhook(webhookUrl)) {
      const webhookRes = await fetch(webhookUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          to: recipientEmail,
          replyTo: email,
          subject,
          name,
          email,
          bookTitle,
          bookTypeLabel,
          pageCount,
          paperStockLabel,
          spineWidthMm,
          addons: addonsText,
          estimatedRange,
          estimatedDays,
          notes,
          text: plainMessage,
        }),
        signal: AbortSignal.timeout(8000),
      });

      if (!webhookRes.ok) {
        return NextResponse.json(
          { ok: false, error: 'تعذر إرسال الطلب حالياً، يرجى المحاولة مرة أخرى.' },
          { status: 502 }
        );
      }

      return NextResponse.json({ ok: true });
    }

    // 5. Activated FormSubmit server-side relay (keeps recipient email strictly hidden from client)
    const relayOrigin =
      process.env.FORMSUBMIT_ORIGIN ||
      'https://ais-dev-jzm7yzdut2im2ogykxtdur-759166272619.europe-west1.run.app';
    const relayReferer = `${relayOrigin.replace(/\/+$/, '')}/`;

    const relayRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipientEmail)}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
          Origin: relayOrigin,
          Referer: relayReferer,
        },
        body: JSON.stringify({
          _subject: subject,
          _replyto: email,
          _template: 'table',
          _captcha: 'false',
          الاسم: name,
          البريد_الإلكتروني: email,
          عنوان_الكتاب: bookTitle,
          نوع_الإصدار: bookTypeLabel,
          عدد_الصفحات: `${pageCount} صفحة`,
          وزن_الورق: paperStockLabel,
          عرض_الكعب: `${spineWidthMm} mm`,
          الخدمات_الإضافية: addonsText,
          التكلفة_التقديرية: estimatedRange,
          المدة_المتوقعة: `${estimatedDays} يوماً`,
          الملاحظات: notes || 'لا توجد ملاحظات',
        }),
        signal: AbortSignal.timeout(15000),
      }
    );

    if (!relayRes.ok) {
      return NextResponse.json(
        { ok: false, error: 'تعذر إرسال الطلب في الوقت الحالي، يرجى المحاولة لاحقاً.' },
        { status: 502 }
      );
    }

    const relayData = await relayRes.json().catch(() => null);
    if (!relayData || (relayData.success !== 'true' && relayData.success !== true)) {
      return NextResponse.json(
        { ok: false, error: 'لم تكتمل عملية إرسال البريد، يرجى المحاولة مرة أخرى.' },
        { status: 502 }
      );
    }

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { ok: false, error: 'تعذر إرسال الطلب في الوقت الحالي، يرجى المحاولة مرة أخرى.' },
      { status: 500 }
    );
  }
}
