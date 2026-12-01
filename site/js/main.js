/* GTECH — comportamento da página (JavaScript puro, sem bibliotecas). */

/* =====================================================================
   CONFIG — edite aqui os textos e dados que mudam com o tempo.
   ===================================================================== */
const CONFIG = {
  // WhatsApp: só números, com país e DDD (confirmado pelo cliente).
  whatsapp: "5571992360000",
  whatsappMessage: "Olá! Vim pelo site da GTECH e gostaria de saber mais sobre o monitoramento de câmara fria.",
  // Destino do botão "Área do cliente".
  portalUrl: "https://gtech.net.br/portal.html",
  // Pontos do vídeo 3D (segundos) onde cada etapa "chega": visão geral, sensor, controlador, painel, alerta.
  stopTimes: [0, 6.4, 11.4, 15.4, 19.8],
  // Cenários do simulador (valores de exemplo, não são dados reais).
  simulator: {
    normal: {
      chip: "Normal", temp: "−18,0", say: "Tudo dentro do esperado.",
      eq: [["Operando", ""], ["Operando", ""], ["Fechada", ""]],
      line: "M0 28 L20 26 L40 29 L60 27 L80 28 L100 26 L120 28 L140 27 L160 28 L180 26 L200 27",
      toast: null,
    },
    atencao: {
      chip: "Atenção", temp: "−14,2", say: "A temperatura passou do ajuste. Vale conferir.",
      eq: [["Operando", ""], ["Operando", ""], ["Aberta", "is-warn"]],
      line: "M0 30 L20 29 L40 30 L60 27 L80 24 L100 20 L120 17 L140 14 L160 13 L180 12 L200 11",
      toast: ["Atenção", "Câmara 02 acima do ajuste."],
    },
    falha: {
      chip: "Falha", temp: "−5,1", say: "Equipamento parado. É preciso agir agora.",
      eq: [["Operando", ""], ["Parado", "is-bad"], ["Fechada", ""]],
      line: "M0 30 L20 28 L40 24 L60 18 L80 12 L100 8 L120 6 L140 5 L160 5 L180 4 L200 4",
      toast: ["Alerta", "Câmara 02 sem refrigeração."],
    },
  },
};

(function () {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js");
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const saveData = !!(navigator.connection && navigator.connection.saveData);
  const clamp = function (x, a, b) { return Math.min(b, Math.max(a, x)); };

  /* ---------- links de WhatsApp e Área do cliente ---------- */
  const waUrl = "https://wa.me/" + CONFIG.whatsapp + "?text=" + encodeURIComponent(CONFIG.whatsappMessage);
  document.querySelectorAll("[data-whatsapp]").forEach(function (a) {
    a.href = waUrl;
    a.target = "_blank";
  });
  document.querySelectorAll("[data-portal]").forEach(function (a) {
    a.href = CONFIG.portalUrl;
    a.target = "_blank";
  });

  /* ---------- cabeçalho e menu ---------- */
  const header = document.querySelector(".site-header");
  const menu = document.getElementById("menu");
  const toggle = document.querySelector(".menu-toggle");
  function onHeader() { header.classList.toggle("is-solid", window.scrollY > 24); }
  onHeader();
  window.addEventListener("scroll", onHeader, { passive: true });

  function setMenu(open) {
    menu.classList.toggle("is-open", open);
    toggle.setAttribute("aria-expanded", String(open));
    toggle.querySelector(".visually-hidden").textContent = open ? "Fechar menu" : "Abrir menu";
  }
  toggle.addEventListener("click", function () { setMenu(toggle.getAttribute("aria-expanded") !== "true"); });
  menu.addEventListener("click", function (e) { if (e.target.closest("a")) setMenu(false); });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") { setMenu(false); toggle.focus(); }
  });

  /* ---------- fotos abrem uma vez ao entrar na tela (único efeito de entrada) ---------- */
  // A duração acompanha a velocidade do scroll: devagar = animação cheia, rápido = curta.
  const medias = document.querySelectorAll(".media");
  if (reduceMotion || !("IntersectionObserver" in window)) {
    medias.forEach(function (el) { el.classList.add("is-in"); });
  } else {
    let lastY = window.scrollY, lastT = performance.now(), speed = 0; // px por ms
    window.addEventListener("scroll", function () {
      const now = performance.now();
      const dt = Math.max(1, now - lastT);
      const v = Math.abs(window.scrollY - lastY) / dt;
      speed = speed * 0.5 + v * 0.5;
      lastY = window.scrollY; lastT = now;
    }, { passive: true });

    // Observa o contêiner (figure), não a foto: um elemento totalmente recortado não conta como visível.
    const io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        const m = en.target.querySelector(".media");
        // até ~2 px/ms (rolagem normal) a animação fica cheia; só encurta de verdade em scroll muito rápido
        const d = clamp(1.1 - Math.max(0, speed - 2) * 0.22, 0.45, 1.1);
        m.style.setProperty("--reveal", d.toFixed(2) + "s");
        m.classList.add("is-in");
        io.unobserve(en.target);
      });
    }, { rootMargin: "0px 0px 6% 0px", threshold: 0.05 });
    medias.forEach(function (el) { io.observe(el.parentElement); });
  }

  /* ---------- parallax do hero ---------- */
  const hero = document.querySelector(".hero");
  if (hero && !reduceMotion) {
    let ticking = false;
    const update = function () {
      const h = hero.offsetHeight || 1;
      hero.style.setProperty("--hero-p", clamp(window.scrollY / h, 0, 1).toFixed(4));
      ticking = false;
    };
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    update();
  }

  /* ---------- comparador antes/depois ---------- */
  const compare = document.getElementById("comparador");
  if (compare) {
    const range = document.getElementById("comparador-range");
    const setPos = function (v) { compare.style.setProperty("--pos", v + "%"); };
    range.addEventListener("input", function () { setPos(range.value); });
    if (!reduceMotion && "IntersectionObserver" in window) {
      const sweep = new IntersectionObserver(function (entries) {
        if (!entries[0].isIntersecting) return;
        sweep.disconnect();
        const t0 = performance.now();
        const frame = function (now) {
          const k = Math.min(1, (now - t0) / 2400);
          const v = 50 + Math.sin(k * Math.PI * 2) * 32 * (1 - k * 0.55);
          setPos(v.toFixed(2));
          range.value = Math.round(v);
          if (k < 1) requestAnimationFrame(frame); else { setPos(50); range.value = 50; }
        };
        requestAnimationFrame(frame);
      }, { threshold: 0.6 });
      sweep.observe(compare);
    }
  }

  /* ---------- 3D: ao rolar até uma etapa, o vídeo toca sozinho até o ponto dela ---------- */
  // O vídeo toca de verdade (decodificação normal, sem saltos), o que é leve e fluido.
  // Para avançar usa o vídeo normal; para voltar usa uma cópia invertida do mesmo vídeo.
  const scrolly = document.getElementById("como-funciona");
  const video = document.getElementById("video-3d");
  const videoRev = document.getElementById("video-3d-rev");
  if (scrolly && video && videoRev) {
    const steps = Array.from(scrolly.querySelectorAll(".step"));
    const intro = scrolly.querySelector(".scrolly-intro");
    const wide = window.matchMedia("(min-width: 901px)");
    const live = wide.matches && !saveData;
    const stops = CONFIG.stopTimes;

    const markStep = function (i) {
      steps.forEach(function (el, n) { el.classList.toggle("is-active", n === i - 1); });
      if (intro) intro.style.opacity = i === 0 ? "1" : "0.55";
      scrolly.style.setProperty("--p", (i / (stops.length - 1)).toFixed(3));
    };

    if (!live) {
      steps.forEach(function (el) { el.classList.add("is-active"); });
    } else {
      scrolly.classList.add("scrolly--live");

      let dur = 20;           // duração total do vídeo
      let pos = 0;            // posição atual (segundos, na linha do tempo normal)
      let target = 0;
      let active = video;     // vídeo que está aparecendo
      let loading = false, raf = 0;

      const loadVideos = function () {
        if (loading) return;
        loading = true;
        [video, videoRev].forEach(function (el) {
          const url = el.querySelector("source").getAttribute("src");
          fetch(url).then(function (r) {
            if (!r.ok) throw new Error("falha");
            return r.blob();
          }).then(function (b) {
            el.src = URL.createObjectURL(b);
            el.load();
            el.addEventListener("loadedmetadata", function () {
              if (el === video) dur = el.duration || dur;
            }, { once: true });
          }).catch(function () { /* mantém o <source> normal */ });
        });
      };

      const show = function (el) {
        if (active === el) return;
        active.pause();
        active.classList.remove("is-on");
        el.classList.add("is-on");
        active = el;
      };
      video.classList.add("is-on");

      // coloca o vídeo certo na posição certa (o invertido anda ao contrário)
      const place = function (el, t) {
        const want = el === video ? t : dur - t;
        if (Math.abs(el.currentTime - want) > 0.05) el.currentTime = want;
      };

      const tick = function () {
        raf = 0;
        const remaining = target - pos;
        const dir = remaining >= 0 ? 1 : -1;
        const el = dir > 0 ? video : videoRev;
        if (Math.abs(remaining) < 0.04) {
          active.pause();
          pos = target;
          return;
        }
        if (active !== el) { place(el, pos); show(el); }
        // desacelera perto do ponto de parada (suave), sem saltar quadros
        el.playbackRate = clamp(Math.abs(remaining) * 1.1, 0.35, 1.5); // até 1,5x: decodifica pouco, é leve em PC fraco
        if (el.paused) { const pr = el.play(); if (pr && pr.catch) pr.catch(function () {}); }
        pos = el === video ? el.currentTime : dur - el.currentTime;
        if ((dir > 0 && pos >= target) || (dir < 0 && pos <= target)) { el.pause(); pos = target; return; }
        raf = requestAnimationFrame(tick);
      };
      const go = function (i) {
        target = stops[i];
        markStep(i);
        if (reduceMotion) { place(video, target); show(video); pos = target; return; }
        if (!raf) raf = requestAnimationFrame(tick);
      };

      let current = 0;
      const stopFromScroll = function () {
        const rect = scrolly.getBoundingClientRect();
        const total = scrolly.offsetHeight - window.innerHeight;
        const p = clamp(-rect.top / (total || 1), 0, 1);
        return clamp(Math.round(p * (stops.length - 1)), 0, stops.length - 1);
      };
      let ticking = false;
      window.addEventListener("scroll", function () {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(function () {
          ticking = false;
          const i = stopFromScroll();
          if (i !== current) { current = i; go(i); }
        });
      }, { passive: true });

      if ("IntersectionObserver" in window) {
        new IntersectionObserver(function (entries) {
          if (entries[0].isIntersecting) loadVideos();
        }, { rootMargin: "900px 0px" }).observe(scrolly);
      } else { loadVideos(); }
      markStep(0);

      wide.addEventListener("change", function () { if (!wide.matches) window.location.reload(); });
    }
  }

  /* ---------- simulador ---------- */
  const phone = document.getElementById("sim-phone");
  if (phone) {
    const btns = Array.from(document.querySelectorAll(".sim-tab"));
    const chip = document.getElementById("sim-chip-text");
    const temp = document.getElementById("sim-temp");
    const say = document.getElementById("sim-say");
    const line = document.getElementById("sim-line");
    const toast = document.getElementById("sim-toast");
    const eq = [document.getElementById("sim-eq1"), document.getElementById("sim-eq2"), document.getElementById("sim-eq3")];
    let toastTimer = null;

    const apply = function (key) {
      const s = CONFIG.simulator[key];
      phone.dataset.state = key;
      chip.textContent = s.chip;
      temp.textContent = s.temp;
      say.textContent = s.say;
      line.setAttribute("d", s.line);
      eq.forEach(function (el, i) {
        el.textContent = s.eq[i][0];
        el.className = s.eq[i][1];
      });
      btns.forEach(function (b) {
        const on = b.dataset.state === key;
        b.classList.toggle("is-active", on);
        b.setAttribute("aria-checked", String(on));
      });
      toast.classList.remove("is-show");
      clearTimeout(toastTimer);
      if (s.toast) {
        toast.textContent = "";
        const strong = document.createElement("strong");
        strong.textContent = s.toast[0];
        toast.appendChild(strong);
        toast.appendChild(document.createTextNode(s.toast[1]));
        toastTimer = setTimeout(function () { toast.classList.add("is-show"); }, reduceMotion ? 0 : 450);
      }
    };
    btns.forEach(function (b) { b.addEventListener("click", function () { apply(b.dataset.state); }); });
    // setas do teclado entre os cenários
    btns.forEach(function (b, i) {
      b.addEventListener("keydown", function (e) {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        e.preventDefault();
        const n = btns[(i + (e.key === "ArrowRight" ? 1 : btns.length - 1)) % btns.length];
        n.focus(); apply(n.dataset.state);
      });
    });
  }
})();
