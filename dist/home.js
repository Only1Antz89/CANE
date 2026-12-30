const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

// 1. Staggered Scroll Reveals
if (!reducedMotion && 'IntersectionObserver' in window) {
  const revealObs = new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (entry.isIntersecting) {
        entry.target.classList.add('is-visible');
        revealObs.unobserve(entry.target);
      }
    }
  }, { threshold: 0.01, rootMargin: '0px 0px 80px 0px' });
  $$('[data-reveal]').forEach(el => {
    el.classList.add('will-reveal');
    revealObs.observe(el);
  });
}

// 2. Gentle Scroll Parallax on [data-parallax] images
const parallaxEls = $$('[data-parallax]');
if (!reducedMotion && parallaxEls.length) {
  let pPending = false;
  const runParallax = () => {
    pPending = false;
    const vh = innerHeight || 800;
    for (const el of parallaxEls) {
      const rect = el.getBoundingClientRect();
      const range = Number(el.dataset.parallax) || 20;
      const progress = Math.max(-1, Math.min(1, (rect.top + rect.height / 2 - vh / 2) / vh));
      el.style.transform = `translate3d(0, ${(progress * range).toFixed(1)}px, 0) scale(1.06)`;
    }
  };
  addEventListener('scroll', () => {
    if (!pPending) {
      pPending = true;
      requestAnimationFrame(runParallax);
    }
  }, { passive: true });
  runParallax();
}

// 3. Home Hero Interactive 3-Bottle Showcase + Pointer Parallax
const heroStage = $('#hero-stage');
const heroSlots = $$('[data-hero-bottle]');
const heroPillDot = $('#hero-pill-dot');
const heroPillName = $('#hero-pill-name');
const heroPillNote = $('#hero-pill-note');

const skuData = [
  {
    tag: 'PURE EXPRESSION · SKU 01',
    name: '01 / Pure cane',
    title: 'Pure cane',
    note: 'Just the plant. Beautifully simple.',
    desc: 'Fresh whole sugarcane pressed cold with nothing else added — cool, subtly grassy and naturally rounded sweetness straight from the stalk.',
    dot: '#b8b460',
    sweet: 0.86,
    citrus: 0.14,
    spice: 0.08,
    chips: [{ img: 'assets/flow-01-cane.jpg', label: 'Sugarcane' }]
  },
  {
    tag: 'SIGNATURE BLEND · SKU 02',
    name: '02 / Lime & ginger',
    title: 'Lime & ginger',
    note: 'A little citrus. A little kick.',
    desc: 'Bright, freshly halved lime lifts the natural rounded sweetness of raw sugarcane, finished with a crisp, peppery kick of fresh ginger root.',
    dot: '#84a342',
    sweet: 0.72,
    citrus: 0.88,
    spice: 0.62,
    chips: [
      { img: 'assets/flow-01-cane.jpg', label: 'Sugarcane' },
      { img: 'assets/prop-lime.jpg', label: 'Fresh lime' },
      { img: 'assets/prop-ginger.jpg', label: 'Raw ginger' }
    ]
  },
  {
    tag: 'HERITAGE BLEND · SKU 03',
    name: '03 / Sobrello',
    title: 'Sobrello',
    note: 'Hibiscus. Cinnamon. Fresh ginger.',
    desc: 'A love letter to sorrel and sobolo traditions — jewel-ruby hibiscus flower steeped with warming ginger root, aromatic cinnamon bark and fresh cane juice.',
    dot: '#792d2f',
    sweet: 0.68,
    citrus: 0.42,
    spice: 0.86,
    chips: [
      { img: 'assets/flow-01-cane.jpg', label: 'Sugarcane' },
      { img: 'assets/prop-hibiscus.jpg', label: 'Hibiscus' },
      { img: 'assets/prop-ginger.jpg', label: 'Raw ginger' },
      { img: 'assets/prop-cinnamon.jpg', label: 'Cinnamon' }
    ]
  }
];

function focusHeroBottle(idx) {
  const d = skuData[idx];
  if (!d) return;
  heroSlots.forEach((slot, i) => {
    const active = i === idx;
    slot.classList.toggle('is-active', active);
    slot.setAttribute('aria-pressed', active);
  });
  if (heroPillDot) heroPillDot.style.background = d.dot;
  if (heroPillName) heroPillName.textContent = d.name;
  if (heroPillNote) heroPillNote.textContent = d.note;
}

if (heroSlots.length) {
  heroSlots.forEach(slot => {
    const idx = Number(slot.dataset.heroBottle);
    slot.addEventListener('click', () => focusHeroBottle(idx));
    slot.addEventListener('mouseenter', () => focusHeroBottle(idx));
  });
  focusHeroBottle(1);
}

if (heroStage && !reducedMotion) {
  heroStage.addEventListener('pointermove', e => {
    if (e.pointerType === 'touch') return;
    const rect = heroStage.getBoundingClientRect();
    const nx = (e.clientX - rect.left) / rect.width - 0.5;
    const ny = (e.clientY - rect.top) / rect.height - 0.5;
    heroSlots.forEach(slot => {
      const depth = Number(slot.dataset.depth) || 1;
      slot.style.setProperty('--px', `${(nx * 16 * depth).toFixed(1)}px`);
      slot.style.setProperty('--py', `${(ny * 10 * depth).toFixed(1)}px`);
    });
  });
  heroStage.addEventListener('pointerleave', () => {
    heroSlots.forEach(slot => {
      slot.style.setProperty('--px', '0px');
      slot.style.setProperty('--py', '0px');
    });
  });
}

// 4. Home Collection SKU Inspector
const skuButtons = $$('[data-sku]');
const skuTag = $('#sku-tag');
const skuTitle = $('#sku-title');
const skuDesc = $('#sku-desc');
const skuChips = $('#sku-chips');
const barSweet = $('#bar-sweet');
const barCitrus = $('#bar-citrus');
const barSpice = $('#bar-spice');

function selectSku(idx) {
  const d = skuData[idx];
  if (!d) return;
  skuButtons.forEach((b, i) => {
    const active = i === idx;
    b.classList.toggle('is-active', active);
    b.setAttribute('aria-selected', active);
  });
  if (skuTag) skuTag.textContent = d.tag;
  if (skuTitle) skuTitle.textContent = d.title;
  if (skuDesc) skuDesc.textContent = d.desc;
  if (skuChips) {
    skuChips.innerHTML = d.chips.map(c => `<span><img src="${c.img}" alt="">${c.label}</span>`).join('');
  }
  if (barSweet) barSweet.style.transform = `scaleX(${d.sweet})`;
  if (barCitrus) barCitrus.style.transform = `scaleX(${d.citrus})`;
  if (barSpice) barSpice.style.transform = `scaleX(${d.spice})`;
}

if (skuButtons.length) {
  skuButtons.forEach(btn => {
    btn.addEventListener('click', () => selectSku(Number(btn.dataset.sku)));
  });
  selectSku(1);
}

// 5. Our Roots Interactive Botanical Specimen Explorer
const specItems = $$('[data-specimen]');
const specImgs = $$('[data-spec-img]');
const specBottles = $$('[data-spec-bottle]');
const specCapRole = $('#spec-cap-role');
const specCapName = $('#spec-cap-name');

const specimenMeta = [
  { role: '01 / THE BASE', name: 'Sugarcane', bottles: [0, 1, 2] },
  { role: '02 / THE BRIGHTNESS', name: 'Fresh lime', bottles: [1] },
  { role: '03 / THE WARMTH', name: 'Raw ginger', bottles: [1, 2] },
  { role: '04 / THE FLOWER', name: 'Hibiscus flower', bottles: [2] },
  { role: '05 / THE FINISH', name: 'Cinnamon bark', bottles: [2] }
];

let activeSpec = -1;
function selectSpecimen(idx) {
  if (idx === activeSpec || !specimenMeta[idx]) return;
  activeSpec = idx;
  const meta = specimenMeta[idx];

  specItems.forEach((item, i) => {
    const active = i === idx;
    item.classList.toggle('is-active', active);
    item.setAttribute('aria-pressed', active);
  });
  specImgs.forEach((img, i) => img.classList.toggle('is-active', i === idx));
  specBottles.forEach((bot, i) => bot.classList.toggle('is-lit', meta.bottles.includes(i)));
  if (specCapRole) specCapRole.textContent = meta.role;
  if (specCapName) specCapName.textContent = meta.name;
}

if (specItems.length) {
  specItems.forEach(item => {
    const idx = Number(item.dataset.specimen);
    item.addEventListener('click', () => selectSpecimen(idx));
    item.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        selectSpecimen(idx);
      }
    });
  });

  if ('IntersectionObserver' in window) {
    const specObs = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (entry.isIntersecting) {
          selectSpecimen(Number(entry.target.dataset.specimen));
        }
      }
    }, { rootMargin: '-38% 0px -46% 0px', threshold: 0 });
    specItems.forEach(el => specObs.observe(el));
  }

  selectSpecimen(0);
}
