/* Generic auto-graded quiz engine.
   Usage: define window.QUIZ = { id, questions:[{q, opts:[], answer:index, explain}] }
   and add <div id="quiz-mount"></div> + this script. */
(function () {
  const data = window.QUIZ;
  const mount = document.getElementById('quiz-mount');
  if (!data || !mount) return;

  let html = `<div class="quiz"><form id="quiz-form">`;
  data.questions.forEach((q, i) => {
    html += `<div class="q" data-i="${i}">
      <div class="qnum">Вопрос ${i + 1} из ${data.questions.length}</div>
      <p class="qtext">${q.q}</p>
      ${q.opts.map((o, j) =>
        `<label class="opt"><input type="radio" name="q${i}" value="${j}">${o}</label>`).join('')}
      <div class="explain" style="display:none;color:var(--text-dim);font-size:.9rem;margin-top:8px"></div>
    </div>`;
  });
  html += `<button type="submit" class="btn btn-primary">Проверить ответы</button>
    <button type="button" id="quiz-reset" class="btn" style="margin-left:8px">Сбросить</button>
    <div class="quiz-result" id="quiz-result"></div></div>`;
  mount.innerHTML = html;

  const form = document.getElementById('quiz-form');
  const result = document.getElementById('quiz-result');

  form.addEventListener('submit', e => {
    e.preventDefault();
    let score = 0;
    data.questions.forEach((q, i) => {
      const qEl = form.querySelector(`.q[data-i="${i}"]`);
      const opts = qEl.querySelectorAll('.opt');
      opts.forEach(o => o.classList.remove('correct', 'wrong'));
      const chosen = form.querySelector(`input[name="q${i}"]:checked`);
      opts[q.answer].classList.add('correct');
      if (chosen) {
        const val = +chosen.value;
        if (val === q.answer) score++;
        else opts[val].classList.add('wrong');
      }
      const ex = qEl.querySelector('.explain');
      if (q.explain) { ex.style.display = 'block'; ex.innerHTML = '💡 ' + q.explain; }
    });
    const total = data.questions.length;
    const pct = Math.round(score / total * 100);
    result.style.display = 'block';
    const ok = pct >= 60;
    result.style.background = ok ? 'rgba(52,211,153,.14)' : 'rgba(248,113,113,.14)';
    result.style.color = ok ? 'var(--good)' : 'var(--bad)';
    result.innerHTML = `${ok ? '🎉' : '🔁'} Результат: ${score} / ${total} (${pct}%)${ok ? ' — зачёт!' : ' — попробуй ещё раз'}`;
    if (window.Progress) Progress.saveQuiz(data.id, score, total);
    result.scrollIntoView({ behavior: 'smooth', block: 'center' });
  });

  document.getElementById('quiz-reset').addEventListener('click', () => {
    form.reset();
    form.querySelectorAll('.opt').forEach(o => o.classList.remove('correct', 'wrong'));
    form.querySelectorAll('.explain').forEach(e => e.style.display = 'none');
    result.style.display = 'none';
  });
})();
