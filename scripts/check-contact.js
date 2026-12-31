// Run at #kontak. Stub clipboard access so the check preserves the user's clipboard.
(async () => {
  const wave = document.querySelector('.desk-wave');
  if (wave.classList.contains('in-view') && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const positions = () => [...wave.children].map(path => getComputedStyle(path).translate);
    const before = positions();
    await new Promise(resolve => setTimeout(resolve, 400));
    if (positions().some((x, i) => x === before[i])) throw Error('Footer wave stopped while idle');
  }
  const email = document.querySelector('.contact-mail');
  const button = document.querySelector('.copy-mail');
  const status = document.querySelector('.copy-status');
  if (!email.href.startsWith(`mailto:${email.textContent}?`)) throw Error('Email link mismatch');
  if (document.querySelectorAll('.contact-links a[href^="https://"]').length !== 3) throw Error('Missing social links');
  const form = document.querySelector('.contact-form:not([hidden])');
  if (form) {
    const original = window.fetch;
    const result = form.querySelector('[role=status]');
    const message = form.elements.message;
    const draft = [form.elements.namedItem('name'), form.elements.email, message];
    const values = draft.map(field => field.value);
    let calls = 0;
    try {
      window.fetch = async (url, { body }) => {
        calls++;
        const data = JSON.parse(body);
        if (url !== 'https://api.web3forms.com/submit' || !data.access_key || data.message !== 'Test') throw Error('Invalid payload');
        return { ok: true, json: async () => ({ success: calls === 2 }) };
      };
      draft[0].value = 'Test';
      draft[1].value = 'test@example.com';
      message.value = 'Test';
      form.requestSubmit();
      form.requestSubmit();
      await new Promise(resolve => setTimeout(resolve, 0));
      if (calls !== 1 || !result.textContent || !message.value) throw Error('Failed submission lost the draft or submitted twice');
      form.requestSubmit();
      await new Promise(resolve => setTimeout(resolve, 0));
      if (calls !== 2 || !result.textContent || message.value) throw Error('Successful submission did not reset');
    } finally {
      window.fetch = original;
      draft.forEach((field, i) => field.value = values[i]);
      result.textContent = '';
    }
  }
  if (button.hidden) return;
  const descriptor = Object.getOwnPropertyDescriptor(navigator, 'clipboard');
  let copied;
  try {
    Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: async text => { copied = text; } } });
    button.click();
    await Promise.resolve();
    if (copied !== email.textContent || !status.textContent) throw Error('Email was not copied');
    navigator.clipboard.writeText = async () => { throw new Error('Permission denied'); };
    button.click();
    await Promise.resolve();
    if (getSelection().toString() !== copied) throw Error('Manual copy fallback failed');
  } finally {
    if (descriptor) Object.defineProperty(navigator, 'clipboard', descriptor);
    else delete navigator.clipboard;
    getSelection().removeAllRanges();
  }
})();
