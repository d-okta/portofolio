// Run at #kontak. Stub clipboard access so the check preserves the user's clipboard.
(async () => {
  const email = document.querySelector('.contact-mail');
  const button = document.querySelector('.copy-mail');
  const status = document.querySelector('.copy-status');
  if (!email.href.startsWith(`mailto:${email.textContent}?`)) throw Error('Email link mismatch');
  if (document.querySelectorAll('.contact-links a[href^="https://"]').length !== 3) throw Error('Missing social links');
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
