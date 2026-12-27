// js/pages/subjects.js – מסך בחירת נושא (#/)

const PageSubjects = (() => {
  function render(el) {
    el.innerHTML = `
      <div class="home-hero">
        <h1>לומדים <em>מתמטיקה</em><br>בצורה חכמה</h1>
        <p>בחרו נושא כדי להתחיל</p>
      </div>
      <div class="home-grid subjects-grid">
        ${SUBJECTS.map(s => `
          <div class="home-card subject-card" data-nav="${s.path}" style="--card-accent:${s.accent}">
            <div class="card-icon">${s.icon}</div>
            <div class="card-body">
              <div class="card-title">${s.title}</div>
              <div class="card-desc">${s.desc}</div>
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
