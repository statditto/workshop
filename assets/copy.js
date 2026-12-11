(() => {
  'use strict';
  const input = document.getElementById('ai-markdown');
  const copyButton = document.getElementById('copy-markdown');
  const selectButton = document.getElementById('select-markdown');
  const status = document.getElementById('copy-status');
  if (!input || !copyButton || !selectButton || !status) return;

  function announce(message, error = false) {
    status.textContent = message;
    status.dataset.error = String(error);
  }

  function selectAll() {
    input.focus({ preventScroll: true });
    input.select();
    input.setSelectionRange(0, input.value.length);
  }

  function legacyCopy() {
    selectAll();
    try { return document.execCommand('copy'); }
    catch { return false; }
  }

  copyButton.addEventListener('click', async () => {
    copyButton.disabled = true;
    copyButton.textContent = 'コピーしています…';
    let copied = false;
    try {
      if (navigator.clipboard && window.isSecureContext) {
        await navigator.clipboard.writeText(input.value);
        copied = true;
      }
    } catch { /* Use selection-based copying if clipboard permission is denied. */ }
    if (!copied) copied = legacyCopy();
    copyButton.disabled = false;
    copyButton.textContent = 'Markdownをコピー';
    if (copied) {
      announce('全文をコピーしました。');
      copyButton.focus({ preventScroll: true });
    } else {
      announce('自動コピーできませんでした。選択された文章を、長押しまたはコピー操作でコピーしてください。', true);
    }
  });

  selectButton.addEventListener('click', () => {
    selectAll();
    announce('全文を選択しました。長押しまたはコピー操作でコピーしてください。');
  });

  copyButton.hidden = false;
  selectButton.hidden = false;

  // Show scroll guidance only for tables that actually overflow their region.
  const scrollRegions = [...document.querySelectorAll('.table-wrap')];
  function updateTableGuidance() {
    for (const region of scrollRegions) {
      const help = region.nextElementSibling;
      if (help?.classList.contains('table-help')) {
        help.hidden = region.scrollWidth <= region.clientWidth + 1;
      }
    }
  }
  updateTableGuidance();
  if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updateTableGuidance);
    scrollRegions.forEach(region => observer.observe(region));
  } else {
    window.addEventListener('resize', updateTableGuidance);
  }
})();
