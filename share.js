/* English Wrapped — "Share my Wrapped"
   Adds a share button to any Wrapped page. Turns every story into an image
   the student can post on Instagram (share sheet on phones, download elsewhere). */
(function () {
  const css = `
  .ewd-share-btn{position:absolute;z-index:1000;border:0;cursor:pointer;font-family:Nunito,Arial,sans-serif;font-weight:1000;text-transform:uppercase;letter-spacing:.5px}
  .ewd-share-mini{top:46px;right:16px;background:#ffffffe6;color:#111;border-radius:999px;padding:7px 12px;font-size:11px;box-shadow:0 4px 14px #0004}
  .ewd-share-big{left:50%;bottom:20px;transform:translateX(-50%);background:#b7ff38;color:#111;border-radius:999px;padding:12px 16px;font-size:13px;box-shadow:4px 5px 0 #111;white-space:nowrap;display:none}
  .ewd-share-big.show{display:block;animation:ewdpop .5s both}
  @keyframes ewdpop{from{opacity:0;transform:translateX(-50%) translateY(15px)}to{opacity:1;transform:translateX(-50%)}}
  .ewd-panel{position:fixed;inset:0;z-index:9999;background:#13002cf2;color:#fff;font-family:Nunito,Arial,sans-serif;display:flex;flex-direction:column;align-items:center;overflow:auto;padding:22px 16px 30px;-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px)}
  .ewd-panel h2{padding:0 44px;font-size:28px;font-weight:1000;text-transform:uppercase;margin:6px 0 4px;letter-spacing:-1px;text-align:center}
  .ewd-panel p{margin:0 0 14px;opacity:.85;text-align:center;max-width:380px;font-size:15px;line-height:1.4}
  .ewd-close{position:fixed;top:14px;right:14px;background:#fff;color:#111;border:0;border-radius:50%;width:38px;height:38px;font-size:20px;font-weight:900;cursor:pointer;z-index:2}
  .ewd-actions{display:flex;gap:10px;flex-wrap:wrap;justify-content:center;margin-bottom:16px}
  .ewd-actions button{border:0;border-radius:999px;padding:13px 20px;font-weight:1000;font-size:14px;text-transform:uppercase;cursor:pointer;font-family:inherit}
  .ewd-primary{background:#b7ff38;color:#111;box-shadow:4px 5px 0 #000}
  .ewd-secondary{background:transparent;color:#fff;border:2px solid #fff!important}
  .ewd-actions button:disabled{opacity:.5}
  .ewd-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;width:100%;max-width:440px}
  .ewd-grid figure{margin:0;position:relative}
  .ewd-grid img{width:100%;border-radius:10px;display:block;box-shadow:0 6px 18px #0006}
  .ewd-grid figcaption{position:absolute;left:6px;top:6px;background:#000a;border-radius:6px;font-size:11px;font-weight:900;padding:2px 6px}
  .ewd-progress{font-weight:900;margin:20px 0;font-size:16px}
  .ewd-cap,.ewd-cap *{animation:none!important;transition:none!important}
  .ewd-cap .slide{opacity:1!important;transform:none!important}
  `;
  const style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  const story = document.getElementById('story') || document.querySelector('.story');
  const slides = () => [...document.querySelectorAll('.slide')];
  if (!story || !slides().length) return;

  const name = (document.title.split('—')[0] || 'my').trim().toLowerCase().replace(/[^a-z0-9]+/gi, '-');
  const isTouch = matchMedia('(pointer:coarse)').matches;

  // Buttons
  const mini = document.createElement('button');
  mini.className = 'ewd-share-btn ewd-share-mini';
  mini.textContent = '📸 Share';
  const big = document.createElement('button');
  big.className = 'ewd-share-btn ewd-share-big';
  big.textContent = '📸 Share';
  [mini, big].forEach(b => {
    b.addEventListener('click', e => { e.stopPropagation(); openPanel(); });
    story.appendChild(b);
  });

  // Show big button only on the last story
  const watch = () => {
    const all = slides();
    const last = all[all.length - 1].classList.contains('active');
    big.classList.toggle('show', last);
    const dots = story.querySelector('.dots,#count');
    if (dots) dots.style.visibility = last ? 'hidden' : '';
  };
  new MutationObserver(watch).observe(story, { attributes: true, subtree: true, attributeFilter: ['class'] });
  watch();

  // Biblioteca de captura (usa a renderização real do navegador: fontes, degradês e fotos ficam iguais)
  let libPromise;
  const loadLib = () => libPromise || (libPromise = new Promise((ok, fail) => {
    if (window.modernScreenshot) return ok();
    const s = document.createElement('script');
    s.src = '/modern-screenshot.js';
    s.onload = ok; s.onerror = fail;
    document.head.appendChild(s);
  }));

  // Instagram story = 1080x1920 (9:16). Espaço extra em cima/embaixo para os botões do Instagram.
  const SAFE = 70;
  async function renderSlide(slide) {
    const H = story.offsetHeight + SAFE * 2;
    const W = Math.round(H * 9 / 16);
    const box = document.createElement('div');
    box.className = 'story ewd-cap';
    box.style.cssText = `position:fixed;left:0;top:0;width:${W}px;height:${H}px;min-height:0;max-width:none;max-height:none;z-index:-1;border-radius:0;box-shadow:none;margin:0`;
    const s = slide.cloneNode(true);
    s.classList.add('active');
    const cs = getComputedStyle(slide);
    s.style.paddingTop = (parseFloat(cs.paddingTop) + SAFE) + 'px';
    s.style.paddingBottom = (parseFloat(cs.paddingBottom) + SAFE) + 'px';
    // mantém a mesma largura de texto do celular (mesmas quebras de linha), centralizado no story
    const extra = Math.max(0, (W - story.offsetWidth) / 2);
    s.style.setProperty('padding-left', (parseFloat(cs.paddingLeft) + extra) + 'px', 'important');
    s.style.setProperty('padding-right', (parseFloat(cs.paddingRight) + extra) + 'px', 'important');
    box.appendChild(s);
    const top = story.querySelector('.top');
    if (top) { const t = top.cloneNode(true); const ex = Math.max(0, (W - story.offsetWidth) / 2); t.style.top = (top.offsetTop + SAFE) + 'px'; t.style.left = (top.offsetLeft + ex) + 'px'; t.style.right = (story.offsetWidth - top.offsetLeft - top.offsetWidth + ex) + 'px'; box.appendChild(t); }
    document.body.appendChild(box);
    try {
      const canvas = await modernScreenshot.domToCanvas(box, {
        width: W, height: H, scale: 1080 / W, backgroundColor: '#13002c',
        style: { position: 'relative', left: '0', top: '0', zIndex: '0' },
      });
      const out = document.createElement('canvas');
      out.width = 1080; out.height = 1920;
      out.getContext('2d').drawImage(canvas, 0, 0, 1080, 1920);
      return out;
    } finally { box.remove(); }
  }

  let cache = null; // [{file, url}]

  async function openPanel() {
    const panel = document.createElement('div');
    panel.className = 'ewd-panel';
    panel.innerHTML = `
      <button class="ewd-close" aria-label="Close">×</button>
      <h2>Share your Wrapped 📸</h2>
      <p>${isTouch ? 'Tap <b>Share</b> and choose Instagram. You can also press and hold any image to save it.' : 'Download your stories and post them on Instagram from your phone.'}</p>
      <div class="ewd-actions"></div>
      <div class="ewd-progress">Creating your stories…</div>
      <div class="ewd-grid"></div>`;
    document.body.appendChild(panel);
    const close = () => panel.remove();
    panel.querySelector('.ewd-close').onclick = close;
    const actions = panel.querySelector('.ewd-actions');
    const grid = panel.querySelector('.ewd-grid');
    const prog = panel.querySelector('.ewd-progress');

    try {
      if (!cache) {
        await loadLib();
        if (document.fonts && document.fonts.ready) await document.fonts.ready;
        await renderSlide(slides()[0]).catch(() => {}); // aquecimento: o Safari às vezes erra a 1ª imagem
        const out = [];
        const all = slides().filter(sl => !sl.classList.contains('ewd-title'));
        for (let i = 0; i < all.length; i++) {
          prog.textContent = `Creating your stories… ${i + 1}/${all.length}`;
          const canvas = await renderSlide(all[i]);
          const blob = await new Promise(r => canvas.toBlob(r, 'image/png'));
          const fname = `${name}-wrapped-${String(i + 1).padStart(2, '0')}.png`;
          out.push({ file: new File([blob], fname, { type: 'image/png' }), url: URL.createObjectURL(blob) });
        }
        cache = out;
      }
    } catch (err) {
      prog.textContent = 'Sorry, something went wrong. Try again or take screenshots. 🙏';
      return;
    }
    prog.remove();

    cache.forEach((c, i) => {
      const fig = document.createElement('figure');
      fig.innerHTML = `<img src="${c.url}" alt="Story ${i + 1}"><figcaption>${i + 1}</figcaption>`;
      fig.querySelector('img').onclick = () => shareFiles([c.file]) || download(c);
      grid.appendChild(fig);
    });

    const files = cache.map(c => c.file);
    const canShareAll = navigator.canShare && navigator.canShare({ files });
    if (canShareAll) {
      const b = document.createElement('button');
      b.className = 'ewd-primary';
      b.textContent = `Share all ${files.length}`;
      b.onclick = () => shareFiles(files);
      actions.appendChild(b);
    }
    const d = document.createElement('button');
    d.className = canShareAll ? 'ewd-secondary' : 'ewd-primary';
    d.textContent = 'Download all';
    d.onclick = async () => { for (const c of cache) { download(c); await new Promise(r => setTimeout(r, 350)); } };
    actions.appendChild(d);
  }

  function shareFiles(files) {
    if (!(navigator.canShare && navigator.canShare({ files }))) return false;
    navigator.share({ files, title: 'My English Wrapped 2026' }).catch(() => {});
    return true;
  }
  function download(c) {
    const a = document.createElement('a');
    a.href = c.url; a.download = c.file.name;
    document.body.appendChild(a); a.click(); a.remove();
  }
})();

/* AUTO-FIT: em telas baixas (iPhone com a barra do Safari), reduz o conteúdo do slide até caber, sem rolagem */
(function () {
  function wrap(sl) {
    let w = sl.querySelector(':scope > .ewd-fit');
    if (w) return w;
    w = document.createElement('div');
    w.className = 'ewd-fit';
    w.style.cssText = 'display:flex;flex-direction:column;width:100%;flex:none';
    [...sl.childNodes].forEach(n => {
      if (n.nodeType === 1 && getComputedStyle(n).position === 'absolute') return; // formas decorativas ficam no slide
      w.appendChild(n);
    });
    sl.appendChild(w);
    return w;
  }
  function fitAll() {
    document.querySelectorAll('.slide').forEach(sl => {
      const w = wrap(sl);
      w.style.zoom = '';
      let z = 1;
      while (sl.scrollHeight > sl.clientHeight + 2 && z > 0.7) {
        z = Math.round((z - 0.03) * 100) / 100;
        w.style.zoom = z;
      }
    });
  }
  let t;
  const later = () => { clearTimeout(t); t = setTimeout(fitAll, 120); };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', fitAll); else fitAll();
  window.addEventListener('load', fitAll);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitAll);
  window.addEventListener('resize', later);
  window.addEventListener('orientationchange', later);
})();

/* MÚSICA DE FUNDO: começa no primeiro toque (o iPhone não deixa tocar sozinha) e tem botão para silenciar.
   O botão fica na barra do topo, entre "ENGLISH WITH DENISE" e "2026 RECAP". */
(function () {
  const story = document.getElementById('story') || document.querySelector('.story');
  if (!story) return;
  const st = document.createElement('style');
  st.textContent = `.ewd-music{width:26px;height:26px;margin:-6px 0;flex:none;border:0;border-radius:50%;background:#ffffffe6;color:#111;font-size:13px;line-height:26px;text-align:center;padding:0;cursor:pointer;box-shadow:0 3px 10px #0004;letter-spacing:0}
  .ewd-music.float{position:absolute;z-index:1000;top:46px;left:16px;margin:0}
  .ewd-music.on{animation:ewdbeat 1.6s ease-in-out infinite}@keyframes ewdbeat{50%{transform:scale(1.1)}}
  .ewd-cap .ewd-music{display:none!important}`;
  document.head.appendChild(st);
  const audio = new Audio('/music-v3.mp3');
  audio.loop = true; audio.preload = 'auto'; audio.volume = 0.45;
  let muted = false; try { muted = localStorage.getItem('ewd_music_off') === '1'; } catch (e) {}
  let started = false;
  const btn = document.createElement('button');
  btn.className = 'ewd-music'; btn.type = 'button'; btn.setAttribute('aria-label', 'Music on/off');
  const paint = () => { btn.textContent = muted ? '🔇' : '🔊'; btn.classList.toggle('on', started && !muted && !audio.paused); };
  const play = () => { if (muted) return; audio.play().then(() => { started = true; paint(); }).catch(() => {}); };
  ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup'].forEach(ev => btn.addEventListener(ev, e => e.stopPropagation()));
  btn.addEventListener('click', e => {
    e.stopPropagation(); e.preventDefault();
    muted = !muted; try { localStorage.setItem('ewd_music_off', muted ? '1' : '0'); } catch (err) {}
    if (muted) audio.pause(); else play();
    paint();
  });
  const top = story.querySelector('.top');
  if (top && top.children.length >= 2) top.insertBefore(btn, top.children[1]);
  else { btn.classList.add('float'); story.appendChild(btn); }
  paint();
  const first = () => { if (!started) play(); };
  ['pointerdown', 'touchstart', 'keydown', 'click'].forEach(ev => document.addEventListener(ev, first, { capture: true, passive: true }));
  document.addEventListener('visibilitychange', () => { if (document.hidden) audio.pause(); else if (started && !muted) audio.play().catch(() => {}); paint(); });
  audio.addEventListener('play', paint); audio.addEventListener('pause', paint);
})();
