// Neoceptix 2027 · luz, vidro e movimento (GSAP + ScrollTrigger + Lenis)
(() => {
const doc = document.documentElement;
const reduz = matchMedia('(prefers-reduced-motion: reduce)').matches;
const fino = matchMedia('(hover: hover) and (pointer: fine)').matches;
const $ = (s, c = document) => c.querySelector(s), $$ = (s, c = document) => [...c.querySelectorAll(s)];
const temGsap = !!(window.gsap && window.ScrollTrigger);
if (temGsap && !reduz) doc.classList.add('anima');

// ---------- transição entre páginas (cortina)
const abre = () => requestAnimationFrame(() => doc.classList.add('pronto'));
if (document.readyState === 'complete') abre(); else addEventListener('load', abre);
setTimeout(abre, 900);
addEventListener('pageshow', e => { if (e.persisted) { doc.classList.remove('saindo'); doc.classList.add('pronto'); } });
document.addEventListener('click', e => {
  const a = e.target.closest('a[href]');
  if (!a || reduz || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button || a.target) return;
  const u = new URL(a.href, location.href);
  if (u.origin !== location.origin || (u.pathname === location.pathname && u.hash) || a.hasAttribute('download')) return;
  e.preventDefault();
  doc.classList.add('saindo');
  setTimeout(() => { location.href = u.href; }, 520);
});

// ---------- menu do celular e submenus
const burger = $('.burger'), menuM = $('#menu-m');
if (burger && menuM) burger.addEventListener('click', () => {
  const abrir = burger.getAttribute('aria-expanded') !== 'true';
  burger.setAttribute('aria-expanded', String(abrir));
  burger.setAttribute('aria-label', abrir ? 'Fechar menu' : 'Abrir menu');
  if (abrir) { menuM.hidden = false; void menuM.offsetHeight; menuM.classList.add('aberto'); }
  else { menuM.classList.remove('aberto'); setTimeout(() => { if (!menuM.classList.contains('aberto')) menuM.hidden = true; }, 700); }
  document.body.style.overflow = abrir ? 'hidden' : '';
});
addEventListener('keydown', e => { if (e.key === 'Escape' && burger && burger.getAttribute('aria-expanded') === 'true') burger.click(); });
$$('.menu .sub > button').forEach(b => b.addEventListener('click', () => {
  const li = b.parentElement, ab = !li.classList.contains('aberto');
  $$('.menu .sub').forEach(x => { x.classList.remove('aberto'); x.firstElementChild.setAttribute('aria-expanded', 'false'); });
  li.classList.toggle('aberto', ab); b.setAttribute('aria-expanded', String(ab));
}));
document.addEventListener('click', e => { if (!e.target.closest('.menu .sub')) $$('.menu .sub.aberto').forEach(x => { x.classList.remove('aberto'); x.firstElementChild.setAttribute('aria-expanded', 'false'); }); });

// ---------- header sólido
const topo = $('.topo');
const solido = () => topo && topo.classList.toggle('solido', scrollY > 60);
addEventListener('scroll', solido, { passive: true }); solido();

// ---------- luz que segue o cursor + reflexo no vidro
if (fino) {
  const luz = $('.luz');
  addEventListener('pointermove', e => {
    doc.classList.add('tem-mouse');
    if (luz) { luz.style.setProperty('--x', e.clientX + 'px'); luz.style.setProperty('--y', e.clientY + 'px'); }
    const v = e.target.closest && e.target.closest('.vidro');
    if (v) { const r = v.getBoundingClientRect(); v.style.setProperty('--mx', (e.clientX - r.left) + 'px'); v.style.setProperty('--my', (e.clientY - r.top) + 'px'); }
    const h = e.target.closest && e.target.closest('.hero-arte');
    if (h) { const r = h.getBoundingClientRect(); h.style.setProperty('--hx', (e.clientX - r.left) + 'px'); h.style.setProperty('--hy', (e.clientY - r.top) + 'px'); }
  }, { passive: true });
  document.addEventListener('pointerleave', () => doc.classList.remove('tem-mouse'));
  // palco do produto inclina levemente
  $$('[data-tilt]').forEach(el => {
    el.addEventListener('pointermove', e => { if (reduz) return; const r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
      el.style.transform = `perspective(1000px) rotateY(${x * 8}deg) rotateX(${-y * 8}deg)`; });
    el.addEventListener('pointerleave', () => { el.style.transform = ''; });
    el.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)';
  });
}

// ---------- carrossel coverflow de vidro (arrastar, tocar, setas, teclado)
$$('.cf').forEach(cf => {
  const cards = $$('.cf-card', cf), n = cards.length; if (!n) return;
  const sec = cf.closest('section'), pontos = $('.cf-pontos', sec);
  let pos = Math.min(2, n - 1), alvo = pos, arrasta = false, x0 = 0, p0 = 0, moveu = 0, vel = 0, ultX = 0, ultT = 0, raf = 0;
  const passo = () => cards[0].offsetWidth * (innerWidth < 700 ? .62 : .7);
  if (pontos) pontos.innerHTML = cards.map(() => '<i></i>').join('');
  const desenha = () => {
    const sp = passo();
    cards.forEach((c, i) => {
      const off = i - pos, ab = Math.abs(off);
      const rot = Math.max(-55, Math.min(55, -off * 34));
      c.style.transform = `translate3d(${off * sp}px,0,${-ab * 170}px) rotateY(${rot}deg) scale(${1 - Math.min(ab, 3) * .05})`;
      c.style.opacity = ab > 3.6 ? 0 : 1 - Math.min(ab, 3.6) * .16;
      c.style.zIndex = 100 - Math.round(ab * 10);
      c.style.pointerEvents = ab > 3.6 ? 'none' : '';
      c.classList.toggle('atual', Math.round(pos) === i);
    });
    if (pontos) [...pontos.children].forEach((d, i) => d.classList.toggle('on', Math.round(pos) === i));
  };
  const anima = () => {
    raf = 0;
    if (!arrasta) pos += (alvo - pos) * (reduz ? 1 : .14);
    if (Math.abs(alvo - pos) < .001) pos = alvo;
    desenha();
    if (arrasta || pos !== alvo) raf = requestAnimationFrame(anima);
  };
  const vai = i => { alvo = Math.max(0, Math.min(n - 1, i)); if (!raf) raf = requestAnimationFrame(anima); };
  cf.addEventListener('pointerdown', e => {
    if (e.button) return;
    arrasta = true; moveu = 0; x0 = ultX = e.clientX; ultT = performance.now(); p0 = pos; vel = 0;
    cf.classList.add('arrastando'); if (!raf) raf = requestAnimationFrame(anima);
  });
  addEventListener('pointermove', e => {
    if (!arrasta) return;
    const dx = e.clientX - x0; moveu = Math.max(moveu, Math.abs(dx));
    const t = performance.now(); vel = (e.clientX - ultX) / Math.max(1, t - ultT); ultX = e.clientX; ultT = t;
    pos = Math.max(-.45, Math.min(n - .55, p0 - dx / passo()));
  }, { passive: true });
  const solta = () => { if (!arrasta) return; arrasta = false; cf.classList.remove('arrastando'); vai(Math.round(pos - vel * 2.2)); };
  addEventListener('pointerup', solta); addEventListener('pointercancel', solta);
  cf.addEventListener('click', e => {
    const c = e.target.closest('.cf-card');
    if (moveu > 6) { e.preventDefault(); e.stopPropagation(); moveu = 0; return; }
    if (c && !c.classList.contains('atual')) { e.preventDefault(); e.stopPropagation(); vai(cards.indexOf(c)); }
  }, true);
  cf.addEventListener('dragstart', e => e.preventDefault());
  cf.addEventListener('keydown', e => { if (e.key === 'ArrowRight') { vai(Math.round(alvo) + 1); e.preventDefault(); } if (e.key === 'ArrowLeft') { vai(Math.round(alvo) - 1); e.preventDefault(); } });
  cards.forEach((c, i) => c.addEventListener('focus', () => vai(i)));
  cf.addEventListener('wheel', e => { if (Math.abs(e.deltaX) > Math.abs(e.deltaY) && Math.abs(e.deltaX) > 4) { e.preventDefault(); vai(Math.round(alvo) + Math.sign(e.deltaX)); } }, { passive: false });
  $$('.cf-seta', sec).forEach(b => b.addEventListener('click', () => vai(Math.round(alvo) + +b.dataset.dir)));
  addEventListener('resize', desenha);
  desenha();
});

// ---------- catálogo: filtro por categoria e busca
const grade = $('.grade');
if (grade) {
  const cards = $$('.card-p', grade), chips = $$('.chip'), busca = $('.busca input'), cont = $('.contagem b'), vazio = $('.vazio');
  let cat = new URLSearchParams(location.search).get('cat') || 'todos';
  if (!chips.some(c => c.dataset.cat === cat)) cat = 'todos';
  const aplica = (animar = true) => {
    const q = (busca.value || '').trim().toLowerCase();
    chips.forEach(c => { const on = c.dataset.cat === cat; c.classList.toggle('ativo', on); c.setAttribute('aria-pressed', String(on)); });
    const vis = [];
    cards.forEach(c => { const ok = (cat === 'todos' || c.dataset.cats.split(' ').includes(cat)) && (!q || c.dataset.nome.includes(q)); c.classList.toggle('some', !ok); if (ok) vis.push(c); });
    cont.textContent = vis.length; vazio.hidden = vis.length > 0;
    if (animar && temGsap && !reduz) gsap.fromTo(vis.slice(0, 16), { opacity: 0, y: 24, scale: .97 }, { opacity: 1, y: 0, scale: 1, duration: .6, stagger: .035, ease: 'power3.out', overwrite: true, clearProps: 'transform' });
    if (window.ScrollTrigger) ScrollTrigger.refresh();
  };
  chips.forEach(c => c.addEventListener('click', () => {
    cat = c.dataset.cat; const u = new URL(location.href);
    if (cat === 'todos') u.searchParams.delete('cat'); else u.searchParams.set('cat', cat);
    history.replaceState(null, '', u); aplica();
    c.scrollIntoView({ block: 'nearest', inline: 'center', behavior: reduz ? 'auto' : 'smooth' });
  }));
  busca.addEventListener('input', () => aplica(false));
  $('.limpar').addEventListener('click', () => { busca.value = ''; cat = 'todos'; history.replaceState(null, '', location.pathname); aplica(); });
  aplica(false);
}

// ---------- produto: troca de dose troca o frasco e a ficha
const doses = $$('.dose');
if (doses.length) doses.forEach(b => b.addEventListener('click', () => {
  doses.forEach(x => { x.classList.toggle('ativo', x === b); x.setAttribute('aria-pressed', String(x === b)); });
  const f = b.dataset.img; if (!f) return;
  const vial = $('.prod-palco .vial'), ficha = $('.ficha-img img');
  if (vial) { vial.classList.add('troca'); setTimeout(() => { vial.src = `../img/produtos/${f}.webp`; vial.alt = vial.alt.replace(/\S+$/, b.textContent); vial.onload = () => vial.classList.remove('troca'); }, reduz ? 0 : 300); }
  if (ficha) ficha.src = `../img/fichas/${f}.webp`;
  $$('.prod-info .acoes a[href*="wa.me"]').forEach(a => { const u = new URL(a.href); const t = u.searchParams.get('text'); if (t) { u.searchParams.set('text', t.replace(/\(([^)]*)\)/, `(${b.textContent})`)); a.href = u.href; } });
}));

// ---------- validar: envia o código ao suporte
const fv = $('form.validar');
if (fv) fv.addEventListener('submit', e => {
  e.preventDefault();
  const cod = fv.cod.value.trim(); if (!cod) return;
  const txt = `Olá! Quero validar o código ${cod} de um produto Neoceptix.`;
  window.open(`https://wa.me/${fv.dataset.wa || ''}?text=${encodeURIComponent(txt)}`, '_blank', 'noopener');
  $('.nota', fv).textContent = `Código ${cod} enviado ao suporte técnico pelo WhatsApp. A resposta traz o produto e o lote.`;
});

// ---------- separa títulos por palavra
const separa = el => {
  const out = [];
  el.childNodes.forEach(nd => {
    const em = nd.nodeType === 1 ? nd.tagName.toLowerCase() : null;
    const txt = nd.textContent;
    txt.split(/(\s+)/).forEach(w => {
      if (!w) return;
      if (/^\s+$/.test(w)) { out.push(' '); return; }
      const safe = w.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      out.push(`<span class="w"><span>${em ? `<${em}>${safe}</${em}>` : safe}</span></span>`);
    });
  });
  el.innerHTML = out.join('');
};
$$('.split').forEach(separa);
$$('.acende').forEach(p => { p.innerHTML = p.textContent.trim().split(/\s+/).map(w => `<span class="pw">${w}</span>`).join(' '); });

if (!temGsap || reduz) { $$('.split').forEach(s => s.classList.add('feito')); doc.classList.remove('anima'); return; }

// ================= GSAP
gsap.registerPlugin(ScrollTrigger);
let lenis = null;
if (window.Lenis) {
  lenis = new Lenis({ lerp: .085, wheelMultiplier: 1 });
  lenis.on('scroll', ScrollTrigger.update);
  gsap.ticker.add(t => lenis.raf(t * 1000));
  gsap.ticker.lagSmoothing(0);
}
const ease = 'expo.out', t0 = performance.now();

// títulos entram palavra por palavra
$$('.split').forEach(s => {
  const tl = gsap.to(s.querySelectorAll('.w > span'), { y: 0, yPercent: 0, duration: 1.2, stagger: .07, ease, paused: true, onComplete: () => s.classList.add('feito') });
  gsap.set(s.querySelectorAll('.w > span'), { yPercent: 110 });
  s.classList.add('feito');
  if (s.closest('.hero') || s.closest('.pg-topo') || s.closest('.prod')) setTimeout(() => tl.play(), 650);
  else ScrollTrigger.create({ trigger: s, start: 'top 88%', once: true, onEnter: () => tl.play() });
});

// revelações em lote
gsap.set('.rv', { opacity: 0, y: 28 });
ScrollTrigger.batch('.rv', { start: 'top 90%', once: true,
  onEnter: els => gsap.to(els, { opacity: 1, y: 0, duration: 1.1, stagger: .08, ease: 'power3.out', delay: performance.now() - t0 < 1600 && els[0].closest('.hero,.pg-topo,.prod') ? .8 : 0 }) });

// hero: a capa abre do recorte e afunda com a rolagem
const ha = $('.hero-arte');
if (ha) {
  gsap.fromTo(ha, { clipPath: 'inset(6% 6% 6% 6% round 28px)' }, { clipPath: 'inset(0% 0% 0% 0% round 0px)', duration: 1.8, ease, delay: .35 });
  gsap.fromTo('.hero-arte .capa', { scale: 1.18 }, { scale: 1, duration: 2.4, ease, delay: .35 });
  gsap.to('.hero-arte .capa', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
  gsap.to('.hero-txt', { yPercent: -18, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
}

// faixa que corre e acelera com a rolagem
$$('.marquee .trilho').forEach(t => {
  t.innerHTML += t.innerHTML;
  const tw = gsap.to(t, { xPercent: -50, duration: 40, ease: 'none', repeat: -1 });
  ScrollTrigger.create({ trigger: t, start: 'top bottom', end: 'bottom top', onUpdate: st => {
    const v = Math.min(6, 1 + Math.abs(st.getVelocity()) / 400);
    gsap.to(tw, { timeScale: st.direction < 0 ? -v : v, duration: .3, overwrite: true });
  } });
});

// logo vazada: a luz atravessa o símbolo e a escrita conforme a rolagem
const marca = $('.marca');
if (marca) {
  const mm = gsap.matchMedia();
  mm.add({ grande: '(min-width: 861px)', peq: '(max-width: 860px)' }, c => {
    const tl = gsap.timeline({ scrollTrigger: c.conditions.grande
      ? { trigger: '.marca-palco', start: 'top top', end: '+=140%', pin: true, scrub: 1 }
      : { trigger: '.marca', start: 'top 80%', end: 'bottom 20%', scrub: 1 } });
    tl.fromTo('.marca .iso', { scale: .72, rotate: -8, opacity: .3 }, { scale: 1.05, rotate: 0, opacity: .95, ease: 'none' }, 0)
      .fromTo('.marca .iso .feixe-luz', { '--p': 0 }, { '--p': 1, ease: 'none' }, 0)
      .fromTo('.marca .palavra', { scale: 1.25, opacity: 0 }, { scale: 1, opacity: 1, ease: 'none' }, .15)
      .fromTo('.marca .palavra .feixe-luz', { '--p': 0 }, { '--p': 1, ease: 'none' }, .3)
      .to('.marca .acende .pw', { opacity: 1, stagger: .02, ease: 'none' }, .2);
  });
}
// luz do rodapé
$$('.rod-marca .feixe-luz').forEach(f => gsap.fromTo(f, { '--p': 0 }, { '--p': 1, ease: 'none', scrollTrigger: { trigger: '.rodape', start: 'top 85%', end: 'bottom bottom', scrub: 1 } }));

// categorias: seção fixada com rolagem horizontal (desktop)
const hz = $('.hz-trilho');
if (hz) {
  const mm = gsap.matchMedia();
  mm.add('(min-width: 861px)', () => {
    const dist = () => Math.max(0, hz.scrollWidth - innerWidth);
    gsap.to(hz, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.hz-pino', start: 'top top', end: () => '+=' + dist(), pin: true, scrub: 1, invalidateOnRefresh: true } });
    gsap.to('.hz-barra i', { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.hz-pino', start: 'top top', end: () => '+=' + dist(), scrub: true, invalidateOnRefresh: true } });
  });
}

// números contam
$$('[data-conta]').forEach(el => {
  const fim = +el.dataset.conta, o = { v: 0 }, pre = el.dataset.pre || '', suf = el.dataset.suf || '';
  el.textContent = pre + '0' + suf;
  gsap.to(o, { v: fim, duration: 2, ease: 'power2.out', onUpdate: () => { el.textContent = pre + Math.round(o.v) + suf; },
    scrollTrigger: { trigger: el, start: 'top 88%', once: true } });
});

// fotos: recorte que abre e parallax
$$('.clip').forEach(el => gsap.fromTo(el, { clipPath: 'inset(100% 0% 0% 0% round 22px)' }, { clipPath: 'inset(0% 0% 0% 0% round 22px)', duration: 1.5, ease,
  scrollTrigger: { trigger: el, start: 'top 88%', once: true } }));
$$('[data-parallax]').forEach(img => gsap.fromTo(img, { yPercent: -7 }, { yPercent: 7, ease: 'none',
  scrollTrigger: { trigger: img.parentElement, start: 'top bottom', end: 'bottom top', scrub: true } }));

// passos: a barra de luz enche
const pb = $('.passos-barra i');
if (pb) gsap.to(pb, { scaleX: 1, ease: 'none', scrollTrigger: { trigger: '.passos', start: 'top 80%', end: 'bottom 50%', scrub: true } });

// palco do produto: entrada
const pal = $('.prod-palco');
if (pal) gsap.from(pal, { opacity: 0, y: 40, scale: .96, duration: 1.4, ease, delay: .5 });

// carrossel entra em leque
$$('.cf-palco').forEach(p => gsap.from(p, { opacity: 0, y: 90, rotateX: -18, duration: 1.4, ease,
  scrollTrigger: { trigger: p.parentElement, start: 'top 85%', once: true } }));

addEventListener('load', () => ScrollTrigger.refresh());
if (document.fonts) document.fonts.ready.then(() => ScrollTrigger.refresh());
})();
