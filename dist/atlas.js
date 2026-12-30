const atlas = document.querySelector('#flat-atlas');
const svg = document.querySelector('#atlas-lines-svg');
const pins = [...document.querySelectorAll('[data-atlas-pin]')];
const cards = [...document.querySelectorAll('[data-atlas-card]')];

const COLORS = {
  0: '#e6d97e',
  1: '#9fc456',
  2: '#d9ab5f',
  3: '#c2484d',
  4: '#c47b4e',
  5: '#f5f4e9'
};

// Map pin id -> direction card sits relative to the map ('top' or 'bot')
const SIDE = { 0: 'top', 5: 'top', 4: 'top', 1: 'bot', 3: 'bot', 2: 'bot' };

let activeId = 3; // Default focus: Hibiscus (West Africa -> London)

function centerOf(el, parentRect) {
  const r = el.getBoundingClientRect();
  return {
    x: r.left - parentRect.left + r.width / 2,
    y: r.top - parentRect.top + r.height / 2,
    left: r.left - parentRect.left,
    right: r.right - parentRect.left,
    top: r.top - parentRect.top,
    bottom: r.bottom - parentRect.top
  };
}

function pinDotPos(el, parentRect) {
  const dot = el.querySelector('i') || el;
  const r = dot.getBoundingClientRect();
  return {
    x: r.left - parentRect.left + r.width / 2,
    y: r.top - parentRect.top + r.height / 2
  };
}

function drawLines() {
  if (!atlas || !svg) return;
  if (innerWidth <= 760) {
    svg.innerHTML = '';
    return;
  }

  const pr = atlas.getBoundingClientRect();
  svg.setAttribute('viewBox', `0 0 ${pr.width} ${pr.height}`);
  svg.setAttribute('width', pr.width);
  svg.setAttribute('height', pr.height);

  const hubPin = pins.find(p => Number(p.dataset.atlasPin) === 5);
  const hp = hubPin ? pinDotPos(hubPin, pr) : null;

  let markup = '';

  // 1. Subtle curved trade-route arcs on the map converging on London
  if (hp) {
    pins.forEach(pin => {
      const id = Number(pin.dataset.atlasPin);
      if (id === 5) return;
      const sp = pinDotPos(pin, pr);
      const isLit = id === activeId || activeId === 5;
      const mx = (sp.x + hp.x) / 2;
      const my = Math.min(sp.y, hp.y) - Math.max(24, Math.abs(sp.x - hp.x) * 0.14);
      markup += `<path d="M ${sp.x.toFixed(1)} ${sp.y.toFixed(1)} Q ${mx.toFixed(1)} ${my.toFixed(1)} ${hp.x.toFixed(1)} ${hp.y.toFixed(1)}" fill="none" stroke="${COLORS[id]}" stroke-width="${isLit ? 2.2 : 1.1}" stroke-dasharray="${isLit ? 'none' : '4 5'}" stroke-opacity="${isLit ? 0.92 : 0.34}" />`;
    });
  }

  // 2. Crisp leader lines stemming from each exact map pin -> its info box
  cards.forEach(card => {
    const id = Number(card.dataset.atlasCard);
    const pin = pins.find(p => Number(p.dataset.atlasPin) === id);
    if (!pin) return;

    const p = pinDotPos(pin, pr);
    const c = centerOf(card, pr);
    const isTop = SIDE[id] === 'top';
    const anchorX = Math.max(c.left + 32, Math.min(c.right - 32, c.x));
    const anchorY = isTop ? c.bottom : c.top;
    const midY = p.y + (anchorY - p.y) * 0.56;
    const isLit = id === activeId;
    const col = COLORS[id] || '#e6d97e';

    // Smooth elbow curve from map pin straight up/down into info card
    const d = `M ${p.x.toFixed(1)} ${p.y.toFixed(1)} C ${p.x.toFixed(1)} ${midY.toFixed(1)}, ${anchorX.toFixed(1)} ${midY.toFixed(1)}, ${anchorX.toFixed(1)} ${anchorY.toFixed(1)}`;
    markup += `<path d="${d}" fill="none" stroke="${col}" stroke-width="${isLit ? 2.2 : 1.15}" stroke-opacity="${isLit ? 0.95 : 0.42}" />`;
    markup += `<circle cx="${anchorX.toFixed(1)}" cy="${anchorY.toFixed(1)}" r="${isLit ? 4.2 : 3}" fill="${col}" fill-opacity="${isLit ? 1 : 0.65}" />`;
  });

  svg.innerHTML = markup;
}

function setActive(id) {
  activeId = id;
  pins.forEach(p => p.classList.toggle('is-active', Number(p.dataset.atlasPin) === id));
  cards.forEach(c => c.classList.toggle('is-active', Number(c.dataset.atlasCard) === id));
  drawLines();
}

pins.forEach(p => {
  const id = Number(p.dataset.atlasPin);
  p.addEventListener('click', () => setActive(id));
  p.addEventListener('mouseenter', () => setActive(id));
});

cards.forEach(c => {
  const id = Number(c.dataset.atlasCard);
  c.addEventListener('click', () => setActive(id));
  c.addEventListener('mouseenter', () => setActive(id));
  c.addEventListener('focus', () => setActive(id));
});

if (atlas) {
  if ('ResizeObserver' in window) {
    new ResizeObserver(() => requestAnimationFrame(drawLines)).observe(atlas);
  }
  addEventListener('resize', () => requestAnimationFrame(drawLines));
  addEventListener('load', () => { setActive(activeId); });
  setActive(activeId);
}
