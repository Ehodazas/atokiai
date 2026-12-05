// C. Cross-page transitions: name only the cabin being navigated to/from, so nothing else is lifted above the page.
(() => {
  const slug = u => { try { return (new URL(u).pathname.match(/\/(?:nameliai|cabins)\/([a-z]+)$/) || [])[1]; } catch (e) { return null; } };
  const tag = (s, on) => {
    document.querySelectorAll('[data-vt-ph="' + s + '"]').forEach(e => { e.style.viewTransitionName = on ? 'ph-' + s : ''; e.style.viewTransitionClass = on ? 'ph' : ''; });
    document.querySelectorAll('[data-vt-t="' + s + '"]').forEach(e => { e.style.viewTransitionName = on ? 't-' + s : ''; e.style.viewTransitionClass = on ? 'tt' : ''; });
  };
  addEventListener('pageswap', e => { const s = e.viewTransition && e.activation && slug(e.activation.entry.url); if (s) tag(s, true); });
  addEventListener('pagereveal', e => {
    const from = e.viewTransition && window.navigation && navigation.activation && navigation.activation.from;
    const s = from && slug(from.url);
    if (s) { tag(s, true); e.viewTransition.finished.finally(() => tag(s, false)); }
  });
})();
