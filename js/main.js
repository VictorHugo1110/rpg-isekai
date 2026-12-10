'use strict';
/* ==========================================================
   MAIN — inicialização e delegação de cliques
   ========================================================== */
(function () {
  document.addEventListener('click', e => {
    const el = e.target.closest('[data-a]');
    if (!el || el.disabled) return;
    const fn = G.A[el.dataset.a];
    if (fn) fn(el.dataset.v);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && !G.$('#modal').hidden && !G.$('#modal .win, #modal .lose')) G.closeModal();
  });
  G.load();
  G.go(G.save.intro ? 'town' : 'intro');
})();
