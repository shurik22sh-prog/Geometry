// js/pages/normal-home.js – מסך הבית של נושא "התפלגות נורמלית" (#/normal)

const PageNormalHome = (() => {
  function render(el) {
    el.innerHTML = `
      <div class="home-hero">
        <h1><em>${NORMAL_DIST.title}</em></h1>
        <p>${NORMAL_DIST.subtitle}</p>
      </div>
      <div class="home-grid">
        ${NORMAL_DIST.modules.map(m => `
          <div class="home-card primary normal-card" data-nav="${m.path}">
            <div class="card-icon">${m.icon}</div>
            <div class="card-body">
              <div class="card-title">${m.title}</div>
              <div class="card-desc">${m.desc}</div>
            </div>
          </div>`).join('')}
      </div>
    `;

    el.querySelectorAll('[data-nav]').forEach(card => {
      card.addEventListener('click', e => Router.navigate(e.currentTarget.dataset.nav));
    });
  }

  return { render };
})();
