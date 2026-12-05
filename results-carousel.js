(() => {
  const gallery = document.querySelector('.stories-gallery');
  if (!gallery || gallery.classList.contains('is-ready')) return;

  const rows = [...gallery.querySelectorAll('.stories-row')];

  for (const row of rows) {
    const group = row.querySelector('.stories-group');
    const clone = group.cloneNode(true);
    clone.setAttribute('data-loop-clone', '');
    clone.setAttribute('aria-hidden', 'true');
    clone.querySelectorAll('a').forEach(link => link.setAttribute('tabindex', '-1'));
    group.after(clone);

    row.addEventListener('pointerdown', () => row.classList.add('is-interacting'));
    const release = () => row.classList.remove('is-interacting');
    window.addEventListener('pointerup', release);
    window.addEventListener('pointercancel', release);
    window.addEventListener('blur', release);

    // Keyboard users get a stable, scrollable row with only the original links.
    row.addEventListener('focusin', event => {
      if (!event.target.matches(':focus-visible')) return;
      row.classList.add('is-keyboard-active');
      requestAnimationFrame(() => {
        if (row.contains(document.activeElement)) {
          document.activeElement.scrollIntoView({ block: 'nearest', inline: 'nearest', behavior: 'instant' });
        }
      });
    });
    row.addEventListener('focusout', () => {
      queueMicrotask(() => {
        if (!row.contains(document.activeElement)) {
          row.classList.remove('is-keyboard-active');
          row.scrollLeft = 0;
        }
      });
    });
  }

  gallery.classList.add('is-ready');

  // Stop animating rows while they are outside the viewport.
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      entries.forEach(entry => entry.target.classList.toggle('is-offscreen', !entry.isIntersecting));
    }, { rootMargin: '80px 0px' });
    rows.forEach(row => observer.observe(row));
  }
})();
