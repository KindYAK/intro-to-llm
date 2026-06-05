/* Interactive demos for the Practice Lab page */
(function () {

  /* ---------- 1. Tokenizer (приближённый BPE-подобный сплит) ---------- */
  const tokIn = document.getElementById('tok-input');
  if (tokIn) {
    const out = document.getElementById('tok-output');
    const stat = document.getElementById('tok-stat');
    // грубая имитация subword-токенизации: режем по пробелам/пунктуации + длинные слова на куски
    function tokenize(text) {
      const raw = text.match(/\s+|[^\s\wа-яё]+|[\wа-яё]+/giu) || [];
      const toks = [];
      raw.forEach(p => {
        if (/^\s+$/.test(p)) { toks.push('␣'); return; }
        if (/^[\wа-яё]+$/iu.test(p) && p.length > 5) {
          // длинные слова бьём на куски ~3-4 символа (имитация subword)
          for (let i = 0; i < p.length; i += 4) toks.push((i ? '##' : '') + p.slice(i, i + 4));
        } else toks.push(p);
      });
      return toks;
    }
    function render() {
      const toks = tokenize(tokIn.value);
      out.innerHTML = toks.map(t => `<span class="token">${t === '␣' ? '·' : t}</span>`).join('');
      const chars = tokIn.value.length;
      const t = toks.filter(x => x !== '␣').length;
      stat.innerHTML = `Символов: <b>${chars}</b> · Токенов: <b>${t}</b> · ≈ <b>${(chars / Math.max(t,1)).toFixed(1)}</b> символа/токен. ` +
        `Модель «видит» не буквы и не слова, а вот эти кусочки.`;
    }
    tokIn.addEventListener('input', render);
    render();
  }

  /* ---------- 2. Softmax / температура: распределение следующего токена ---------- */
  const tempSlider = document.getElementById('temp-slider');
  if (tempSlider) {
    const tempVal = document.getElementById('temp-val');
    const bars = document.getElementById('temp-bars');
    // фиксированные "логиты" для слов-кандидатов после "Кошка сидит на ..."
    const cands = [
      { w: 'окне', logit: 3.1 }, { w: 'диване', logit: 2.7 }, { w: 'крыше', logit: 2.2 },
      { w: 'столе', logit: 1.9 }, { w: 'дереве', logit: 1.2 }, { w: 'Луне', logit: -0.4 },
      { w: 'интеграле', logit: -2.0 },
    ];
    function softmax(logits, T) {
      const z = logits.map(l => Math.exp(l / T));
      const s = z.reduce((a, b) => a + b, 0);
      return z.map(v => v / s);
    }
    function render() {
      const T = parseFloat(tempSlider.value);
      tempVal.textContent = T.toFixed(2);
      const probs = softmax(cands.map(c => c.logit), T);
      bars.innerHTML = cands.map((c, i) => {
        const p = probs[i] * 100;
        return `<div style="display:flex;align-items:center;gap:10px;margin:6px 0">
          <div style="width:90px;font-family:monospace">${c.w}</div>
          <div style="flex:1;background:var(--bg-card-2);border-radius:8px;overflow:hidden;height:22px">
            <div style="height:100%;width:${p}%;background:var(--grad)"></div></div>
          <div style="width:54px;text-align:right;color:var(--text-dim)">${p.toFixed(1)}%</div></div>`;
      }).join('');
    }
    tempSlider.addEventListener('input', render);
    render();
  }

  /* ---------- 3. Self-attention: тепловая карта (демо-веса) ---------- */
  const attnBtn = document.getElementById('attn-render');
  if (attnBtn) {
    const grid = document.getElementById('attn-grid');
    const sentInput = document.getElementById('attn-sentence');
    function build() {
      const words = (sentInput.value.trim() || 'кот сел на коврик').split(/\s+/).slice(0, 8);
      const n = words.length;
      // псевдо-веса: каждое слово немного смотрит на соседей + детерминированный шум
      function w(i, j) {
        const local = Math.exp(-Math.abs(i - j) / 1.5);
        const seed = ((i * 37 + j * 101) % 13) / 13 * 0.5;
        return local + seed;
      }
      let html = `<table style="border-collapse:separate;border-spacing:3px"><tr><td></td>`;
      words.forEach(wd => html += `<td style="font-size:.75rem;color:var(--text-dim);text-align:center">${wd}</td>`);
      html += `</tr>`;
      for (let i = 0; i < n; i++) {
        // нормируем строку (softmax-подобно)
        const row = words.map((_, j) => w(i, j));
        const sum = row.reduce((a, b) => a + b, 0);
        html += `<tr><td style="font-size:.75rem;color:var(--text-dim);padding-right:6px">${words[i]}</td>`;
        for (let j = 0; j < n; j++) {
          const v = row[j] / sum;
          const a = Math.min(1, v * n * 0.9);
          html += `<td><div class="heat-cell" title="${words[i]} → ${words[j]}: ${(v*100).toFixed(0)}%"
            style="background:rgba(124,108,255,${a.toFixed(2)})">${(v*100).toFixed(0)}</div></td>`;
        }
        html += `</tr>`;
      }
      html += `</table>`;
      grid.innerHTML = html;
    }
    attnBtn.addEventListener('click', build);
    build();
  }

})();
