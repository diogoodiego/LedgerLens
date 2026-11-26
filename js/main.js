const menuBtn = document.getElementById('menuBtn');
menuBtn?.addEventListener('click', () => {
  const m = document.getElementById('mobileMenu');
  m.classList.toggle('hidden');
  m.classList.toggle('flex');
  menuBtn.setAttribute('aria-expanded', String(!m.classList.contains('hidden')));
});

document.getElementById('themeBtn')?.addEventListener('click', () => {
  document.documentElement.classList.toggle('dark');
});

window.addEventListener('load', () => {
  document.getElementById('heroContent')?.classList.remove('opacity-0', 'translate-y-4');
});

// As 4 categorias menores so ficam recolhidas no mobile; no desktop a tabela mostra tudo.
const small = document.getElementById('smallChanges');
if (small) {
  const wide = matchMedia('(min-width: 768px)');
  const sync = () => { if (wide.matches) small.open = true; };
  sync();
  wide.addEventListener('change', sync);
}

const advisorOpen = document.getElementById('advisorOpen');
if (advisorOpen) {
  const dialog = document.getElementById('advisorDialog');
  const field = document.getElementById('advisorQuestion');
  const hint = document.getElementById('advisorHint');
  const ghost = document.getElementById('advisorGhost');
  // o placeholder e a unica fonte do texto sugerido; o fantasma so o espelha
  document.getElementById('advisorGhostText').textContent = field.placeholder;
  const useSuggestion = () => {
    field.value = field.placeholder;
    field.focus();
    field.setSelectionRange(field.value.length, field.value.length);
    hint.hidden = true;
    ghost.hidden = true;
  };
  advisorOpen.addEventListener('click', () => dialog.showModal());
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
    hint.hidden = Boolean(field.value);
    ghost.hidden = Boolean(field.value);
  });
}

// Barras com textura de pixels. Cada celula guarda o proprio brilho e, a cada tique,
// apenas 10 celulas sorteadas sao repintadas - a troca aparece aos poucos, nao de uma vez.
const pixelBars = document.querySelectorAll('.pixel-bar');
if (pixelBars.length) {
  const PITCH = 5;
  const SQUARE = 3;
  const CHANGES_PER_TICK = 10;
  const brightness = () => {
    const r = Math.random();
    return r > 0.97 ? 1 : r > 0.85 ? 0.8 : r > 0.55 ? 0.45 : 0.12;
  };

  const bars = [...pixelBars].map((el) => {
    const canvas = document.createElement('canvas');
    el.appendChild(canvas);
    return { el, canvas, ctx: canvas.getContext('2d'), cells: [], cols: 0, color: '#fff' };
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
    bar.cells = Array.from({ length: bar.cols * rows }, brightness);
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
          bar.cells[i] = brightness();
          paintCell(bar, i);
        }
      }
    }, 120);
  }
}
