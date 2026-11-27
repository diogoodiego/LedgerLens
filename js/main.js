const menuBtn = document.getElementById('menuBtn');
menuBtn?.addEventListener('click', () => {
  const m = document.getElementById('mobileMenu');
  m.classList.toggle('hidden');
  m.classList.toggle('flex');
  menuBtn.setAttribute('aria-expanded', String(!m.classList.contains('hidden')));
});

// Seletor de tema: light (padrao), dark e ledgerlens (classe no <html>; light + gradiente de fundo, ver theme.css).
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
    document.documentElement.classList.remove('dark', 'ledgerlens');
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
  // Tab so escreve a sugestao com o campo vazio; com texto, volta a navegar normalmente
  field.addEventListener('keydown', (e) => {
    if (e.key === 'Tab' && !e.shiftKey && !field.value) {
      e.preventDefault();
      useSuggestion();
    }
  });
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
  const cellBrightness = (bar, i) => (Math.random() < bar.density[i % bar.cols] ? brightness() : 0);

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

  // o drawer fechado e display:none; ao reabrir, a animacao recomecaria em todo alvo que ainda tivesse a classe
  drawer.addEventListener('animationend', (e) => e.target.classList.remove('is-target'));

  const openDrawer = (focus) => {
    drawer.querySelectorAll('.is-target').forEach((el) => el.classList.remove('is-target'));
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
    openDrawer(b.dataset.focus);
  }));
  document.querySelectorAll('[data-drawer-close]').forEach((b) => b.addEventListener('click', () => drawer.close()));
  drawer.addEventListener('click', (e) => { if (e.target === drawer) drawer.close(); });

  // fechado por botao, Esc ou fundo: tira o #evidence da URL
  drawer.addEventListener('close', () => {
    if (!fromHash()) return; // ja foi o Voltar do navegador
    if (pushed) history.back();
    else history.replaceState(null, '', location.pathname + location.search);
    pushed = false;
  });

  addEventListener('popstate', () => {
    const m = fromHash();
    if (m) {
      pushed = true;
      openDrawer(m[1]);
    } else {
      pushed = false;
      advisorDialog?.close();
      if (drawer.open) drawer.close();
    }
  });

  const initial = fromHash();
  if (initial) openDrawer(initial[1]);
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
});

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
    const steps = [[heroContent, 1100], ...cards.map((el) => [el, 650])];
    const focusOn = (el) => {
      const h = hero.getBoundingClientRect(), r = el.getBoundingClientRect();
      hero.style.setProperty('--mx', `${r.left + r.width / 2 - h.left}px`);
      hero.style.setProperty('--my', `${r.top + r.height / 2 - h.top}px`);
      hero.classList.add('is-focused');
      el.classList.add('is-shown');
    };
    hero.classList.add('is-touring');
    let at = 350; // a navbar entra primeiro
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

// Cursor circular so na pagina com <body data-custom-cursor> (index), so com mouse; vive no top layer para ficar acima de dialogs.
if (document.body.hasAttribute('data-custom-cursor') && matchMedia('(hover: hover) and (pointer: fine)').matches && HTMLElement.prototype.showPopover) {
  const cur = document.createElement('div');
  cur.className = 'site-cursor';
  cur.setAttribute('popover', 'manual');
  cur.setAttribute('aria-hidden', 'true');
  document.body.append(cur);
  cur.showPopover();
  document.addEventListener('pointermove', (e) => {
    cur.style.transform = `translate(${e.clientX - 14}px, ${e.clientY - 14}px)`;
    cur.classList.add('is-on');
    cur.classList.toggle('on-light', !e.target.closest('#hero'));
  });
  document.documentElement.addEventListener('pointerleave', () => cur.classList.remove('is-on'));
  // um dialog aberto depois do cursor ficaria por cima dele: reabrir o popover o devolve ao topo
  new MutationObserver(() => { cur.hidePopover(); cur.showPopover(); })
    .observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] });
}
