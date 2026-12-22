/* =====================================================
   Teacher Keoma — interações do site
   -----------------------------------------------------
   Tudo o que muda com frequência fica no objeto SITE:
   contatos, vagas e links dos cursos.
   ===================================================== */

const SITE = {
  whatsappNumber: "5531999999999", // só dígitos: 55 + DDD + número
  phoneDisplay: "(31) 99999-9999",
  email: "contato@joaokeoma.com.br",

  // Vagas das aulas ao vivo.
  // false = os botões de agendar mostram "Vagas esgotadas" e o botão
  //         da seção de aulas ao vivo vira "Quero entrar na lista".
  // true  = todos viram "Agendar aula" e abrem o WhatsApp.
  vagasAbertas: false,
  textoAgendar: "Agendar aula",
  textoEsgotado: "Vagas esgotadas",
  textoListaEspera: "Quero entrar na lista",

  // Links dos cursos e da área do aluno.
  // Enquanto estiverem vazios, os botões levam à página de cursos.
  links: {
    cursoIngles: "",
    presentPerfect: "",
    viagens: "",
    areaAluno: "",
  },
};

const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const root = document.documentElement;
let lenis = null;

/* ---------- Contatos ---------- */

function whatsappUrl(message) {
  const text = message || "Olá, Teacher! Vim pelo site.";
  return `https://wa.me/${SITE.whatsappNumber}?text=${encodeURIComponent(text)}`;
}

function openInNewTab(link) {
  link.target = "_blank";
  link.rel = "noopener noreferrer";
}

function setupContacts() {
  document.querySelectorAll("[data-whatsapp]").forEach((link) => {
    link.href = whatsappUrl(link.dataset.message);
    openInNewTab(link);
  });
  document.querySelectorAll("[data-email]").forEach((link) => {
    link.href = `mailto:${SITE.email}`;
    link.setAttribute("aria-label", `Enviar e-mail para ${SITE.email}`);
  });
  const phone = document.querySelector("#phone");
  if (phone) phone.placeholder = SITE.phoneDisplay;
}

/* ---------- Vagas: agendar ou esgotado ---------- */

function setupBooking() {
  document.querySelectorAll("[data-agendar]").forEach((el) => {
    const label = el.querySelector(".btn__label") || el;
    const waitlist = el.hasAttribute("data-waitlist");
    if (SITE.vagasAbertas) {
      el.classList.remove("is-sold");
      el.removeAttribute("aria-disabled");
      el.removeAttribute("role");
      el.href = whatsappUrl(el.dataset.messageOpen || el.dataset.message);
      openInNewTab(el);
      label.textContent = SITE.textoAgendar;
    } else if (waitlist) {
      el.href = whatsappUrl(el.dataset.message);
      openInNewTab(el);
      label.textContent = SITE.textoListaEspera;
    } else {
      el.classList.add("is-sold");
      el.removeAttribute("href");
      el.setAttribute("role", "link");
      el.setAttribute("aria-disabled", "true");
      el.title = "No momento a agenda das aulas ao vivo está lotada";
      label.textContent = SITE.textoEsgotado;
    }
  });
  document.querySelectorAll("[data-when-closed]").forEach((el) => { el.hidden = SITE.vagasAbertas; });
  document.querySelectorAll("[data-when-open]").forEach((el) => { el.hidden = !SITE.vagasAbertas; });
}

/* ---------- Links dos cursos e da área do aluno ---------- */

function setupLinks() {
  const onCourses = document.body.classList.contains("page-courses");
  document.querySelectorAll("[data-link]").forEach((link) => {
    const url = SITE.links[link.dataset.link];
    if (url) {
      link.href = url;
      openInNewTab(link);
    } else {
      // sem link ainda: leva para a página de cursos
      link.href = onCourses ? "#lista" : "cursos.html";
    }
  });
}

/* ---------- Cabeçalho ---------- */

function setupHeader() {
  const header = document.querySelector("#header");
  if (!header) return;
  const update = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* ---------- Menu mobile ---------- */

function setupMobileMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const menu = document.querySelector("#mobile-menu");
  if (!toggle || !menu) return;

  const setOpen = (open, returnFocus = true) => {
    toggle.setAttribute("aria-expanded", String(open));
    toggle.setAttribute("aria-label", open ? "Fechar menu" : "Abrir menu");
    menu.setAttribute("aria-hidden", String(!open));
    menu.classList.toggle("is-open", open);
    document.body.classList.toggle("no-scroll", open);
    if (lenis) open ? lenis.stop() : lenis.start();
    if (open) window.setTimeout(() => menu.querySelector("a")?.focus(), 150);
    else if (returnFocus) toggle.focus();
  };

  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  // Link para outra página: o menu fica aberto e a transição em quadradinhos
  // cobre tudo; a página seguinte já abre sem ele. Outros links fecham o menu.
  menu.querySelectorAll("a").forEach((a) => a.addEventListener("click", () => {
    const url = new URL(a.href, location.href);
    const otherPage = url.origin === location.origin && /(\.html|\/)$/.test(url.pathname)
      && !(url.pathname === location.pathname && url.hash) && a.target !== "_blank";
    if (!otherPage || prefersReducedMotion) setOpen(false, false);
  }));
  // voltar pelo navegador com a página guardada em cache: menu fechado
  window.addEventListener("pageshow", (event) => { if (event.persisted) setOpen(false, false); });

  document.addEventListener("keydown", (event) => {
    if (!menu.classList.contains("is-open")) return;
    if (event.key === "Escape") return setOpen(false);
    if (event.key !== "Tab") return;
    const items = [toggle, ...menu.querySelectorAll("a")];
    const first = items[0];
    const last = items[items.length - 1];
    if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last.focus(); }
    else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first.focus(); }
  });

  window.addEventListener("resize", () => {
    if (window.innerWidth > 860 && menu.classList.contains("is-open")) setOpen(false, false);
  });
}

/* ---------- Menu ativo ao rolar ---------- */

function setupScrollSpy() {
  const links = [...document.querySelectorAll('.desktop-nav a[href^="#"]')];
  const sections = links.map((l) => document.querySelector(l.getAttribute("href"))).filter(Boolean);
  if (!sections.length || !("IntersectionObserver" in window)) return;

  const spy = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      links.forEach((l) => l.classList.toggle("is-active", l.getAttribute("href") === `#${entry.target.id}`));
    });
  }, { rootMargin: "-45% 0px -50% 0px" });

  sections.forEach((s) => spy.observe(s));
}

/* ---------- FAQ: uma resposta aberta por vez ---------- */

function setupFaq() {
  const items = [...document.querySelectorAll(".faq__list details")];
  items.forEach((item) => item.addEventListener("toggle", () => {
    if (item.open) items.forEach((other) => { if (other !== item) other.open = false; });
  }));
}

/* ---------- Formulário → WhatsApp ---------- */

function setupForm() {
  const form = document.querySelector("#contact-form");
  const status = document.querySelector("#form-status");
  if (!form) return;

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    if (!form.reportValidity()) return;
    const data = new FormData(form);
    const get = (k) => String(data.get(k) || "").trim();
    const lines = [
      "Olá, Teacher! Vim pelo site.",
      "",
      `Meu nome é ${get("name")}.`,
      `Meu WhatsApp: ${get("phone")}.`,
      `Assunto: ${get("goal")}.`,
    ];
    if (get("message")) lines.push("", get("message"));
    if (status) status.textContent = "Abrindo o WhatsApp com sua mensagem...";
    const url = whatsappUrl(lines.join("\n"));
    if (!window.open(url, "_blank", "noopener,noreferrer")) window.location.href = url;
  });
  form.addEventListener("input", () => { if (status) status.textContent = ""; });
}

/* ---------- WhatsApp flutuante ---------- */

function setupFloatingButton() {
  const button = document.querySelector(".whatsapp-float");
  if (!button) return;
  const update = () => button.classList.toggle("is-visible", window.scrollY > 700);
  update();
  window.addEventListener("scroll", update, { passive: true });
}

/* ---------- Abas (formatos das aulas ao vivo) ---------- */

function setupTabs() {
  document.querySelectorAll("[data-tabs]").forEach((box) => {
    const tabs = [...box.querySelectorAll('[role="tab"]')];
    const select = (tab) => {
      tabs.forEach((t) => {
        const on = t === tab;
        t.setAttribute("aria-selected", String(on));
        t.tabIndex = on ? 0 : -1;
        box.querySelector("#" + t.getAttribute("aria-controls")).hidden = !on;
      });
    };
    tabs.forEach((tab, i) => {
      tab.addEventListener("click", () => select(tab));
      tab.addEventListener("keydown", (e) => {
        const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
        if (!dir) return;
        const next = tabs[(i + dir + tabs.length) % tabs.length];
        select(next);
        next.focus();
      });
    });
  });
}

/* ---------- Ano ---------- */

function setupYear() {
  const year = document.querySelector("#year");
  if (year) year.textContent = new Date().getFullYear();
}

/* =====================================================
   Movimento (GSAP). Sem GSAP ou com movimento reduzido,
   o site aparece completo e estático.
   ===================================================== */

function endIntro() {
  root.classList.remove("intro-on", "veil-on");
  try {
    sessionStorage.setItem("jk-intro", "1");
    sessionStorage.removeItem("jk-veil");
  } catch (e) { /* sem storage */ }
}

// funções que esperam a página ser revelada (ex.: animação do hero)
const revealHooks = [];
let revealing = false;
function onReveal(fn) { revealing ? revealHooks.push(fn) : fn(); }

const isDesktop = window.matchMedia("(min-width: 861px)").matches;

function setupMotion() {
  const gsap = window.gsap;
  const ScrollTrigger = window.ScrollTrigger;
  if (!gsap || !ScrollTrigger || prefersReducedMotion) {
    endIntro();
    return;
  }
  gsap.registerPlugin(ScrollTrigger);
  pageReveal(gsap);

  // Celular e tablet: página com rolagem normal, só com as animações de
  // entrada dos elementos. Os efeitos presos ao scroll (seção travada,
  // parallax, scroll suave, cards horizontais) ficam só no computador.
  if (isDesktop) {
    root.classList.add("has-motion");
    smoothScroll(gsap, ScrollTrigger);
    heroScroll(gsap);
    coursesScroll(gsap);
    aboutReveal(gsap);
  }
  arcRotate(gsap); // o texto em arco gira com o scroll também no celular
  heroIntro(gsap);
  stuckSection(gsap);
  innerMotion(gsap, ScrollTrigger);

  window.addEventListener("load", () => ScrollTrigger.refresh());
}

/* Scroll suave com inércia (Lenis): a página continua deslizando
   alguns instantes depois que você solta a rodinha do mouse */
function smoothScroll(gsap, ScrollTrigger) {
  if (!window.Lenis) return;
  lenis = new window.Lenis({ duration: 1.15, easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)) });
  lenis.on("scroll", ScrollTrigger.update);
  gsap.ticker.add((time) => lenis.raf(time * 1000));
  gsap.ticker.lagSmoothing(0);
  if (revealing) lenis.stop();

  // links internos (#metodo, #cursos...) também deslizam
  document.querySelectorAll('a[href^="#"]').forEach((link) => {
    link.addEventListener("click", (event) => {
      const id = link.getAttribute("href");
      if (id.length < 2) return;
      const target = document.querySelector(id);
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: -80 });
      history.replaceState(null, "", id);
    });
  });
  // chegando de outra página com âncora (sobre.html → index.html#cursos)
  if (location.hash && document.querySelector(location.hash)) {
    window.addEventListener("load", () => lenis.scrollTo(location.hash, { offset: -80, immediate: true }));
  }
}

/* ---------- Carregamento (primeira visita) ----------
   O ícone se preenche, vira uma janela e dá zoom até revelar a página. */
const veilSize = () => Math.hypot(window.innerWidth, window.innerHeight) * 14;

function pageReveal(gsap) {
  const loader = document.querySelector(".loader");
  const intro = root.classList.contains("intro-on");
  if (!loader || !intro) return endIntro();

  revealing = true;
  const veil = loader.querySelector(".loader__veil");
  const icon = loader.querySelector(".loader__icon");
  const fill = loader.querySelector(".loader__icon-fill");
  const labels = loader.querySelectorAll(".loader__label");
  const open = () => { revealing = false; revealHooks.splice(0).forEach((fn) => fn()); };

  const tl = gsap.timeline({
    onComplete: () => {
      endIntro();
      gsap.set(veil, { "--hole": "0px" });
      gsap.set([icon, fill, ...labels], { clearProps: "all" });
      if (lenis) lenis.start();
    },
  });

  tl.from(labels, { opacity: 0, y: 12, duration: 0.7, ease: "power3.out", stagger: 0.08 })
    .from(icon, { opacity: 0, scale: 0.92, duration: 0.7, ease: "power3.out" }, "<")
    .to(fill, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "power2.inOut" }, "-=0.2")
    // espera a página terminar de carregar antes de revelar
    .addPause("+=0.1", () => {
      if (document.readyState === "complete") setTimeout(() => tl.resume(), 0);
      else window.addEventListener("load", () => tl.resume(), { once: true });
    })
    .to(labels, { opacity: 0, duration: 0.4, ease: "power2.out" })
    .set(veil, { "--hole": () => icon.getBoundingClientRect().width + "px" }, "<")
    .to(icon, { opacity: 0, duration: 0.5, ease: "power2.out" }, "<")
    .add(open, "+=0.15")
    .to(veil, { "--hole": () => veilSize() + "px", duration: 1.5, ease: "expo.in" }, "<");
}

/* Hero da home: o nome se separa (TEACHER sobe, KEOMA desce) quando a página é revelada */
function heroIntro(gsap) {
  const hero = document.querySelector(".hero");
  if (!hero) return;

  const top = hero.querySelector(".hero__name--top");
  const bottom = hero.querySelector(".hero__name--bottom");
  const portrait = hero.querySelector(".arch");
  const fades = hero.querySelectorAll(".hero__copy > *, .bubble, .hero__icon");
  const tags = hero.querySelectorAll(".hero__tags .tag");

  // posição de partida: os dois nomes juntos no centro do hero
  const heroBox = hero.getBoundingClientRect();
  const centerY = heroBox.top + heroBox.height / 2;
  const tBox = top.getBoundingClientRect();
  const bBox = bottom.getBoundingClientRect();

  const tl = gsap.timeline({ paused: true, defaults: { ease: "expo.out" } });
  tl.from(top, { y: centerY - tBox.bottom, duration: 1.6 }, 0.2);
  tl.from(bottom, { y: centerY - bBox.top, duration: 1.6 }, "<");
  tl.from(portrait, { scale: 0.4, opacity: 0, transformOrigin: "50% 50%", duration: 1.4 }, "<0.25");
  tl.from(fades, { opacity: 0, y: 24, duration: 1, stagger: 0.06 }, "<0.3");
  tl.from(tags, { opacity: 0, y: 30, scale: 0.6, duration: 0.8, ease: "back.out(2)", stagger: 0.1, clearProps: "transform,opacity" }, "<0.2");
  tl.progress(0.0001).pause();
  onReveal(() => tl.play(0));
}

function heroScroll(gsap) {
  const hero = document.querySelector(".hero");
  if (!hero) return;
  const st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
  gsap.to(".hero__name--top", { xPercent: -12, ease: "none", scrollTrigger: st });
  gsap.to(".hero__name--bottom", { xPercent: 12, ease: "none", scrollTrigger: st });
  gsap.to(".hero__icon", { rotate: 8, scale: 1.15, ease: "none", scrollTrigger: st });
}

function stuckSection(gsap) {
  const stage = document.querySelector(".stuck__stage");
  if (!stage) return;
  gsap.from(".stuck__title > span", {
    yPercent: 60, opacity: 0, duration: 1.1, ease: "expo.out", stagger: 0.1,
    scrollTrigger: { trigger: stage, start: "top 80%", once: true },
  });
  if (isDesktop) stage.querySelectorAll(".float").forEach((el) => {
    const speed = parseFloat(el.dataset.speed) || 0;
    gsap.fromTo(el, { y: speed * -300 }, {
      y: speed * 300, ease: "none",
      scrollTrigger: { trigger: stage, start: "top bottom", end: "bottom top", scrub: true },
    });
  });
  gsap.from(".pain", {
    y: 60, opacity: 0, duration: 1, ease: "expo.out", stagger: 0.1,
    scrollTrigger: { trigger: ".pains", start: "top 85%", once: true },
  });
}

/* Cursos: a seção trava e os cards andam da direita para a esquerda
   conforme o scroll. No fim aparece a área do aluno e a página segue. */
function coursesScroll(gsap) {
  const section = document.querySelector(".courses");
  const track = document.querySelector("#courses-track");
  if (!section || !track) return;
  const distance = () => Math.max(0, track.scrollWidth - window.innerWidth);
  gsap.to(track, {
    x: () => -distance(), ease: "none",
    scrollTrigger: {
      trigger: section, start: "bottom bottom", end: () => "+=" + distance(),
      pin: true, scrub: 0.8, invalidateOnRefresh: true, anticipatePin: 1,
    },
  });
}

function arcRotate(gsap) {
  const svg = document.querySelector(".arc__svg");
  if (!svg) return;
  // gira meia volta: a frase inteira passa pelo topo do arco
  gsap.fromTo(svg, { rotate: 30 }, {
    rotate: -150, ease: "none", transformOrigin: "50% 50%",
    scrollTrigger: { trigger: ".arc", start: "top bottom", end: "bottom top", scrub: true },
  });
}

/* Página Sobre: o ícone azul vira a foto do Teacher, com o nome nos lados */
function aboutReveal(gsap) {
  const section = document.querySelector(".about-hero");
  if (!section) return;
  const tl = gsap.timeline({
    defaults: { ease: "none" },
    scrollTrigger: { trigger: section, start: "top top", end: "bottom bottom", scrub: 0.6 },
  });
  tl.to(".about-hero__kicker, .about-hero__hint", { opacity: 0, duration: 0.15 }, 0)
    .to(".about-hero__icon", { scale: 1.45, opacity: 0.12, duration: 0.6 }, 0)
    .fromTo(".about-hero__photo", { clipPath: "inset(100% 0% 0% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 0.55 }, 0.2)
    .fromTo(".about-hero__name--left", { xPercent: -40, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.45 }, 0.45)
    .fromTo(".about-hero__name--right", { xPercent: 40, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.45 }, 0.45)
    .to({}, { duration: 0.15 });
}

/* ---------- Entrada dos elementos ao rolar (todas as páginas) ----------
   Títulos sobem palavra por palavra, textos e cards entram em sequência
   e alguns elementos seguem o scroll (parallax), como na home. */
function splitWords(el) {
  if (el.dataset.split) return el.querySelectorAll(".w > span");
  el.dataset.split = "1";
  const walk = (node) => {
    [...node.childNodes].forEach((child) => {
      if (child.nodeType === 3) {
        const parts = child.textContent.split(/(\s+)/);
        const frag = document.createDocumentFragment();
        parts.forEach((part) => {
          if (!part) return;
          if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
          const outer = document.createElement("span");
          const inner = document.createElement("span");
          outer.className = "w";
          inner.textContent = part;
          outer.appendChild(inner);
          frag.appendChild(outer);
        });
        child.replaceWith(frag);
      } else if (child.nodeType === 1 && child.tagName !== "BR" && child.tagName !== "svg") {
        walk(child);
      }
    });
  };
  walk(el);
  return el.querySelectorAll(".w > span");
}

function innerMotion(gsap, ScrollTrigger) {
  const main = document.querySelector("main");
  if (!main) return;
  const clear = { clearProps: "transform,opacity" };

  // topo da página: entra quando a página é revelada e se afasta no scroll
  const hero = document.querySelector(".page-hero");
  if (hero) {
    const title = hero.querySelector("h1");
    const words = splitWords(title);
    const others = hero.querySelectorAll(".page-hero__kicker, .page-hero__lead, .page-hero__actions > *, .page-hero__facts > *");
    gsap.set(words, { yPercent: 110 });
    gsap.set(others, { y: 30, opacity: 0 });
    onReveal(() => {
      gsap.to(words, { yPercent: 0, duration: 1.2, ease: "expo.out", stagger: 0.05, delay: 0.15 });
      gsap.to(others, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.08, delay: 0.35 });
    });
    const st = { trigger: hero, start: "top top", end: "bottom top", scrub: true };
    if (isDesktop) gsap.to(hero.querySelector(".container"), { y: 120, opacity: 0.2, ease: "none", scrollTrigger: st });
    const icon = hero.querySelector(".page-hero__icon");
    if (icon && isDesktop) gsap.to(icon, { rotate: 12, scale: 1.2, yPercent: 15, ease: "none", scrollTrigger: st });
  }

  // títulos das seções: palavras sobem de dentro de uma máscara ao aparecer
  main.querySelectorAll("section:not(.page-hero):not(.about-hero):not(.hero):not(.stuck) h2, .quote p").forEach((h) => {
    if (h.hidden) return;
    const words = splitWords(h);
    gsap.from(words, {
      yPercent: 110, duration: 1.1, ease: "expo.out", stagger: 0.04,
      scrollTrigger: { trigger: h, start: "top 88%", once: true },
    });
    // só a frase grande da página Sobre acompanha o scroll; nos outros títulos
    // isso desalinharia o título do texto ao lado
    if (h.closest(".quote") && isDesktop) {
      gsap.fromTo(h, { y: 50 }, {
        y: -50, ease: "none",
        scrollTrigger: { trigger: h, start: "top bottom", end: "bottom top", scrub: true },
      });
    }
  });

  // textos de apoio e cards: entram em sequência ao aparecer
  const items = [
    ".section-title > p", ".picker__grid > div > p", ".soon__grid p",
    ".inside__intro > p", ".faq__intro p", ".about-story__text p", ".about-cta > .container > p",
    ".course", ".hybrid__card", ".hybrid__note", ".profiles__grid article", ".picker__list li", ".steps__list li", ".soon__actions",
    ".fit__col h3", ".fit__col li", ".journey__list li", ".inside__items article", ".tabs",
    ".focus__note", ".compare__card", ".compare__same li", ".waitband__steps li", ".waitband .btn",
    ".waitband__note", ".faq__list details", ".belief", ".about-cta__actions",
    // página inicial
    ".stack__card", ".courses .course", ".courses__more", ".courses__hint", ".live__facts p", ".live__more",
    ".waitlist", ".live__note", ".arc__photo", ".arc__inner > p", ".arc__inner > .btn", ".contact__copy > *", ".contact-form",
  ].join(", ");
  const targets = [...main.querySelectorAll(items)].filter((el) => !el.closest(".page-hero, .about-hero"));
  gsap.set(targets, { y: 70, opacity: 0 });
  ScrollTrigger.batch(targets, {
    start: "top 90%", once: true,
    onEnter: (batch) => gsap.to(batch, { y: 0, opacity: 1, duration: 1, ease: "expo.out", stagger: 0.09, onComplete: () => gsap.set(batch, clear) }),
  });

  // o relógio gira de leve com o scroll (sem sair do lugar, para não desalinhar)
  const clock = main.querySelector(".inside__clock");
  if (clock && isDesktop) gsap.fromTo(clock, { rotate: -8 }, { rotate: 8, ease: "none", scrollTrigger: { trigger: ".inside", start: "top bottom", end: "bottom top", scrub: true } });
}

/* ---------- Início ---------- */


document.addEventListener("DOMContentLoaded", () => {
  setupContacts();
  setupBooking();
  setupLinks();
  setupHeader();
  setupMobileMenu();
  setupScrollSpy();
  setupFaq();
  setupForm();
  setupFloatingButton();
  setupTabs();
  setupYear();
});

// GSAP chega por CDN com defer; espera tudo carregar antes de animar
window.addEventListener("DOMContentLoaded", () => {
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(setupMotion);
  else setupMotion();
});
