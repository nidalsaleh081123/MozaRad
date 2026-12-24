(() => {
  const root = document.documentElement;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const fine = matchMedia('(pointer: fine)').matches;
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- Language (EN / AR) ---------- */
  const KEY = 'mozarad-lang';
  const isAr = () => root.dataset.lang === 'ar';
  function setLang(l, animate = false) {
    root.dataset.lang = l;
    root.lang = l;
    root.dir = l === 'ar' ? 'rtl' : 'ltr';
    try { localStorage.setItem(KEY, l); } catch (e) {}
    $$('[data-ph-en]').forEach((el) => { el.placeholder = el.dataset[l === 'ar' ? 'phAr' : 'phEn']; });
    if (animate) scrambleAll();
  }
  let saved = null;
  try { saved = localStorage.getItem(KEY); } catch (e) {}
  setLang(saved || ((navigator.language || '').startsWith('ar') ? 'ar' : 'en'));
  $('#langToggle').addEventListener('click', () => { setLang(isAr() ? 'en' : 'ar', true); renderChips(); });

  /* ---------- Scramble headline (EN) ---------- */
  const CH = '!<>-_\\/[]{}=+*^?#ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  function scrambleEl(el) {
    if (isAr() || reduce) return;
    const final = el.dataset.final || (el.dataset.final = el.textContent);
    const total = 24;
    let f = 0;
    const tick = () => {
      f++;
      const p = f / total;
      let out = '';
      for (let i = 0; i < final.length; i++) {
        const c = final[i];
        if (c === ' ') { out += c; continue; }
        out += (i / final.length) < p * 1.5 - 0.25 ? c : CH[(Math.random() * CH.length) | 0];
      }
      el.textContent = f < total ? out : final;
      if (f < total) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
  function scrambleAll() { $$('.scramble').forEach((el) => el.offsetParent && scrambleEl(el)); }
  setTimeout(scrambleAll, 250);

  /* ---------- Menu ---------- */
  const menuButton = $('.menu-toggle');
  const nav = $('.nav-links');
  menuButton?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    menuButton.setAttribute('aria-expanded', String(open));
  });
  $$('a', nav).forEach((a) => a.addEventListener('click', () => {
    nav.classList.remove('open');
    menuButton?.setAttribute('aria-expanded', 'false');
  }));
  $('#year').textContent = new Date().getFullYear();

  /* ---------- Reveal on scroll ---------- */
  const items = $$('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries, obs) => {
      entries.forEach((e) => {
        if (e.isIntersecting) { e.target.classList.add('visible'); obs.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach((i) => io.observe(i));
  } else items.forEach((i) => i.classList.add('visible'));

  /* ---------- Scroll scanner line + header ---------- */
  let ticking = false;
  const onScroll = () => {
    const h = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty('--p', h > 0 ? (scrollY / h).toFixed(4) : 0);
    ticking = false;
  };
  addEventListener('scroll', () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  onScroll();

  /* ---------- Custom cursor (desktop) ---------- */
  if (fine && !reduce) {
    document.body.classList.add('custom-cursor');
    const dot = $('.cursor-dot'), ring = $('.cursor-ring'), label = $('.cursor-label');
    let mx = innerWidth / 2, my = innerHeight / 2, rx = mx, ry = my;
    addEventListener('pointermove', (e) => {
      mx = e.clientX; my = e.clientY;
      dot.style.transform = `translate(${mx}px, ${my}px)`;
    }, { passive: true });
    (function follow() {
      rx += (mx - rx) * 0.18; ry += (my - ry) * 0.18;
      ring.style.transform = `translate(${rx}px, ${ry}px)`;
      requestAnimationFrame(follow);
    })();
    const interactive = 'a, button, input, .cap-card, .principle';
    document.addEventListener('pointerover', (e) => {
      const t = e.target;
      ring.classList.toggle('hover', !!t.closest(interactive));
      const sc = t.closest('#xrayFrame');
      ring.classList.toggle('scan', !!sc);
      label.textContent = sc ? 'SCAN' : '';
    });
    document.documentElement.addEventListener('pointerleave', () => { dot.style.opacity = 0; ring.style.opacity = 0; });
    document.documentElement.addEventListener('pointerenter', () => { dot.style.opacity = 1; ring.style.opacity = 1; });
  }

  /* ---------- Cursor light ---------- */
  if (fine && !reduce) {
    addEventListener('pointermove', (e) => {
      root.style.setProperty('--mx', e.clientX + 'px');
      root.style.setProperty('--my', e.clientY + 'px');
    }, { passive: true });
  }

  /* ---------- Magnetic buttons ---------- */
  if (fine && !reduce) {
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const dx = e.clientX - (r.left + r.width / 2);
        const dy = e.clientY - (r.top + r.height / 2);
        el.style.transform = `translate(${dx * 0.22}px, ${dy * 0.32}px)`;
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- 3D tilt cards ---------- */
  if (fine && !reduce) {
    $$('.tilt-target').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width;
        const y = (e.clientY - r.top) / r.height;
        el.style.transform = `perspective(900px) rotateX(${(0.5 - y) * 9}deg) rotateY(${(x - 0.5) * 11}deg)`;
        el.style.setProperty('--gx', x * 100 + '%');
        el.style.setProperty('--gy', y * 100 + '%');
      });
      el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    });
  }

  /* ---------- Scanner: heat follows the cursor over the X-ray ---------- */
  const frame = $('#xrayFrame');
  if (frame && fine) {
    frame.addEventListener('pointermove', (e) => {
      const r = frame.getBoundingClientRect();
      frame.style.setProperty('--sx', (e.clientX - r.left) + 'px');
      frame.style.setProperty('--sy', (e.clientY - r.top) + 'px');
      frame.classList.add('active');
    });
    frame.addEventListener('pointerleave', () => frame.classList.remove('active'));
    frame.addEventListener('pointerdown', () => frame.classList.add('active'));
  }

  /* ---------- Particles that assemble into the lungs ---------- */
  function initParticles() {
    const host = $('.hero-visual');
    if (!host || reduce) return;
    const cv = document.createElement('canvas');
    cv.className = 'hero-particles';
    host.prepend(cv);
    const ctx = cv.getContext('2d');
    const dpr = Math.min(devicePixelRatio || 1, 2);
    const paths = $$('.lungs path').slice(0, 2).map((p) => new Path2D(p.getAttribute('d')));
    const colors = ['#0EB5EF', '#4E85DD', '#8F54CB', '#AF3CC2', '#FF00AC'];
    let W, H, targets = [], parts = [], mx = -999, my = -999;

    function build() {
      const rect = host.getBoundingClientRect();
      W = rect.width; H = rect.height;
      cv.width = W * dpr; cv.height = H * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const s = Math.min(W, H) * 0.56 / 420;
      const ox = (W - 360 * s) / 2, oy = (H - 420 * s) / 2;
      const off = document.createElement('canvas');
      off.width = W; off.height = H;
      const o = off.getContext('2d');
      o.setTransform(s, 0, 0, s, ox, oy);
      o.fillStyle = '#000';
      paths.forEach((p) => o.fill(p));
      const d = o.getImageData(0, 0, W, H).data;
      targets = [];
      for (let y = 0; y < H; y += 6) for (let x = 0; x < W; x += 6) {
        if (d[(((y | 0) * W + (x | 0)) * 4) + 3] > 180) targets.push([x, y]);
      }
      const max = 900;
      const step = Math.max(1, Math.ceil(targets.length / max));
      targets = targets.filter((_, i) => i % step === 0);
      parts = targets.map(([tx, ty]) => ({
        x: Math.random() * W, y: Math.random() * H,
        tx, ty, c: colors[(Math.random() * colors.length) | 0],
        r: 0.8 + Math.random() * 1.2, ph: Math.random() * Math.PI * 2
      }));
    }
    build();
    let rt;
    addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 200); });
    host.addEventListener('pointermove', (e) => {
      const r = host.getBoundingClientRect();
      mx = e.clientX - r.left; my = e.clientY - r.top;
    });
    host.addEventListener('pointerleave', () => { mx = my = -999; });

    let t = 0;
    (function loop() {
      t += 0.016;
      ctx.clearRect(0, 0, W, H);
      for (const p of parts) {
        const breathe = Math.sin(t * 1.4 + p.ph) * 1.6;
        const tx = p.tx + breathe, ty = p.ty + breathe * 0.6;
        p.x += (tx - p.x) * 0.045;
        p.y += (ty - p.y) * 0.045;
        const dx = p.x - mx, dy = p.y - my, d2 = dx * dx + dy * dy;
        if (d2 < 3600) { const f = (3600 - d2) / 3600 * 6; p.x += dx / 60 * f; p.y += dy / 60 * f; }
        ctx.globalAlpha = 0.85;
        ctx.fillStyle = p.c;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, 6.283);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
      requestAnimationFrame(loop);
    })();
  }
  initParticles();

  /* ---------- Assistant ---------- */
  const KB = [
    { keys: ['diagnos', 'تشخيص', 'شخّص', 'تشخص', 'do i have', 'عندي', 'هل لدي', 'مرض', 'symptom', 'أعراض', 'اعراض', 'report', 'تقرير', 'حالتي', 'my x-ray', 'صورتي'],
      en: "I can't diagnose anyone, and MozaRad doesn't provide diagnoses or patient reports to the public. It's a research initiative exploring AI support for chest X-ray analysis.\n\nIf you're worried about symptoms or a scan, please speak with a doctor or radiologist.",
      ar: "لا أستطيع تشخيص أي شخص، ومُوزَراد لا يقدّم تشخيصات ولا تقارير لحالات فردية للجمهور. هو مبادرة بحثية تستكشف دعم الذكاء الاصطناعي لتحليل صور أشعة الصدر.\n\nإذا كنت قلقاً بشأن أعراض أو صورة أشعة، يُرجى التحدث مع طبيب أو أخصائي أشعة." },
    { keys: ['what is', 'about', 'mozarad', 'project', 'ما هو', 'ما هي', 'عن ', 'مشروع', 'مُوزَراد', 'موزراد', 'موزارد', 'مزرد'],
      en: 'MozaRad is an AI-powered radiology research initiative by MozaicAI. It explores how AI can make chest X-ray analysis more structured and its outputs easier to inspect.',
      ar: 'مُوزَراد مبادرة بحثية في الأشعة بالذكاء الاصطناعي، من MozaicAI. تستكشف كيف يمكن للذكاء الاصطناعي أن يجعل تحليل أشعة الصدر أكثر تنظيماً ومخرجاته أسهل في المراجعة.' },
    { keys: ['15', '15-category', 'multi', 'label', 'classif', 'تصنيف', 'فئات', 'متعدد'],
      en: 'The project explores a 15-category multi-label setup, so one image can represent several findings, plus a "No Finding" class. The scope is still a research direction.',
      ar: 'يستكشف المشروع إعداد تصنيف متعدد الفئات من 15 فئة، بحيث تمثل الصورة الواحدة عدة نتائج، إضافة إلى فئة «لا توجد نتائج». وما زال النطاق توجهاً بحثياً.' },
    { keys: ['grad', 'cam', 'explain', 'explainab', 'تفسير', 'شرح', 'heatmap', 'خريطة'],
      en: 'Grad-CAM produces heatmaps that show which image regions influenced a model\'s output. The aim is to make model behaviour easier for people to review, not to replace clinical judgement.',
      ar: 'تُنتج Grad-CAM خرائط حرارية تُظهر أي مناطق في الصورة أثّرت في مخرجات النموذج. الهدف جعل سلوك النموذج أسهل للمراجعة البشرية، وليس استبدال الحكم السريري.' },
    { keys: ['mozaic', 'موزاي', 'team', 'فريق', 'who', 'من'],
      en: 'MozaRad is part of MozaicAI, an initiative that brings AI ideas into practical technology projects.',
      ar: 'مُوزَراد جزء من MozaicAI، وهي مبادرة تحوّل أفكار الذكاء الاصطناعي إلى مشاريع تقنية عملية.' },
    { keys: ['contact', 'email', 'reach', 'تواصل', 'تواصلي', 'اتصال', 'بريد'],
      en: 'The site does not list a public contact address yet. Please check back or follow the MozaicAI team for updates.',
      ar: 'لا يعرض الموقع حالياً عنوان تواصل عاماً. يُرجى المتابعة لاحقاً أو متابعة فريق MozaicAI للتحديثات.' },
    { keys: ['hi', 'hello', 'hey', 'مرحبا', 'مرحبًا', 'اهلا', 'أهلا', 'السلام', 'هلا'],
      en: 'Hello! Ask me about the MozaRad project, its approach, or its technology.',
      ar: 'أهلاً! اسألني عن مشروع مُوزَراد أو منهجه أو تقنيته.' }
  ];
  const FALLBACK = {
    en: "I'm not sure about that one. Try asking about the project, the 15-category approach, Grad-CAM explainability, or MozaicAI.",
    ar: 'لست متأكداً من ذلك. جرّب السؤال عن المشروع، أو نهج التصنيف من 15 فئة، أو تفسير Grad-CAM، أو MozaicAI.'
  };
  const CHIPS = {
    en: ['What is MozaRad?', 'Explain Grad-CAM', '15 categories?', 'Can you diagnose me?'],
    ar: ['ما هو مُوزَراد؟', 'اشرح Grad-CAM', 'التصنيف من 15 فئة؟', 'هل تشخّصني؟']
  };
  const fab = $('#chatFab'), panel = $('#chatPanel'), log = $('#chatLog'),
        form = $('#chatForm'), input = $('#chatInput'), nudge = $('#chatNudge');
  const lang = () => (isAr() ? 'ar' : 'en');

  function renderChips() {
    const chips = document.getElementById('chatChips');
    if (!chips) return;
    chips.innerHTML = '';
    CHIPS[lang()].forEach((txt) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = txt;
      b.addEventListener('click', () => ask(txt));
      chips.appendChild(b);
    });
  }
  function addMsg(text, who) {
    const d = document.createElement('div');
    d.className = 'chat-msg ' + who;
    d.textContent = text;
    log.appendChild(d);
    log.scrollTop = log.scrollHeight;
  }
  function answer(q) {
    const n = q.toLowerCase();
    const hit = KB.find((k) => k.keys.some((kw) => n.includes(kw.toLowerCase())));
    return hit ? hit[lang()] : FALLBACK[lang()];
  }
  function ask(text) {
    text = text.trim();
    if (!text) return;
    addMsg(text, 'me');
    const typing = document.createElement('div');
    typing.className = 'typing';
    typing.innerHTML = '<i></i><i></i><i></i>';
    log.appendChild(typing);
    log.scrollTop = log.scrollHeight;
    const reply = answer(text);
    setTimeout(() => { typing.remove(); addMsg(reply, 'bot'); }, 500 + Math.min(reply.length * 6, 900));
  }
  let greeted = false;
  function openChat() {
    panel.classList.add('open');
    panel.setAttribute('aria-hidden', 'false');
    fab.setAttribute('aria-expanded', 'true');
    nudge.classList.remove('show');
    if (!greeted) {
      greeted = true;
      setTimeout(() => addMsg(
        lang() === 'ar'
          ? 'مرحباً 👋 أنا مساعد مُوزَراد. أجيب عن المشروع وتقنياته. تذكّر أنني لا أقدّم تشخيصات.'
          : "Hi 👋 I'm the MozaRad assistant. I can answer questions about the project and its technology. Remember, I don't provide diagnoses.",
        'bot'), 350);
    }
    setTimeout(() => input.focus(), 400);
  }
  function closeChat() {
    panel.classList.remove('open');
    panel.setAttribute('aria-hidden', 'true');
    fab.setAttribute('aria-expanded', 'false');
  }
  fab.addEventListener('click', () => (panel.classList.contains('open') ? closeChat() : openChat()));
  $('#chatClose').addEventListener('click', closeChat);
  $('#askBtn').addEventListener('click', openChat);
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const v = input.value;
    input.value = '';
    ask(v);
  });
  renderChips();

  // Gentle nudge after a while, to invite the visitor to keep exploring
  setTimeout(() => {
    if (!panel.classList.contains('open')) {
      nudge.classList.add('show');
      setTimeout(() => nudge.classList.remove('show'), 7000);
    }
  }, 22000);
})();
