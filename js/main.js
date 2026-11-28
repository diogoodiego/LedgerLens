const menuBtn = document.getElementById('menuBtn');
const mobileMenu = document.getElementById('mobileMenu');
if (menuBtn && mobileMenu) {
  const setMobileMenu = (open) => {
    mobileMenu.classList.toggle('hidden', !open);
    mobileMenu.classList.toggle('flex', open);
    menuBtn.setAttribute('aria-expanded', String(open));
  };
  menuBtn.addEventListener('click', () => setMobileMenu(mobileMenu.classList.contains('hidden')));
  // escolher um link fecha o menu; Esc fecha e devolve o foco ao botao
  mobileMenu.addEventListener('click', (e) => { if (e.target.closest('a')) setMobileMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && !mobileMenu.classList.contains('hidden')) { setMobileMenu(false); menuBtn.focus(); }
  });
}

// Seletor de tema: light (padrao) e dark (classe no <html>).
const themeBtn = document.getElementById('themeBtn');
const themeMenu = document.getElementById('themeMenu');
if (themeBtn && themeMenu) {
  const setMenu = (open) => {
    themeMenu.hidden = !open;
    themeBtn.setAttribute('aria-expanded', String(open));
  };
  themeBtn.addEventListener('click', () => setMenu(themeMenu.hidden));
  themeMenu.addEventListener('click', (e) => {
    const item = e.target.closest('[data-theme]');
    if (!item) return;
    document.documentElement.classList.remove('dark');
    if (item.dataset.theme !== 'light') document.documentElement.classList.add(item.dataset.theme);
    themeMenu.querySelectorAll('[data-theme]').forEach((b) => b.setAttribute('aria-checked', String(b === item)));
    setMenu(false);
  });
  document.addEventListener('click', (e) => { if (!themeBtn.parentElement.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') { setMenu(false); themeBtn.focus(); } });
}


// As 4 categorias menores so ficam recolhidas no mobile; no desktop a tabela mostra tudo.
const small = document.getElementById('smallChanges');
if (small) {
  const wide = matchMedia('(min-width: 768px)');
  const sync = () => { if (wide.matches) small.open = true; };
  sync();
  wide.addEventListener('change', sync);
}

const advisorDialog = document.getElementById('advisorDialog');
if (advisorDialog) {
  const dialog = advisorDialog;
  const field = document.getElementById('advisorQuestion');
  const hint = document.getElementById('advisorHint');
  const ghost = document.getElementById('advisorGhost');
  // o placeholder e a unica fonte do texto sugerido; o fantasma so o espelha
  document.getElementById('advisorGhostText').textContent = field.placeholder;
  const useSuggestion = () => {
    field.value = field.placeholder;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    showError(false);
    hint.hidden = true;
    ghost.hidden = true;
  };
  const form = document.getElementById('advisorForm');
  const done = document.getElementById('advisorDone');
  const error = document.getElementById('advisorError');
  const showError = (on) => {
    error.hidden = !on;
    field.toggleAttribute('aria-invalid', on);
  };
  // ao reabrir volta para o formulario, mantendo o texto ja escrito
  const showForm = () => {
    form.hidden = false;
    done.hidden = true;
    dialog.setAttribute('aria-labelledby', 'advisorTitle');
  };
  // depois do primeiro envio, reabrir mostra a confirmacao; uma nova pergunta e escolha explicita
  let sent = false;
  const showDone = () => {
    form.hidden = true;
    done.hidden = false;
    dialog.setAttribute('aria-labelledby', 'advisorDoneTitle');
    document.getElementById('advisorDoneTitle').focus();
  };
  document.querySelectorAll('[data-advisor-open]').forEach((b) => b.addEventListener('click', () => {
    if (sent) {
      dialog.showModal();
      showDone();
    } else {
      showForm();
      dialog.showModal();
    }
  }));
  // se a nova pergunta for cancelada, "View your question" continua mostrando a ja enviada
  document.getElementById('advisorAnother').addEventListener('click', () => {
    field.value = '';
    hint.hidden = false;
    ghost.hidden = false;
    showForm();
    field.focus();
  });
  form.addEventListener('submit', (e) => {
    if (e.submitter?.value !== 'send') return;
    e.preventDefault();
    if (!field.value.trim()) {
      showError(true);
      field.focus();
      return;
    }
    showError(false);
    document.getElementById('advisorSentText').textContent = field.value.trim();
    sent = true;
    document.getElementById('drawerSent').hidden = false;
    document.querySelector('[data-advisor-open]:not([data-advisor-view])').hidden = true;
    document.querySelector('[data-advisor-view]').hidden = false;
    showDone();
  });
  // volta para a visao geral: fecha o pedido e o drawer, marca o insight e devolve o foco a ele
  document.getElementById('advisorBack').addEventListener('click', () => {
    dialog.close();
    document.getElementById('insightsDrawer')?.close();
    const note = document.getElementById('sentNote');
    note.hidden = false;
    note.closest('button').focus();
  });
  document.getElementById('advisorUseSuggestion').addEventListener('click', useSuggestion);
  // a sugestao sobrescreveria o que ja foi escrito, entao some assim que ha texto
  field.addEventListener('input', () => {
    if (field.value.trim()) showError(false);
    hint.hidden = Boolean(field.value);
    ghost.hidden = Boolean(field.value);
  });
}

// Barras com textura de pixels. Cada celula guarda o proprio brilho e, a cada tique,
// apenas 10 celulas sorteadas sao repintadas - a troca aparece aos poucos, nao de uma vez.
const pixelBars = document.querySelectorAll('.pixel-bar');
if (pixelBars.length) {
  const PITCH = 8;
  const SQUARE = 3;
  const CHANGES_PER_TICK = 10;
  const brightness = () => {
    const r = Math.random();
    return r > 0.97 ? 1 : r > 0.85 ? 0.8 : r > 0.55 ? 0.45 : 0.12;
  };
  // densidade cai em direcao ao meio de cada trecho: 0 no centro, 1 nas pontas
  const cellBrightness = (bar, i) => (Math.random() < bar.density[i % bar.cols] ? (bar.el.hasAttribute("data-solid") ? 1 : brightness()) : 0);

  const bars = [...pixelBars].map((el) => {
    const canvas = document.createElement('canvas');
    el.appendChild(canvas);
    return { el, canvas, ctx: canvas.getContext('2d'), cells: [], cols: 0, density: [], color: '#fff' };
  });

  const paintCell = (bar, i) => {
    const x = (i % bar.cols) * PITCH;
    const y = Math.floor(i / bar.cols) * PITCH;
    bar.ctx.clearRect(x, y, PITCH, PITCH);
    bar.ctx.globalAlpha = bar.cells[i];
    bar.ctx.fillStyle = bar.color;
    bar.ctx.fillRect(x, y, SQUARE, SQUARE);
  };

  const paintAll = (bar) => {
    bar.ctx.clearRect(0, 0, bar.canvas.width, bar.canvas.height);
    for (let i = 0; i < bar.cells.length; i++) paintCell(bar, i);
  };

  const layout = (bar) => {
    const box = bar.el.getBoundingClientRect();
    if (!box.width || !box.height) return;
    const dpr = window.devicePixelRatio || 1;
    bar.canvas.width = Math.round(box.width * dpr);
    bar.canvas.height = Math.round(box.height * dpr);
    bar.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    bar.cols = Math.ceil(box.width / PITCH);
    const rows = Math.ceil(box.height / PITCH);
    bar.color = getComputedStyle(bar.el).color;
    const half = box.width / 2;
    bar.density = Array.from({ length: bar.cols }, (_, c) =>
      Math.min(1, Math.abs(c * PITCH + SQUARE / 2 - half) / half));
    bar.cells = Array.from({ length: bar.cols * rows }, (_, i) => cellBrightness(bar, i));
    paintAll(bar);
  };

  // a primeira chamada do observer ja faz o desenho inicial
  for (const bar of bars) new ResizeObserver(() => layout(bar)).observe(bar.el);

  // ao trocar de tema a cor muda, mas o desenho dos brilhos continua o mesmo
  new MutationObserver(() => {
    for (const bar of bars) {
      bar.color = getComputedStyle(bar.el).color;
      paintAll(bar);
    }
  }).observe(document.documentElement, { attributeFilter: ['class'] });

  if (matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    setInterval(() => {
      for (const bar of bars) {
        for (let n = 0; n < CHANGES_PER_TICK; n++) {
          const i = Math.floor(Math.random() * bar.cells.length);
          bar.cells[i] = cellBrightness(bar, i);
          paintCell(bar, i);
        }
      }
    }, 300);
  }
}

// Drawer de evidencias: <dialog> nativo (foco preso, Esc fecha); clicar no fundo tambem fecha.
// Cada card leva ao seu trecho (data-focus = id do alvo). A URL guarda #evidence[/alvo],
// entao o Voltar do navegador fecha o drawer e o link abre direto no trecho.
const drawer = document.getElementById('insightsDrawer');
if (drawer) {
  const smooth = matchMedia('(prefers-reduced-motion: no-preference)').matches;
  const fromHash = () => location.hash.match(/^#evidence(?:\/([\w-]+))?$/);
  // true quando a entrada #evidence foi criada aqui; so entao fechar pode voltar no historico
  let pushed = false;
  // aberto por link (ou Avancar) nao ha card que o abriu: ao fechar, o foco vai para o card do trecho
  let returnTo = null;
  const cardFor = (focus) => document.querySelector(`[data-drawer-open][data-focus="${focus}"]`) ?? document.querySelector('[data-drawer-open]');

  // o drawer fechado e display:none; ao reabrir, a animacao recomecaria em todo alvo que ainda tivesse a classe
  drawer.addEventListener('animationend', (e) => e.target.classList.remove('is-target'));

  const openDrawer = (focus) => {
    drawer.querySelectorAll('.is-target').forEach((el) => el.classList.remove('is-target'));
    // sem animacao de dados aqui: o drawer e para ler e conferir os numeros, nao pode atrasa-los
    if (!drawer.open) drawer.showModal();
    const target = focus && document.getElementById(focus);
    if (!target) return;
    for (let d = target.closest('details'); d; d = d.parentElement.closest('details')) d.open = true;
    (target.matches('details') ? target.querySelector('summary') : target).focus({ preventScroll: true });
    target.scrollIntoView({ block: 'center', behavior: smooth ? 'smooth' : 'auto' });
    void target.offsetWidth; // reinicia a animacao se o mesmo alvo for aberto de novo
    target.classList.add('is-target');
  };

  document.querySelectorAll('[data-drawer-open]').forEach((b) => b.addEventListener('click', () => {
    history.pushState(null, '', `#evidence${b.dataset.focus ? `/${b.dataset.focus}` : ''}`);
    pushed = true;
    returnTo = null; // o proprio dialog devolve o foco a este card
    openDrawer(b.dataset.focus);
  }));
  document.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => drawer.close()));
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

  // fechado por botao, Esc ou fundo: tira o #evidence da URL
  drawer.addEventListener('close', () => {
    if (returnTo) { returnTo.focus(); returnTo = null; }
    if (!fromHash()) return; // ja foi o Voltar do navegador
    if (pushed) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
    pushed = false;
  });

  addEventListener('popstate', () => {
    const m = fromHash();
    if (m) {
      pushed = true;
      if (!drawer.open) returnTo = cardFor(m[1]);
      openDrawer(m[1]);
    } else {
      pushed = false;
      advisorDialog?.close();
      if (drawer.open) drawer.close();
    }
  });

  const initial = fromHash();
  if (initial) {
    returnTo = cardFor(initial[1]);
    openDrawer(initial[1]);
  }
}

// Popover que acompanha o mouse (position: fixed, entao x/y sao do viewport); com teclado, ancora no pe da linha.
document.querySelectorAll('[data-follow]').forEach((row) => {
  const tip = row.querySelector('[role=tooltip]');
  const place = (x, y) => {
    tip.style.left = `${Math.min(x, innerWidth - tip.offsetWidth - 8)}px`;
    tip.style.top = `${Math.min(y, innerHeight - tip.offsetHeight - 8)}px`;
  };
  row.addEventListener('mousemove', (e) => place(e.clientX + 16, e.clientY + 16));
  row.addEventListener('focus', () => { const r = row.getBoundingClientRect(); place(r.left, r.bottom + 4); });
  // no toque nao ha hover: tocar na linha a foca e abre o popover; tocar fora o fecha
  row.addEventListener('click', (e) => { if (e.pointerType !== 'mouse' && document.activeElement !== row) row.focus(); });
});

// Graficos e numeros: quando um bloco aparece, as barras crescem de 0 ate a largura do HTML
// e os valores em $ ou % (dentro de .tabular-nums) contam a partir de 0. Nunca no drawer de evidencias.
function playData(root) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const ease = (x) => 1 - Math.pow(1 - x, 3);
  root.querySelectorAll('[style*="width"]').forEach((bar) => {
    const w = bar.style.width;
    bar.style.transition = 'none';
    bar.style.width = '0';
    bar.getBoundingClientRect(); // fixa o 0 antes de transicionar
    bar.style.transition = 'width 1.1s cubic-bezier(0.2, 0.7, 0.2, 1) 0.15s';
    bar.style.width = w;
  });
  if (root.closest('[data-no-count]')) return; // portal: valores ja prontos, so as barras animam
  const nodes = [];
  root.querySelectorAll('.tabular-nums').forEach((el) => {
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    while (walk.nextNode()) if (/[$%]/.test(walk.currentNode.data) && !nodes.includes(walk.currentNode)) nodes.push(walk.currentNode);
  });
  nodes.forEach((node) => {
    const text = node.data;
    // so numeros com $ ou % (deixa anos como "2026" quietos)
    const fmt = (p) => text.replace(/([+-]?\$?)(\d[\d,]*(?:\.\d+)?)(%?)/g, (m, pre, num, pct) => {
      if (!pre.includes('$') && !pct) return m;
      const dec = (num.split('.')[1] || '').length;
      const v = parseFloat(num.replace(/,/g, '')) * p;
      return pre + v.toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }) + pct;
    });
    const t0 = performance.now() + 150;
    const tick = (now) => {
      const p = Math.min(1, Math.max(0, (now - t0) / 1100));
      node.data = p < 1 ? fmt(ease(p)) : text;
      if (p < 1) requestAnimationFrame(tick);
    };
    node.data = fmt(0);
    requestAnimationFrame(tick);
  });
}

// Surgimento ao rolar no resto da landing; irmaos entram em cascata. Sem JS nada recebe [data-reveal] e tudo fica visivel.
{
  const blocks = document.querySelectorAll('#value > .grid > div:first-child, #value > .grid > .grid > div, #who > h2, #who .grid > div, #how > h2, #how > video, #how > details, #how li, #how > .grid > div, #features > h2, #features .grid > div, #features + section > div, footer > div, main > div:first-child, main > .grid > div, main aside > p, main aside li');
  const io = new IntersectionObserver((entries) => entries.forEach((e) => {
    if (!e.isIntersecting) return;
    io.unobserve(e.target);
    e.target.classList.add('is-shown');
    playData(e.target);
  }), { threshold: 0.1 }); // sem margem inferior: o rodape no fim da pagina nunca passaria dela
  blocks.forEach((el) => {
    const i = [...el.parentElement.children].filter((c) => c.hasAttribute('data-reveal')).length;
    el.setAttribute('data-reveal', '');
    el.style.setProperty('--d', `${i * 90}ms`);
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) el.classList.add('is-shown');
    else io.observe(el);
  });
}

// Sem o mouse no texto o furo da mascara cobre a tela toda (nada desfocado); sobre o texto ele encolhe e segue o ponteiro.
const hero = document.getElementById('hero');
const heroContent = document.getElementById('heroContent');
if (hero && heroContent) {
  // durante o tour automatico o hover fica parado; o tour nao e interrompido
  const touring = () => hero.classList.contains('is-touring');
  hero.addEventListener('pointermove', (e) => {
    if (touring()) return;
    const r = hero.getBoundingClientRect();
    hero.style.setProperty('--mx', `${e.clientX - r.left}px`);
    hero.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
  hero.querySelectorAll('[data-hero-focus]').forEach((el) => {
    el.addEventListener('pointerenter', () => { if (!touring()) hero.classList.add('is-focused'); });
    el.addEventListener('pointerleave', () => { if (!touring()) hero.classList.remove('is-focused'); });
  });

  // Depois do loader: a navbar entra e o foco passa sozinho pelo texto e pelos cards (de cima para baixo),
  // revelando cada um quando chega nele (theme.css oculta [data-hero-enter] ate ganhar .is-shown).
  const enter = hero.querySelectorAll('[data-hero-enter]');
  const tour = () => {
    hero.querySelector('header[data-hero-enter]')?.classList.add('is-shown');
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) { enter.forEach((el) => el.classList.add('is-shown')); return; }
    const cards = [...hero.querySelectorAll('[data-hero-focus]')]
      .filter((el) => el !== heroContent && el.getClientRects().length)
      .sort((a, b) => a.getBoundingClientRect().top - b.getBoundingClientRect().top);
    // passos curtos, do mesmo tamanho da transicao de --mx/--my (theme.css): o foco desliza sem parar
    const steps = [[heroContent, 760], ...cards.map((el) => [el, 541])];
    const focusOn = (el) => {
      const h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
      hero.style.setProperty('--mx', `${r.left + r.width / 2 - h.left}px`);
      hero.style.setProperty('--my', `${r.top + r.height / 2 - h.top}px`);
      hero.classList.add('is-focused');
      el.classList.add('is-shown');
      playData(el);
    };
    hero.classList.add('is-touring');
    let at = 254; // a navbar entra primeiro
    for (const [el, ms] of steps) { setTimeout(() => focusOn(el), at); at += ms; }
    setTimeout(() => {
      hero.classList.remove('is-touring');
      enter.forEach((el) => el.classList.add('is-shown')); // cards que estavam ocultos no mobile aparecem se a tela crescer
      // no fim o hover assume: o foco fica so se o ponteiro ja estiver sobre um alvo
      if (!hero.querySelector('[data-hero-focus]:hover')) hero.classList.remove('is-focused');
    }, at);
  };
  addEventListener(document.getElementById('lensLoader') ? 'lens-loader:done' : 'load', tour, { once: true });
}

// Video: comeca ao passar o mouse (so na primeira vez, para nao brigar com quem pausou).
// O navegador bloqueia som sem clique previo; nesse caso toca mudo e o controle liga o som.
const walkVideo = document.querySelector('video');
if (walkVideo) {
  walkVideo.addEventListener('mouseenter', () => {
    if (!walkVideo.paused || walkVideo.currentTime > 0) return;
    walkVideo.play().catch(() => { walkVideo.muted = true; walkVideo.play().catch(() => {}); });
  }, { once: true });
}
