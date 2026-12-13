const nodemailer = require('nodemailer');

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function validatePayload(body) {
  if (!body || typeof body !== 'object') return 'Invalid request payload.';
  const fullName = String(body.fullName || '').trim();
  const email = String(body.email || '').trim();
  const category = String(body.category || '').trim();
  const subject = String(body.subject || '').trim();
  const message = String(body.message || '').trim();

  if (!fullName) return 'Full Name is required.';
  if (!EMAIL_RE.test(email)) return 'A valid business email address is required.';
  if (!category) return 'Inquiry category is required.';
  if (!subject) return 'Subject is required.';
  if (message.length < 15) return 'Message must be at least 15 characters.';
  return null;
}

async function sendViaResend(payload, toEmail) {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) return null;

  const fromEmail = process.env.CONTACT_FROM_EMAIL || 'onboarding@resend.dev';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({
      from: fromEmail,
      to: [toEmail],
      reply_to: payload.email,
      subject: `[HANSAI Corporate Inquiry - ${payload.category}] ${payload.subject}`,
      text: formatPlainText(payload)
    })
  });

  if (!res.ok) {
    const errBody = await res.text();
    throw new Error(`Resend API error (${res.status}): ${errBody}`);
  }
  return true;
}

async function sendViaSmtp(payload, toEmail) {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;

  const port = Number(process.env.SMTP_PORT || 587);
  const transporter = nodemailer.createTransport({
    host,
    port,
    secure: port === 465,
    auth: { user, pass }
  });

  await transporter.sendMail({
    from: process.env.CONTACT_FROM_EMAIL || user,
    to: toEmail,
    replyTo: payload.email,
    subject: `[HANSAI Corporate Inquiry - ${payload.category}] ${payload.subject}`,
    text: formatPlainText(payload)
  });

  return true;
}

function formatPlainText(p) {
  return [
    'HANSAI INTERNATIONAL GROUP — CORPORATE WEBSITE INQUIRY',
    '------------------------------------------------------------',
    `Full Name     : ${p.fullName || ''}`,
    `Company Name  : ${p.companyName || 'Not specified'}`,
    `Business Email: ${p.email || ''}`,
    `Phone Number  : ${p.phone || 'Not specified'}`,
    `Country       : ${p.country || 'Not specified'}`,
    `Category      : ${p.category || ''}`,
    `Subject       : ${p.subject || ''}`,
    '------------------------------------------------------------',
    'Message:',
    p.message || ''
  ].join('\n');
}

module.exports = async function handler(req, res) {
  if (req.method !== 'POST') {
    res.statusCode = 405;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: 'Method Not Allowed. Use POST.' }));
    return;
  }

  let body = req.body;
  if (!body || typeof body === 'string') {
    try {
      body = typeof body === 'string' ? JSON.parse(body) : {};
    } catch (_e) {
      res.statusCode = 400;
      res.setHeader('Content-Type', 'application/json');
      res.end(JSON.stringify({ ok: false, error: 'Malformed JSON body.' }));
      return;
    }
  }

  const validationError = validatePayload(body);
  if (validationError) {
    res.statusCode = 400;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: validationError }));
    return;
  }

  const toEmail = process.env.CONTACT_TO_EMAIL;
  if (!toEmail) {
    res.statusCode = 503;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: false,
        error:
          'Email delivery is not configured yet (missing CONTACT_TO_EMAIL and SMTP/RESEND credentials). Configure environment variables to enable live email transmission.'
      })
    );
    return;
  }

  try {
    const sentResend = await sendViaResend(body, toEmail);
    const sentSmtp = sentResend ? true : await sendViaSmtp(body, toEmail);

    if (!sentSmtp) {
      res.statusCode = 503;
      res.setHeader('Content-Type', 'application/json');
      res.end(
        JSON.stringify({
          ok: false,
          error:
            'No email transport configured (set RESEND_API_KEY or SMTP_HOST/SMTP_USER/SMTP_PASS along with CONTACT_TO_EMAIL).'
        })
      );
      return;
    }

    res.statusCode = 200;
    res.setHeader('Content-Type', 'application/json');
    res.end(
      JSON.stringify({
        ok: true,
        message: 'Your inquiry has been transmitted to HANSAI INTERNATIONAL GROUP corporate communications.'
      })
    );
  } catch (err) {
    res.statusCode = 502;
    res.setHeader('Content-Type', 'application/json');
    res.end(JSON.stringify({ ok: false, error: `Email delivery failed: ${err.message}` }));
  }
};
