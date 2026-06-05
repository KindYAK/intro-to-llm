/* Shared header / footer / nav / progress — injected on every page */
(function () {
  const NAV = [
    { href: 'index.html', label: 'Главная' },
    { href: 'about.html', label: 'О курсе' },
    { href: 'program.html', label: 'Программа' },
    {
      label: 'Темы', dropdown: [
        { href: 'topic1.html', label: 'Тема 1. Что такое LLM' },
        { href: 'topic2.html', label: 'Тема 2. Attention и Transformer' },
        { href: 'topic3.html', label: 'Тема 3. От enc-dec к decoder-only (GPT)' },
        { href: 'topic4.html', label: 'Тема 4. Как обучаются модели' },
        { href: 'topic5.html', label: 'Тема 5. Alignment и история ChatGPT' },
        { href: 'topic6.html', label: 'Тема 6. Современные LLM' },
      ]
    },
    { href: 'lab.html', label: 'Лаборатория' },
    { href: 'assistant.html', label: 'AI-ассистент' },
    { href: 'assessment.html', label: 'Контроль' },
    { href: 'progress.html', label: 'Прогресс' },
    { href: 'methodology.html', label: 'Методология' },
    { href: 'instructor.html', label: 'Преподаватель' },
  ];

  const here = location.pathname.split('/').pop() || 'index.html';

  function linkHTML(item) {
    if (item.dropdown) {
      const active = item.dropdown.some(d => d.href === here) ? ' active' : '';
      return `<div class="dropdown"><a href="${item.dropdown[0].href}" class="${active.trim()}">${item.label}</a>
        <div class="dropdown-menu">${item.dropdown.map(d =>
          `<a href="${d.href}">${d.label}</a>`).join('')}</div></div>`;
    }
    const active = item.href === here ? ' active' : '';
    return `<a href="${item.href}" class="${active.trim()}">${item.label}</a>`;
  }

  const header = `
  <header class="site-header">
    <nav class="nav">
      <a class="brand" href="index.html"><span class="logo">🧠</span> Современные&nbsp;LLM</a>
      <button class="nav-toggle" aria-label="Меню">☰</button>
      <div class="nav-links">${NAV.map(linkHTML).join('')}</div>
    </nav>
  </header>`;

  const year = 2026;
  const footer = `
  <footer class="site-footer">
    <div class="wrap">
      <div>© ${year} · Курс «Введение в современные LLM» · Финальный проект</div>
      <div>Сделано как учебный сайт дисциплины · <a href="methodology.html">AI-оркестрация</a> · <a href="progress.html">Мой прогресс</a></div>
    </div>
  </footer>`;

  const h = document.getElementById('site-header');
  if (h) h.outerHTML = header;
  const f = document.getElementById('site-footer');
  if (f) f.outerHTML = footer;

  // mobile toggle
  document.addEventListener('click', e => {
    if (e.target.classList.contains('nav-toggle')) {
      document.querySelector('.nav-links').classList.toggle('open');
    }
  });

  // reveal on scroll
  const io = new IntersectionObserver(entries => {
    entries.forEach(en => { if (en.isIntersecting) { en.target.classList.add('in'); io.unobserve(en.target); } });
  }, { threshold: .12 });
  document.querySelectorAll('.reveal').forEach(el => io.observe(el));

  // ---------- Progress API (localStorage) ----------
  window.Progress = {
    key: 'llm_course_progress_v1',
    read() { try { return JSON.parse(localStorage.getItem(this.key)) || {}; } catch { return {}; } },
    write(d) { localStorage.setItem(this.key, JSON.stringify(d)); },
    markTopic(id) { const d = this.read(); d.topics = d.topics || {}; d.topics[id] = true; this.write(d); },
    isTopicDone(id) { const d = this.read(); return !!(d.topics && d.topics[id]); },
    saveQuiz(id, score, total) {
      const d = this.read(); d.quizzes = d.quizzes || {};
      const prev = d.quizzes[id];
      if (!prev || score > prev.score) d.quizzes[id] = { score, total };
      this.write(d);
    },
    quiz(id) { const d = this.read(); return (d.quizzes || {})[id]; },
    stats() {
      const d = this.read();
      const topics = Object.keys(d.topics || {}).length;
      const quizzes = Object.values(d.quizzes || {});
      const passed = quizzes.filter(q => q.score / q.total >= 0.6).length;
      const pts = quizzes.reduce((s, q) => s + q.score * 10, 0) + topics * 20;
      return { topics, quizzesTaken: quizzes.length, quizzesPassed: passed, points: pts };
    }
  };

  // mark "lesson read" button if present
  const btn = document.getElementById('mark-read');
  if (btn) {
    const tid = btn.dataset.topic;
    const refresh = () => {
      if (Progress.isTopicDone(tid)) { btn.textContent = '✓ Тема пройдена'; btn.classList.add('btn-primary'); }
    };
    refresh();
    btn.addEventListener('click', () => { Progress.markTopic(tid); refresh(); btn.textContent = '✓ Отмечено! Тема пройдена'; });
  }
})();
