// Escape partner data in text and quoted attributes; reject executable URL schemes.
(function () {
  const escapeHtml = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
  })[char]);
  const safeUrl = value => {
    try {
      const url = new URL(String(value || ''), 'https://nexrivium.com');
      return ['http:', 'https:'].includes(url.protocol) && !url.username && !url.password ? url.href : '';
    } catch { return ''; }
  };
  globalThis.nxAdminSecurity = { escapeHtml, safeUrl };
})();
