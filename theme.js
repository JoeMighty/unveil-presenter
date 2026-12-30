// Light or dark. Without a choice the site follows the device. The choice stays in this browser.
(() => {
  const root = document.documentElement, key = 'colours', device = matchMedia('(prefers-color-scheme: dark)');
  const read = () => { try { const v = localStorage.getItem(key); return v === 'light' || v === 'dark' ? v : ''; } catch { return ''; } };
  let choice = read();
  const shown = () => choice || (device.matches ? 'dark' : 'light');

  // Pictures and the colour of the browser's bar ask the device. With a choice, they ask that.
  const settle = (el) => {
    const asked = el.dataset.media ??= el.media;
    const now = choice ? asked.replace(/\(prefers-color-scheme: (\w+)\)/, (_, c) => c === choice ? '(min-width: 0px)' : '(max-width: 0px)') : asked;
    if (el.media !== now) el.media = now;
  };
  const media = '[media*="prefers-color-scheme"], [data-media]';
  const show = () => {
    root.style.colorScheme = choice;
    root.dataset.colours = shown();
    document.querySelectorAll(media).forEach(settle);
    document.querySelector('.colours')?.setAttribute('aria-label', shown() === 'dark' ? 'Use light colours' : 'Use dark colours');
  };

  show();
  // While the page loads, so that no picture loads twice
  const seen = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach((n) => { if (n.nodeType === 1 && n.matches(media)) settle(n); })));
  if (choice) seen.observe(root, { childList: true, subtree: true });
  addEventListener('DOMContentLoaded', () => {
    seen.disconnect();
    show();
    document.querySelector('.colours')?.addEventListener('click', () => {
      const next = shown() === 'dark' ? 'light' : 'dark';
      choice = next === (device.matches ? 'dark' : 'light') ? '' : next;
      try { choice ? localStorage.setItem(key, choice) : localStorage.removeItem(key); } catch { /* It lasts for this page. */ }
      show();
    });
  });
  device.addEventListener('change', show);
  addEventListener('storage', (e) => { if (e.key === key || e.key === null) { choice = read(); show(); } });
})();
