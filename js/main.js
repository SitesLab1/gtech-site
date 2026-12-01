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
  stopTimes: [0, 6.4, 10.7, 14.7, 20.9],
  frames: 503, fps: 24, framesPath: "assets/frames/",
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

  /* ---------- 3D: ao rolar até uma etapa, a animação corre sozinha até o ponto dela ---------- */
  // Sequência de quadros desenhada num canvas: sem decodificador de vídeo, ida e volta iguais.
  const scrolly = document.getElementById("como-funciona");
  const canvas = document.getElementById("canvas-3d");
  if (scrolly && canvas) {
    const steps = Array.from(scrolly.querySelectorAll(".step"));
    const intro = scrolly.querySelector(".scrolly-intro");
    const wide = window.matchMedia("(min-width: 901px)");
    const live = wide.matches && !saveData && "createImageBitmap" in window;
    const stops = CONFIG.stopTimes;
    const FRAMES = CONFIG.frames, FPS = CONFIG.fps, AHEAD = 18, BEHIND = 6;

    const markStep = function (i) {
      steps.forEach(function (el, n) { el.classList.toggle("is-active", n === i - 1); });
      if (intro) intro.style.opacity = i === 0 ? "1" : "0.55";
      scrolly.style.setProperty("--p", (i / (stops.length - 1)).toFixed(3));
    };

    if (!live) {
      steps.forEach(function (el) { el.classList.add("is-active"); });
    } else {
      scrolly.classList.add("scrolly--live");
      const ctx = canvas.getContext("2d", { alpha: false });
      const blobs = new Array(FRAMES);   // arquivos já baixados (comprimidos)
      const bitmaps = new Map();         // quadros decodificados perto da posição atual
      let loaded = 0, loading = false;
      let pos = 0, target = 0, raf = 0, last = 0, drawn = -1;

      const name = function (i) { return CONFIG.framesPath + "f" + String(i + 1).padStart(3, "0") + ".webp"; };

      // baixa em ordem, 6 por vez; guarda só o arquivo comprimido
      const loadFrames = function () {
        if (loading) return;
        loading = true;
        let next = 0;
        const worker = function () {
          if (next >= FRAMES) return;
          const i = next++;
          fetch(name(i)).then(function (r) { if (!r.ok) throw 0; return r.blob(); })
            .then(function (b) { blobs[i] = b; loaded++; if (loaded === 1 || i === Math.round(pos * FPS)) draw(); })
            .catch(function () {})
            .then(worker);
        };
        for (let k = 0; k < 6; k++) worker();
      };

      // decodifica sob demanda uma janela de quadros ao redor da posição
      const want = function (center, dir) {
        const from = center - (dir > 0 ? BEHIND : AHEAD), to = center + (dir > 0 ? AHEAD : BEHIND);
        bitmaps.forEach(function (bm, i) {
          if (i < from - 4 || i > to + 4) { bitmaps.delete(i); bm.then(function (b) { b.close(); }); }
        });
        for (let i = Math.max(0, from); i <= Math.min(FRAMES - 1, to); i++) {
          if (blobs[i] && !bitmaps.has(i)) bitmaps.set(i, createImageBitmap(blobs[i]));
        }
      };

      const draw = function () {
        const i = clamp(Math.round(pos * FPS), 0, FRAMES - 1);
        if (i === drawn) return;
        const bm = bitmaps.get(i);
        if (!bm) { want(i, 1); const b2 = bitmaps.get(i); if (b2) b2.then(draw).catch(function () {}); return; }
        bm.then(function (b) {
          if (Math.round(pos * FPS) !== i && drawn !== -1 && raf) return;   // já passou desse quadro
          ctx.drawImage(b, 0, 0, canvas.width, canvas.height);
          drawn = i;
          canvas.classList.add("is-on");
        }).catch(function () {});
      };

      // quanto do vídeo já pode ser mostrado (primeiro quadro que ainda falta)
      const ready = function () { let i = 0; while (i < FRAMES && blobs[i]) i++; return i / FPS; };

      const tick = function (now) {
        raf = 0;
        const dt = Math.min(0.05, (now - last) / 1000 || 0.016);
        last = now;
        const goal = Math.min(target, ready() - 1 / FPS);
        const remaining = goal - pos;
        const dir = remaining >= 0 ? 1 : -1;
        if (Math.abs(remaining) < 0.045) {
          pos = goal;
          draw();
          if (goal < target) raf = requestAnimationFrame(tick);   // espera o resto baixar
          return;
        }
        // velocidade: 1,4x, freando só no último meio segundo e nunca abaixo de 0,85x
        // (a 24 quadros por segundo, ir mais devagar que isso parece travar)
        const speed = clamp(Math.abs(remaining) * 2.2, 0.85, 1.4);
        pos += dir * speed * dt;
        if ((dir > 0 && pos > goal) || (dir < 0 && pos < goal)) pos = goal;
        want(Math.round(pos * FPS), dir);
        draw();
        raf = requestAnimationFrame(tick);
      };

      const go = function (i) {
        target = stops[i];
        markStep(i);
        loadFrames();
        if (reduceMotion) { pos = Math.min(target, ready()); want(Math.round(pos * FPS), 1); draw(); return; }
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(tick); }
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
          if (entries[0].isIntersecting) loadFrames();
        }, { rootMargin: "900px 0px" }).observe(scrolly);
      } else { loadFrames(); }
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
