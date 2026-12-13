// Functional inquiry & recruitment form validation and backend integration.
// Never simulates successful submission when backend mail transport is not configured.

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function initInquiryForm(formId, statusId, { defaultCategory = '' } = {}) {
  const form = document.getElementById(formId);
  const statusBox = document.getElementById(statusId);
  if (!form || !statusBox) return;

  if (defaultCategory) {
    const catSelect = form.querySelector('[name="category"]');
    if (catSelect) catSelect.value = defaultCategory;
  }

  function showStatus(type, title, detail, mailtoHref = '') {
    statusBox.classList.remove('hidden', 'border-emerald-300', 'bg-emerald-50', 'text-emerald-950', 'border-amber-300', 'bg-amber-50', 'text-amber-950', 'border-red-300', 'bg-red-50', 'text-red-950');

    if (type === 'success') {
      statusBox.classList.add('border-emerald-300', 'bg-emerald-50', 'text-emerald-950');
    } else if (type === 'warning') {
      statusBox.classList.add('border-amber-300', 'bg-amber-50', 'text-amber-950');
    } else {
      statusBox.classList.add('border-red-300', 'bg-red-50', 'text-red-950');
    }

    statusBox.innerHTML = `
      <p class="text-sm font-semibold">${title}</p>
      <p class="mt-1 text-xs leading-relaxed opacity-90">${detail}</p>
      ${
        mailtoHref
          ? `<a href="${mailtoHref}" class="mt-3 inline-flex items-center gap-1.5 rounded bg-[#0B2342] px-3.5 py-2 text-xs font-semibold text-white hover:bg-[#155AA8]">
              Open Pre-Filled Email Client ↗
            </a>`
          : ''
      }
    `;
  }

  function validateField(input) {
    const val = input.value.trim();
    const required = input.hasAttribute('required');
    let err = '';

    if (required && !val) {
      err = 'This field is required.';
    } else if (input.type === 'email' && val && !EMAIL_RE.test(val)) {
      err = 'Please enter a valid business email address.';
    } else if (input.name === 'phone' && val && val.replace(/[^\d+]/g, '').length < 7) {
      err = 'Please enter a valid contact phone number.';
    } else if (input.name === 'message' && val.length < 15) {
      err = 'Please provide at least 15 characters describing your inquiry.';
    }

    const errEl = form.querySelector(`[data-error-for="${input.name}"]`);
    if (errEl) {
      errEl.textContent = err;
      errEl.classList.toggle('hidden', !err);
    }
    input.setAttribute('aria-invalid', err ? 'true' : 'false');
    input.classList.toggle('border-red-500', Boolean(err));
    return !err;
  }

  form.querySelectorAll('input, select, textarea').forEach((field) => {
    field.addEventListener('blur', () => validateField(field));
    field.addEventListener('input', () => {
      if (field.getAttribute('aria-invalid') === 'true') {
        validateField(field);
      }
    });
  });

  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    const fields = Array.from(form.querySelectorAll('input, select, textarea'));
    const allValid = fields.map((f) => validateField(f)).every(Boolean);

    if (!allValid) {
      showStatus('error', 'Validation Error', 'Please review the highlighted fields before submitting your inquiry.');
      return;
    }

    const payload = Object.fromEntries(new FormData(form).entries());
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalBtnText = submitBtn ? submitBtn.textContent : '';
    if (submitBtn) {
      submitBtn.disabled = true;
      submitBtn.textContent = 'Submitting...';
    }

    const mailSubject = encodeURIComponent(`[${payload.category || 'Inquiry'}] ${payload.subject || 'Corporate Inquiry'}`);
    const mailBody = encodeURIComponent(
      `Full Name: ${payload.fullName || ''}\n` +
      `Company: ${payload.companyName || ''}\n` +
      `Email: ${payload.email || ''}\n` +
      `Phone: ${payload.phone || ''}\n` +
      `Country: ${payload.country || ''}\n` +
      `Category: ${payload.category || ''}\n\n` +
      `${payload.message || ''}`
    );
    const mailtoFallback = `mailto:?subject=${mailSubject}&body=${mailBody}`;

    try {
      const response = await fetch('/api/inquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      const data = await response.json().catch(() => ({}));

      if (response.ok && data.ok) {
        showStatus(
          'success',
          'Inquiry Delivered',
          data.message || 'Your corporate inquiry has been transmitted to HANSAI INTERNATIONAL GROUP.'
        );
        form.reset();
      } else {
        showStatus(
          'warning',
          'Email Transport Configuration Required',
          data.error ||
            'The inquiry backend responded, but live SMTP/email delivery credentials are not yet configured on this server. Your message was not falsely marked as sent.',
          mailtoFallback
        );
      }
    } catch (_err) {
      showStatus(
        'warning',
        'Backend Endpoint Unavailable',
        'Unable to reach the /api/inquiry mail endpoint (for example, if previewing as static files without the Node/Vercel backend). Your message has not been sent.',
        mailtoFallback
      );
    } finally {
      if (submitBtn) {
        submitBtn.disabled = false;
        submitBtn.textContent = originalBtnText;
      }
    }
  });
}
