/* Курс-ассистент: клиентская база знаний (retrieval по ключевым словам).
   Работает офлайн, без бэкенда — демонстрирует "AI Content & Knowledge Layer" (M2). */
(function () {
  const log = document.getElementById('chat-log');
  const input = document.getElementById('chat-input');
  const sendBtn = document.getElementById('chat-send');
  if (!log) return;

  // База знаний: вопрос распознаётся по ключевым словам, ответ — из материалов курса.
  const KB = [
    { k: ['attention','внимани','self-attention','qkv','q k v','query','key','value'],
      a: 'Механизм внимания (attention) позволяет каждому токену «посмотреть» на все остальные и взвесить их важность. Для каждого токена считаются три вектора: Query (что я ищу), Key (чем я являюсь) и Value (что я несу). Похожесть Query·Key даёт веса (через softmax), которыми взвешиваются Value. Формула: softmax(QKᵀ/√d)·V. Подробно — в Теме 2.' },
    { k: ['transformer','трансформер','архитектур','vaswani','2017'],
      a: 'Transformer (Vaswani et al., 2017, «Attention is All You Need») заменил рекуррентность чистым вниманием. Это позволило обрабатывать всю последовательность параллельно и обучать огромные модели. Состоит из энкодера и декодера, блоки = multi-head attention + feed-forward + residual + LayerNorm. См. Тему 2.' },
    { k: ['encoder','decoder','enc-dec','энкодер','декодер','bert','gpt','t5','only'],
      a: 'Есть три ветви: encoder-only (BERT — понимание текста), decoder-only (GPT — генерация) и encoder-decoder (T5/BART — перевод/seq2seq). Современные LLM (GPT, Llama, Claude) — это decoder-only с causal-маской: каждый токен видит только предыдущие. Эта ветвь победила из-за простоты, масштабируемости и in-context learning. См. Тему 3.' },
    { k: ['обуч','train','pretrain','предобуч','токен','токениз','bpe','scaling','chinchilla','данны'],
      a: 'Обучение идёт в два этапа. Pretraining: модель предсказывает следующий токен на гигантском корпусе текста (self-supervised). Токены — это subword-кусочки (BPE). Scaling laws (Kaplan 2020, Chinchilla 2022) показывают, как качество растёт с параметрами, данными и compute. См. Тему 4 и демо токенизатора в Лаборатории.' },
    { k: ['rlhf','alignment','выравнив','sft','dpo','instruct','reward'],
      a: 'Alignment превращает «предсказатель текста» в полезного ассистента. Этапы: SFT (дообучение на примерах диалогов) → RLHF/DPO (обучение на человеческих предпочтениях через reward-модель). Именно RLHF сделал ChatGPT удобным. См. Тему 5.' },
    { k: ['chatgpt','gpt-3','gpt-4','gpt3','gpt4','истори','openai','когда','появил'],
      a: 'Хронология: GPT-1 (2018) — идея pretraining; GPT-2 (2019) — генерация связного текста; GPT-3 (2020) — few-shot learning; InstructGPT (2022) — RLHF; ChatGPT (ноябрь 2022) — массовый прорыв; GPT-4 (2023) — мультимодальность и рассуждения; далее — reasoning-модели и агенты. См. Тему 5 (таймлайн).' },
    { k: ['reasoning','рассужд','chain','o1','o3','test-time','thinking','цепочк'],
      a: 'Reasoning-модели тратят «время на размышление» (test-time compute): генерируют цепочку рассуждений перед ответом, что резко улучшает математику и логику. Это ключевой тренд 2024–2026. См. Тему 6.' },
    { k: ['rag','retrieval','база знани','embedding','поиск','галлюцин','hallucin'],
      a: 'RAG (Retrieval-Augmented Generation) — подмешивание найденных документов в контекст, чтобы модель отвечала по актуальным/приватным данным и меньше галлюцинировала. Кстати, этот ассистент — упрощённый пример retrieval по базе знаний курса. См. Тему 6.' },
    { k: ['агент','agent','tool','инструмент','function call','mcp'],
      a: 'Агенты — это LLM, которые вызывают инструменты (поиск, код, API) и действуют итеративно для достижения цели. Tool use / function calling — основа современных ассистентов и автоматизации. См. Тему 6.' },
    { k: ['мультимодал','multimodal','картинк','изображен','видео','аудио','vision'],
      a: 'Мультимодальные LLM принимают не только текст, но и изображения, аудио, видео (всё кодируется в общее пространство токенов). Примеры: GPT-4o, Gemini, Claude. См. Тему 6.' },
    { k: ['контекст','context','window','окно','длин'],
      a: 'Контекстное окно — сколько токенов модель удерживает за раз. Выросло от ~2k (GPT-3) до 100k–1M+ токенов, что позволяет работать с целыми книгами и кодовыми базами. См. Тему 6.' },
    { k: ['mixture','moe','эксперт','expert'],
      a: 'MoE (Mixture of Experts) — архитектура, где на каждый токен активируется лишь часть «экспертов»-подсетей. Даёт много параметров при умеренной стоимости вычислений. См. Тему 6.' },
    { k: ['что такое llm','что такое','llm','язык','модель','зачем'],
      a: 'LLM (большая языковая модель) — нейросеть, обученная предсказывать следующий токен на огромных текстах. Из этой простой задачи возникают перевод, рассуждения, код и диалог. «Большая» = миллиарды параметров. Начни с Темы 1.' },
    { k: ['программа','курс','темы','план','сколько'],
      a: 'Курс состоит из 6 тем: 1) Что такое LLM, 2) Attention и Transformer, 3) Encoder/Decoder и GPT, 4) Обучение моделей, 5) Alignment и история ChatGPT, 6) Современные LLM. Плюс Лаборатория, тесты и этот ассистент. Открой страницу «Программа».' },
    { k: ['тест','контрол','экзамен','оцен','зачёт','зачет'],
      a: 'Тесты с автопроверкой есть в конце каждой темы и сводно на странице «Контроль». Результаты сохраняются и влияют на твой прогресс и бейджи (страница «Прогресс»).' },
  ];

  const FALLBACK = 'Я ассистент курса по LLM и отвечаю по его материалам. Спроси про: attention, Transformer, encoder/decoder, обучение моделей, токенизацию, RLHF, историю ChatGPT, reasoning, RAG, агентов или мультимодальность. Можно также открыть нужную тему в меню.';

  function answer(text) {
    const t = text.toLowerCase();
    let best = null, bestScore = 0;
    KB.forEach(item => {
      let s = 0;
      item.k.forEach(kw => { if (t.includes(kw)) s += kw.length; });
      if (s > bestScore) { bestScore = s; best = item; }
    });
    return bestScore > 0 ? best.a : FALLBACK;
  }

  function add(role, text) {
    const m = document.createElement('div');
    m.className = 'msg ' + role;
    m.textContent = text;
    log.appendChild(m);
    log.scrollTop = log.scrollHeight;
    return m;
  }

  function ask(text) {
    if (!text.trim()) return;
    add('user', text);
    input.value = '';
    const typing = add('bot', '…');
    setTimeout(() => { typing.textContent = answer(text); }, 350);
  }

  sendBtn.addEventListener('click', () => ask(input.value));
  input.addEventListener('keydown', e => { if (e.key === 'Enter') ask(input.value); });
  document.querySelectorAll('.suggest button').forEach(b =>
    b.addEventListener('click', () => ask(b.textContent)));

  add('bot', 'Привет! Я ИИ-ассистент курса «Введение в современные LLM». Задай вопрос по материалам — например, «Что такое attention?» или «Чем decoder-only отличается от encoder-decoder?»');
})();
