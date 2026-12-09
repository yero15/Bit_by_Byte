(() => {
  const key = 'bit-by-bit-last-page';
  const allowed = new Set(['index.html', 'robot.html', 'boat.html']);
  const current = location.pathname.split('/').pop() || 'index.html';
  const isResumeLaunch = new URLSearchParams(location.search).has('resume');

  try {
    if (isResumeLaunch) {
      const lastPage = localStorage.getItem(key);
      if (allowed.has(lastPage) && lastPage !== current) {
        location.replace(new URL(lastPage, location.href).href);
        return;
      }
    }
    if (allowed.has(current)) localStorage.setItem(key, current);
  } catch (_) {
    // If browser storage is unavailable, keep the regular Arduino page as the fallback.
  }
})();
