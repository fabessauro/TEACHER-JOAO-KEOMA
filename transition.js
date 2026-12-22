/* =====================================================
   Transição entre páginas em quadradinhos (Teacher Keoma)
   Carregado logo no início do <body>, sem "defer": assim a
   página nova já abre com os quadradinhos em movimento, sem
   esperar o resto do site carregar.
   ===================================================== */
(function () {
const root = document.documentElement;
if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
  root.classList.remove("veil-on");
  return;
}

/* ---------- Transição em quadradinhos ----------
   A tela se cobre de quadradinhos nas cores da marca, da direita para a
   esquerda, e eles se desfazem no mesmo sentido revelando a próxima página.
   O padrão de cores é o mesmo da cobertura CSS (--pixel-pattern). */
const PIXEL_COLORS = ["#0090E1", "#FE0000", "#FFC800", "#13785D", "#070707", "#FFFFFF"];
const PIXEL_TABLE = "1013005201205200011000210520033202210002500102020253002230102402020232141225210040440020225142020021041052103042245511412224205002430044032352041531021020200400401155200212050515204113510000003002520000012122104522334025545342111102310000200120002020120050";

function pixelGrid() {
  const size = parseFloat(getComputedStyle(root).getPropertyValue("--pixel")) || 32;
  // largura útil, sem a barra de rolagem (assim os quadradinhos não mudam de tamanho)
  const w = document.documentElement.clientWidth;
  const h = document.documentElement.clientHeight;
  const canvas = document.createElement("canvas");
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.className = "pixels";
  canvas.width = Math.ceil(w * dpr);
  canvas.height = Math.ceil(h * dpr);
  canvas.setAttribute("aria-hidden", "true");
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  const cols = Math.ceil(w / size);
  const rows = Math.ceil(h / size);
  const cells = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const fromRight = 1 - (c + 0.5) / cols; // 0 na borda direita
      cells.push({
        x: c * size, y: r * size,
        color: PIXEL_COLORS[+PIXEL_TABLE[(r % 16) * 16 + (c % 16)]],
        t: fromRight * 0.72 + Math.random() * 0.24,
      });
    }
  }
  // cover = true: quadradinhos aparecem; false: somem
  const draw = (p, cover) => {
    ctx.clearRect(0, 0, w, h);
    for (const cell of cells) {
      let a = Math.min(1, Math.max(0, (p - cell.t) / 0.05));
      if (!cover) a = 1 - a;
      if (a <= 0) continue;
      ctx.globalAlpha = a;
      ctx.fillStyle = cell.color;
      ctx.fillRect(cell.x, cell.y, size + 0.5, size + 0.5);
    }
    ctx.globalAlpha = 1;
  };
  document.body.appendChild(canvas);
  return { canvas, draw };
}

/* Página que acabou de abrir: começa coberta e os quadradinhos se desfazem */
/* Anima os quadradinhos sem depender do GSAP (começa antes de tudo carregar) */
const easeIn = (t) => t * t;
const easeOut = (t) => 1 - (1 - t) * (1 - t);
function tweenPixels(grid, cover, duration, easing, done) {
  const start = performance.now();
  const step = (now) => {
    const t = Math.min(1, (now - start) / duration);
    grid.draw(easing(t), cover);
    if (t < 1) requestAnimationFrame(step);
    else if (done) done();
  };
  requestAnimationFrame(step);
}

/* Página que acabou de abrir: já começa coberta e os quadradinhos seguem
   o movimento sem pausa, se desfazendo até revelar tudo */
function pixelsIn() {
  if (!root.classList.contains("veil-on")) return;
  const grid = pixelGrid();
  grid.draw(0, false);
  root.classList.remove("veil-on");
  tweenPixels(grid, false, 750, easeOut, () => {
    grid.canvas.remove();
    try { sessionStorage.removeItem("jk-veil"); } catch (e) { /* sem storage */ }
  });
}

/* Ao clicar num link para outra página, os quadradinhos cobrem a tela */
function pageLinks() {
  let leaving = false;
  let grid = null;
  const blockScroll = (event) => { if (leaving) event.preventDefault(); };

  document.addEventListener("click", (event) => {
    const link = event.target.closest("a[href]");
    if (!link || leaving || event.defaultPrevented) return;
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    if (link.target === "_blank" || link.hasAttribute("download")) return;
    const url = new URL(link.href, location.href);
    if (url.origin !== location.origin || !/(\.html|\/)$/.test(url.pathname)) return;
    if (url.pathname === location.pathname && url.hash) return; // âncora na mesma página

    event.preventDefault();
    leaving = true;
    try { sessionStorage.setItem("jk-veil", "1"); } catch (e) { /* sem storage */ }
    // trava o scroll sem esconder a barra de rolagem
    ["wheel", "touchmove", "keydown"].forEach((type) => window.addEventListener(type, blockScroll, { passive: false }));
    grid = pixelGrid();
    grid.canvas.classList.add("is-leaving");
    prefetch(url.href);
    // acelera até cobrir e já troca de página, sem frear no fim
    tweenPixels(grid, true, 600, easeIn, () => { window.location.href = url.href; });
  });

  // começa a baixar a próxima página quando o mouse passa no link
  const prefetched = new Set();
  const prefetch = (href) => {
    if (prefetched.has(href)) return;
    prefetched.add(href);
    const hint = document.createElement("link");
    hint.rel = "prefetch";
    hint.href = href;
    document.head.appendChild(hint);
  };
  ["pointerover", "touchstart"].forEach((type) => document.addEventListener(type, (event) => {
    const link = event.target.closest && event.target.closest("a[href]");
    if (!link || link.target === "_blank") return;
    const url = new URL(link.href, location.href);
    if (url.origin === location.origin && /(\.html|\/)$/.test(url.pathname) && url.pathname !== location.pathname) prefetch(url.href);
  }, { passive: true }));

  // voltar pelo navegador (página guardada em cache): tira a cobertura
  window.addEventListener("pageshow", (event) => {
    if (!event.persisted) return;
    leaving = false;
    if (grid) grid.canvas.remove();
    grid = null;
    root.classList.remove("veil-on");
  });
}


pixelsIn();
pageLinks();
})();
