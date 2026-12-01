(() => {
  const viewer = document.querySelector('dialog');
  const opener = document.querySelector('.figure-open');
  const fallback = document.querySelector('.figure-fallback');
  if (!viewer || !opener || typeof viewer.showModal !== 'function') return;
  opener.hidden = false;
  fallback.hidden = true;
  opener.addEventListener('click', () => viewer.showModal());
  viewer.addEventListener('click', event => {
    const bounds = viewer.getBoundingClientRect();
    if (event.target === viewer && (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom)) viewer.close();
  });
  viewer.addEventListener('close', () => opener.focus({ preventScroll: true }));
})();
