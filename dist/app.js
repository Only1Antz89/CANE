const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const reduced = matchMedia('(prefers-reduced-motion: reduce)');

const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const smooth = t => t * t * (3 - 2 * t);
const lerp = (a, b, t) => a + (b - a) * t;
const win = (p, a, b) => smooth(clamp((p - a) / Math.max(0.0001, b - a)));

const header = $('.header');
const story = $('.story');
const aura = $('#story-aura');
const watermark = $('#story-watermark');

const caneClip = $('#cane-bundle-clip');
const caneGroup = $('#cane-group');
const heroStalkWrap = $('#hero-stalk-wrap');
const stalkLeft = $('#stalk-left');
const stalkRight = $('#stalk-right');
const realBundleImg = $('#real-bundle-img');
const cutGlint = $('#cut-glint');
const sparkEls = $$('#cut-sparks span');

const pressAssembly = $('#press-assembly');
const pressIdle = $('#press-idle');
const pressActive = $('#press-active');
const realPressFlow = $('#real-press-flow');

const mixVortex = $('#mix-vortex');
const mixStreamIn = $('#mix-stream-in');
const mixStreamOut = $('#mix-stream-out');
const ringCitrus = $('#ring-citrus');
const ringRuby = $('#ring-ruby');
const botEls = [
  { el: $('#bot-lime'),     start: 0.445, end: 0.515, fromX: -48, fromY: -26, toX: -15, toY: -15, rot: -26 },
  { el: $('#bot-ginger'),   start: 0.462, end: 0.532, fromX:  48, fromY: -24, toX:  15, toY: -16, rot:  24 },
  { el: $('#bot-hibiscus'), start: 0.480, end: 0.550, fromX: -48, fromY:  24, toX: -16, toY:  14, rot: -18 },
  { el: $('#bot-cinnamon'), start: 0.498, end: 0.568, fromX:  48, fromY:  22, toX:  14, toY:   9, rot:  20 }
];

const actPour = $('#act-pour');
const pourRealStream = $('#pour-real-stream');
const pourInnerStream = $('#pour-inner-stream');
const pourAssembly = $('#pour-bottle-assembly');
const pbEmpty = $('#pb-empty');
const pbFillWrap = $('#pb-fill-wrap');
const pourMeniscus = $('#pour-meniscus');
const pbCap = $('#pb-cap');
const pbSheen = $('#pb-sheen');

const actTrio = $('#act-trio');
const finaleHeader = $('#finale-header');
const trioItems = $$('.trio-item');
const trioMetas = $$('.trio-meta');
const finaleCta = $('#finale-cta');

const overlays = $$('.ov-beat');
const navButtons = $$('.story-nav [data-jump]');
const progressBar = $('#journey-progress-bar');

const mobName = $('#mob-flav-name');
const mobNote = $('#mob-flav-note');
const mobPills = $('#mob-flav-pills');

const flavourInfo = [
  { name: '01 / Pure cane', note: 'Just the plant. Beautifully simple.', pills: ['Fresh sugarcane'] },
  { name: '02 / Lime & ginger', note: 'A little citrus. A little kick.', pills: ['Sugarcane', 'Lime', 'Ginger'] },
  { name: '03 / Sobrello', note: 'Hibiscus. Cinnamon. Fresh ginger.', pills: ['Sugarcane', 'Hibiscus', 'Ginger', 'Cinnamon'] }
];

const jumpTargets = [0.05, 0.23, 0.40, 0.575, 0.71, 0.96];

let pending = false;
let currentBeat = -1;

function selectTrioFlavour(index) {
  trioItems.forEach((item, i) => {
    const active = i === index;
    item.classList.toggle('is-selected', active);
    item.setAttribute('aria-pressed', active);
  });
  const f = flavourInfo[index];
  if (mobName) mobName.textContent = f.name;
  if (mobNote) mobNote.textContent = f.note;
  if (mobPills) mobPills.innerHTML = f.pills.map(p => `<span>${p}</span>`).join('');
}

function setActiveBeat(idx) {
  if (currentBeat === idx) return;
  currentBeat = idx;
  navButtons.forEach((btn, i) => {
    const active = i === idx;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-pressed', active);
  });
}

function ovCurve(p, a, b, inW = 0.035, outW = 0.035) {
  const enter = a <= 0 ? 1 : win(p, a, a + inW);
  const exit = b >= 1 ? 1 : 1 - win(p, b - outW, b);
  return clamp(Math.min(enter, exit));
}

function update() {
  pending = false;
  if (!story || reduced.matches) return;

  const headerH = header ? header.offsetHeight : 88;
  const startY = Math.max(0, story.offsetTop - headerH);
  const maxScroll = Math.max(1, story.offsetHeight - (innerHeight - headerH));
  const p = clamp((scrollY - startY) / maxScroll);
  const isMobile = innerWidth <= 760;

  if (progressBar) {
    progressBar.style.transform = `scaleX(${Math.max(0.015, p).toFixed(4)})`;
  }

  const beat = p < 0.16 ? 0 : p < 0.30 ? 1 : p < 0.46 ? 2 : p < 0.64 ? 3 : p < 0.80 ? 4 : 5;
  setActiveBeat(beat);

  // Ambient watermark & sunlit aura
  if (watermark) {
    const wmX = lerp(-2, 2, p);
    const wmY = lerp(-50, -54, p);
    const wmOp = p > 0.78 ? lerp(0.55, 0.72, win(p, 0.78, 0.90)) : lerp(0.58, 0.32, win(p, 0.28, 0.50));
    watermark.style.transform = `translate(calc(-50% + ${wmX.toFixed(2)}vw), ${wmY.toFixed(2)}%) scale(${lerp(1, 0.94, p).toFixed(3)})`;
    watermark.style.opacity = wmOp.toFixed(3);
  }
  if (aura) {
    const shiftX = Math.sin(p * Math.PI * 2) * 8;
    const shiftY = Math.cos(p * Math.PI * 2) * 4;
    aura.style.transform = `translate3d(${shiftX.toFixed(2)}%, ${shiftY.toFixed(2)}%, 0) scale(${lerp(1, 1.12, Math.sin(p * Math.PI)).toFixed(3)})`;
  }

  // ACT 1 & 2 (p = 0.00 -> 0.36): CUT STALK -> REAL HEMP BUNDLE -> GLIDE INTO PRESS
  const cutT = win(p, 0.005, 0.125);
  const glintFlash = Math.sin(clamp((p - 0.005) / 0.085) * Math.PI);
  const bundleSwap = win(p, 0.14, 0.205);
  const splitAmount = cutT * (1 - bundleSwap);

  if (stalkLeft && stalkRight) {
    const dx = splitAmount * (isMobile ? 28 : 48);
    const dy = splitAmount * (isMobile ? 6 : 12);
    const rot = splitAmount * 6.5;
    stalkLeft.style.transform = `translate3d(${(-dx).toFixed(1)}px, ${(-dy).toFixed(1)}px, 0) rotate(${(-rot).toFixed(2)}deg)`;
    stalkRight.style.transform = `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
  }
  if (heroStalkWrap) heroStalkWrap.style.opacity = (1 - bundleSwap).toFixed(3);
  if (realBundleImg) {
    realBundleImg.style.opacity = bundleSwap.toFixed(3);
    realBundleImg.style.transform = `scale(${lerp(0.86, 1.0, bundleSwap).toFixed(3)}) rotate(${lerp(-6, 0, bundleSwap).toFixed(2)}deg)`;
  }
  if (cutGlint) {
    cutGlint.style.opacity = clamp(glintFlash * 1.15).toFixed(3);
    cutGlint.style.transform = `translateX(-50%) rotate(22deg) scaleY(${lerp(0.15, 1.35, win(p, 0.0, 0.06)).toFixed(3)})`;
  }
  sparkEls.forEach((sp, i) => {
    const angle = (i / sparkEls.length) * Math.PI * 2 + 0.35;
    const spT = clamp((p - 0.02) / 0.095);
    const dist = spT * (isMobile ? 54 : 88) * (0.75 + (i % 2) * 0.4);
    sp.style.opacity = (Math.sin(spT * Math.PI) * 0.95).toFixed(3);
    sp.style.transform = `translate3d(${(Math.cos(angle) * dist).toFixed(1)}px, ${(Math.sin(angle) * dist).toFixed(1)}px, 0) scale(${lerp(1.1, 0.35, spT).toFixed(2)})`;
  });

  const travelT = win(p, 0.25, 0.345);
  const bundleOut = 1 - win(p, 0.315, 0.36);
  if (caneGroup && caneClip) {
    const gx = isMobile ? lerp(0, -14, travelT) : lerp(0, 14, travelT);
    const gy = isMobile ? lerp(0, -12, travelT) : 0;
    caneGroup.style.transform = `translate3d(${gx.toFixed(2)}vw, ${gy.toFixed(1)}px, 0) rotate(${lerp(0, -4, travelT).toFixed(2)}deg) scale(${lerp(1, isMobile ? 0.56 : 0.72, travelT).toFixed(3)})`;
    caneGroup.style.opacity = clamp(bundleOut).toFixed(3);
    caneClip.style.clipPath = `inset(0 ${(isMobile ? 0 : lerp(0, 34, win(p, 0.295, 0.355))).toFixed(1)}% 0 0)`;
  }

  // ACT 3 (p = 0.27 -> 0.50): REAL STEEL PRESS + REAL CURVED PHOTOGRAPHIC JUICE POUR
  const pressIn = win(p, 0.27, 0.335);
  const pressOut = 1 - win(p, 0.445, 0.50);
  const pressVis = clamp(Math.min(pressIn, pressOut));
  const actionMix = win(p, 0.325, 0.375);

  if (pressAssembly) {
    const px = lerp(24, 0, pressIn) + lerp(0, -6, 1 - pressOut);
    const pScale = lerp(0.94, 1.0, win(p, 0.27, 0.44));
    const vibe = actionMix > 0.2 && actionMix < 0.99 ? Math.sin(p * 320) * 1.1 : 0;
    pressAssembly.style.opacity = pressVis.toFixed(3);
    pressAssembly.style.transform = `translate3d(${px.toFixed(2)}vw, ${vibe.toFixed(2)}px, 0) scale(${pScale.toFixed(3)})`;
  }
  if (pressIdle) pressIdle.style.opacity = (1 - actionMix).toFixed(3);
  if (pressActive) pressActive.style.opacity = actionMix.toFixed(3);
  if (realPressFlow) {
    const pfReveal = win(p, 0.345, 0.42);
    const pfVis = clamp(Math.min(win(p, 0.34, 0.375), pressOut));
    realPressFlow.style.opacity = pfVis.toFixed(3);
    realPressFlow.style.clipPath = `inset(0 0 ${((1 - pfReveal) * 100).toFixed(1)}% 0)`;
  }

  // ACT 4 (p = 0.44 -> 0.67): REAL GOLDEN STREAMS IN & OUT OF SWIRLING BOTANICAL MIX
  const mixIn = win(p, 0.44, 0.50);
  const mixOut = 1 - win(p, 0.62, 0.675);
  const mixVis = clamp(Math.min(mixIn, mixOut));
  const mixRot = (p - 0.44) * 320;

  if (mixVortex) {
    mixVortex.style.opacity = mixVis.toFixed(3);
    mixVortex.style.transform = `scale(${lerp(0.68, 1.04, mixIn) * lerp(1, 0.72, 1 - mixOut)})`;
  }
  if (mixStreamIn) {
    const inRev = win(p, 0.44, 0.505);
    mixStreamIn.style.opacity = mixVis.toFixed(3);
    mixStreamIn.style.clipPath = `inset(0 0 ${((1 - inRev) * 100).toFixed(1)}% 0)`;
  }
  if (mixStreamOut) {
    const outRev = win(p, 0.525, 0.605);
    const outVis = clamp(Math.min(win(p, 0.52, 0.555), 1 - win(p, 0.605, 0.64)));
    mixStreamOut.style.opacity = outVis.toFixed(3);
    mixStreamOut.style.clipPath = `inset(0 0 ${((1 - outRev) * 100).toFixed(1)}% 0)`;
  }
  if (ringCitrus) ringCitrus.style.transform = `rotate(${mixRot.toFixed(1)}deg) scale(${(1 + Math.sin(p * 30) * 0.03).toFixed(3)})`;
  if (ringRuby) ringRuby.style.transform = `rotate(${(-mixRot * 0.75).toFixed(1)}deg) scale(${(1 + Math.cos(p * 26) * 0.04).toFixed(3)})`;

  botEls.forEach(b => {
    if (!b.el) return;
    const t = win(p, b.start, b.end);
    const exit = 1 - win(p, 0.62, 0.67);
    const arcLift = Math.sin(t * Math.PI) * (isMobile ? -22 : -44);
    const vx = lerp(b.fromX, b.toX, t) * (isMobile ? 1.45 : 1);
    const vy = lerp(b.fromY, b.toY, t) * (isMobile ? 0.78 : 1);
    const scale = lerp(0.55, isMobile ? 0.92 : 1.0, t) * lerp(1, 0.75, 1 - exit);
    b.el.style.opacity = clamp(Math.min(win(p, b.start - 0.015, b.start + 0.025), exit)).toFixed(3);
    b.el.style.transform = `translate3d(${vx.toFixed(2)}vw, calc(${vy.toFixed(2)}vh + ${arcLift.toFixed(1)}px), 0) rotate(${lerp(b.rot * 2.2, 0, t).toFixed(1)}deg) scale(${scale.toFixed(3)})`;
  });

  // ACT 5 (p = 0.625 -> 0.805): REAL PHOTOGRAPHIC STREAM -> 0% EMPTY TO 100% FULL -> CAP SNAP
  const pourIn = win(p, 0.625, 0.66);
  const pourHold = p < 0.805 ? 1 : 0;

  // Continuous 0% empty (inset 89.5%) -> 100% full (inset 20.0%)!
  const fillT = win(p, 0.658, 0.762);
  const fillTop = lerp(89.5, 20.0, fillT);

  const streamEnter = win(p, 0.638, 0.67);
  const streamExit = win(p, 0.735, 0.76); // Cleanly finishes BEFORE cap drops!
  const streamVis = clamp(Math.min(streamEnter, 1 - streamExit)) * pourHold;

  if (pourAssembly) {
    pourAssembly.style.opacity = (pourIn * pourHold).toFixed(3);
    const riseY = lerp(32, 0, pourIn);
    const tilt = Math.sin(clamp((p - 0.635) / 0.165) * Math.PI) * 2.0;
    pourAssembly.style.transform = `translate3d(0, ${riseY.toFixed(1)}px, 0) scale(${lerp(0.94, 1, pourIn).toFixed(3)}) rotateY(${tilt.toFixed(2)}deg)`;
  }
  if (pbEmpty) pbEmpty.style.opacity = '1';

  // ZERO-GAP exact pixel contact: outer stream down to neck, inner stream straight through clear glass to meniscus!
  if (pourRealStream && actPour && pourAssembly) {
    const ar = actPour.getBoundingClientRect();
    const ah = Math.max(1, ar.height);
    const bh = pourAssembly.offsetHeight || 400;
    const bTop = (ah - bh) / 2 + (isMobile ? 26 : 0);
    const neckY = bTop + bh * 0.14;
    const targetBotPct = clamp(((ah - neckY) / ah) * 100, 0, 100);
    const topClipPct = streamExit * 100;
    const botClipPct = lerp(100, targetBotPct, streamEnter);
    pourRealStream.style.opacity = streamVis.toFixed(3);
    pourRealStream.style.clipPath = `inset(${topClipPct.toFixed(2)}% 0 ${botClipPct.toFixed(2)}% 0)`;
  }
  if (pourInnerStream) {
    // Inner stream sits inside .pour-bottle-assembly (top: 11%, bottom: 10% -> height = 79% of bottle)
    const innerSurfPct = clamp(((fillTop - 11) / 79) * 100, 0, 100);
    const innerBot = Math.max(0, 100 - innerSurfPct);
    pourInnerStream.style.opacity = (streamVis * 0.92).toFixed(3);
    pourInnerStream.style.clipPath = `inset(${(streamExit * 100).toFixed(2)}% 0 ${lerp(100, innerBot, streamEnter).toFixed(2)}% 0)`;
  }

  if (pbFillWrap) {
    pbFillWrap.style.opacity = fillT > 0.008 ? '1' : '0';
    pbFillWrap.style.clipPath = `inset(${fillTop.toFixed(2)}% 0 0 0)`;
  }
  if (pourMeniscus) {
    const menVis = fillT > 0.025 && fillT < 0.96 ? Math.sin(fillT * Math.PI) * 0.95 : 0;
    pourMeniscus.style.opacity = (menVis * pourHold).toFixed(3);
    pourMeniscus.style.top = `${lerp(88, 25.5, fillT).toFixed(2)}%`;
  }

  const capT = win(p, 0.76, 0.798);
  if (pbCap) {
    pbCap.style.opacity = win(p, 0.754, 0.774).toFixed(3);
    pbCap.style.transform = `translate3d(0, ${lerp(-150, 0, capT).toFixed(1)}px, 0)`;
  }
  if (pbSheen) {
    pbSheen.style.opacity = (Math.sin(win(p, 0.785, 0.808) * Math.PI) * 0.9).toFixed(3);
  }

  // ACT 6 (p = 0.80 -> 1.00): 1 BOTTLE SPLITS INTO 3 FLAVOURS
  const trioVisible = p >= 0.80;
  const expandT = win(p, 0.815, 0.935);
  const metaT = win(p, 0.885, 0.96);

  if (actTrio) {
    actTrio.style.opacity = trioVisible ? '1' : '0';
    actTrio.classList.toggle('is-active', trioVisible);
    actTrio.setAttribute('aria-hidden', !trioVisible);
  }
  if (finaleHeader) {
    finaleHeader.style.opacity = win(p, 0.805, 0.865).toFixed(3);
    finaleHeader.style.transform = `translate3d(0, ${lerp(18, 0, win(p, 0.805, 0.865)).toFixed(1)}px, 0)`;
  }

  const offsetPct = (1 - expandT) * 100;
  const leftEl = trioItems[0];
  const midEl = trioItems[1];
  const rightEl = trioItems[2];

  if (leftEl) {
    leftEl.style.transform = `translate3d(calc(${offsetPct.toFixed(2)}% + ${(1 - expandT).toFixed(4)} * var(--trio-gap)), ${lerp(0, 6, expandT).toFixed(1)}px, 0) scale(${lerp(1.06, 0.98, expandT).toFixed(3)})`;
    leftEl.style.opacity = '1';
    leftEl.style.zIndex = expandT < 0.35 ? '3' : '1';
  }
  if (midEl) {
    midEl.style.transform = `translate3d(0, ${lerp(8, -2, expandT).toFixed(1)}px, 0) scale(${lerp(0.88, 1.03, expandT).toFixed(3)})`;
    midEl.style.opacity = smooth(clamp((expandT - 0.08) / 0.55)).toFixed(3);
    midEl.style.zIndex = '2';
  }
  if (rightEl) {
    rightEl.style.transform = `translate3d(calc(-${offsetPct.toFixed(2)}% - ${(1 - expandT).toFixed(4)} * var(--trio-gap)), 6px, 0) scale(${lerp(0.88, 0.98, expandT).toFixed(3)})`;
    rightEl.style.opacity = smooth(clamp((expandT - 0.08) / 0.55)).toFixed(3);
    rightEl.style.zIndex = '1';
  }

  trioMetas.forEach(m => {
    m.style.opacity = metaT.toFixed(3);
    m.style.transform = `translate3d(0, ${lerp(14, 0, metaT).toFixed(1)}px, 0)`;
  });
  if (finaleCta) {
    finaleCta.style.opacity = metaT.toFixed(3);
    finaleCta.style.transform = `translate3d(0, ${lerp(12, 0, metaT).toFixed(1)}px, 0)`;
  }

  // Editorial Overlays (Beats 01–05)
  const ovWindows = [
    [0.00, 0.165, 0.001, 0.04],
    [0.145, 0.305, 0.04, 0.04],
    [0.295, 0.465, 0.04, 0.04],
    [0.455, 0.645, 0.04, 0.04],
    [0.635, 0.805, 0.04, 0.03]
  ];
  overlays.forEach((ov, i) => {
    const [a, b, inW, outW] = ovWindows[i];
    const vis = ovCurve(p, a, b, inW, outW);
    const enter = a <= 0 ? 1 : win(p, a, a + inW);
    const exit = 1 - win(p, b - outW, b);
    const ty = i === 0 ? (1 - exit) * -22 : (1 - enter) * 24 + (1 - exit) * -22;
    ov.style.opacity = vis.toFixed(3);
    ov.style.transform = `translate3d(0, ${ty.toFixed(1)}px, 0)`;
    ov.setAttribute('aria-hidden', vis < 0.25);
  });
}

navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.jump);
    const ratio = jumpTargets[idx] ?? 0;
    const headerH = header ? header.offsetHeight : 88;
    const startY = Math.max(0, story.offsetTop - headerH);
    const maxScroll = Math.max(1, story.offsetHeight - (innerHeight - headerH));
    window.scrollTo({
      top: startY + maxScroll * ratio,
      behavior: reduced.matches ? 'auto' : 'smooth'
    });
  });
});

trioItems.forEach((item, idx) => {
  item.addEventListener('click', () => selectTrioFlavour(idx));
  item.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      selectTrioFlavour(idx);
    }
  });
});

addEventListener('scroll', () => {
  if (!pending) {
    pending = true;
    requestAnimationFrame(update);
  }
}, { passive: true });

addEventListener('resize', update);
reduced.addEventListener('change', update);

selectTrioFlavour(1);
update();
