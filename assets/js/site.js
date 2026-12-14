/* Commit landing page — scroll story driven by Motion (the library formerly called Framer Motion),
   vendored at assets/vendor/motion-14.10.0.min.js and exposed as window.Motion. */

/* The waitlist sign-up link (form or page). Paste it here once it exists. */
const WAITLIST_URL = "https://form.typeform.com/to/NHy8tqxy";

(() => {
  const { scroll, springValue, motionValue, inView, animate, clamp, mix } = window.Motion;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  /* ─── static bits ───────────────────────────────────────────────────── */
  const TAB_ICONS = {
    Today: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M12 3 3 10.2V21h6.5v-6h5v6H21V10.2Z"/></svg>',
    Training: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M3 9h2V7h2v10H5v-2H3Zm4 2h10v2H7Zm10-4h2v2h2v6h-2v2h-2Z"/></svg>',
    Plan: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M7 2h2v2h6V2h2v2h2.5A1.5 1.5 0 0 1 21 5.5v14a1.5 1.5 0 0 1-1.5 1.5h-15A1.5 1.5 0 0 1 3 19.5v-14A1.5 1.5 0 0 1 4.5 4H7Zm-2 7v10h14V9Z"/></svg>',
    Stats: '<svg viewBox="0 0 24 24" width="22" height="22"><path d="M4 20V10h3v10Zm6.5 0V4h3v16ZM17 20v-7h3v7Z"/></svg>',
  };
  $$(".tabbar").forEach((bar) => {
    const on = +bar.dataset.tab;
    bar.innerHTML = Object.keys(TAB_ICONS)
      .map((k, i) => `<span class="tab${i === on ? " on" : ""}">${TAB_ICONS[k]}<span>${k}</span></span>`)
      .join("");
  });

  const tf = $("#waitlistLink");
  if (WAITLIST_URL) {
    tf.href = WAITLIST_URL;
    tf.target = "_blank";
    tf.rel = "noopener";
  } else {
    tf.addEventListener("click", (e) => e.preventDefault());
    tf.title = "Waitlist opening soon";
  }

  /* ─── cycle phases (copy from the app's PHASE_INFO) ─────────────────── */
  const PHASES = {
    men: { name: "Menstrual", label: "Bleed", color: "#C44E80", title: "Gentle Flow & Stretch", meta: "Recovery · 20 min" },
    fol: { name: "Follicular", label: "Rise", color: "#FFB088", title: "The Peaceful Power Practice", meta: "Yoga · 13 min" },
    ovu: { name: "Ovulatory", label: "Peak", color: "#F0DDC2", title: "Full-Body Sweat Surge", meta: "Cardio · 25 min" },
    lut: { name: "Luteal", label: "Wind-down", color: "#C9B6E8", title: "Pilates & Mobility", meta: "Mobility · 30 min" },
  };
  const phaseOfCycleDay = (c) => (c <= 5 ? "men" : c <= 13 ? "fol" : c <= 16 ? "ovu" : "lut");
  const cycleDayOn = (decDay) => ((decDay + 8) % 28) + 1;   // Dec 1 is day 10 of her cycle
  const wkDaysEl = $("#wkDays");
  const dotsFor = (n) => [0, 1, 2].map((k) => `<b class="${(n * 7 + k * 3) % 5 < 2 ? "f" : ""}"></b>`).join("");
  /* a different session for each day of December, matched to her phase that day */
  const WORKOUTS = [
    ["Lower Body Power", "Strength · 35 min"],            // Dec 1  follicular
    ["The Peaceful Power Practice", "Yoga · 13 min"],
    ["Glutes & Hamstrings Builder", "Strength · 30 min"],
    ["Flexible Hips, Strong Strides", "Mobility · 13 min"],
    ["Full-Body Sweat Surge", "Cardio · 25 min"],          // Dec 5  ovulatory
    ["Upper Body Strength", "Strength · 32 min"],
    ["HIIT Sprint Ladder", "Cardio · 20 min"],
    ["Back & Core Strength", "Strength · 30 min"],         // Dec 8  luteal
    ["Pilates & Mobility", "Mobility · 30 min"],
    ["Core Pilates", "Pilates · 22 min"],
    ["Steady Incline Walk", "Cardio · 30 min"],
    ["Slow Flow Yoga", "Yoga · 20 min"],
    ["Full Body Stretch", "Recovery · 15 min"],
    ["Low Impact Toning", "Strength · 25 min"],
    ["Active Rest Day", "Walk · 20 min"],
    ["Breath & Balance", "Yoga · 15 min"],
    ["Hip Opener Flow", "Mobility · 18 min"],
    ["Restorative Yoga", "Recovery · 20 min"],
    ["Evening Wind-Down Stretch", "Recovery · 15 min"],
    ["Gentle Flow & Stretch", "Recovery · 20 min"],        // Dec 20 menstrual
    ["Easy Walk & Breathe", "Walk · 20 min"],
    ["Yin Yoga for Cramps", "Yoga · 15 min"],
    ["Light Mobility Reset", "Mobility · 12 min"],
    ["Soft Core Pilates", "Pilates · 15 min"],
  ];
  let shownDay = null;
  let renderedWeek = null;
  function renderWeek(decDay) {
    const start = decDay - ((new Date(2026, 11, decDay).getDay() + 6) % 7);   // Monday
    if (start !== renderedWeek) {
      renderedWeek = start;
      let html = "";
      for (let i = 0; i < 7; i++) {
        const d = new Date(2026, 11, start + i);
        html += `<span class="wk-day" data-dd="${start + i}">${d.getDate()}<i>${dotsFor(start + i)}</i></span>`;
      }
      wkDaysEl.innerHTML = html;
    }
    $$(".wk-day", wkDaysEl).forEach((el) => el.classList.toggle("sel", +el.dataset.dd === decDay));
  }

  /* estrogen curve lookup: x → y on the drawn path */
  const estro = $("#estro");
  const estroLUT = [];
  {
    const len = estro.getTotalLength();
    for (let i = 0; i <= 200; i++) {
      const pt = estro.getPointAtLength((len * i) / 200);
      estroLUT.push([pt.x, pt.y]);
    }
  }
  const estroY = (x) => {
    for (let i = 1; i < estroLUT.length; i++) {
      if (estroLUT[i][0] >= x) {
        const [x0, y0] = estroLUT[i - 1], [x1, y1] = estroLUT[i];
        return mix(y0, y1, (x - x0) / (x1 - x0 || 1));
      }
    }
    return estroLUT[estroLUT.length - 1][1];
  };

  /* ─── elements ──────────────────────────────────────────────────────── */
  const story = $("#story");
  const nav = $("#nav");
  const comp = $("#comp");
  const holder = $("#holder");
  const character = $("#character");
  const phone = $("#phone");
  const sky = $("#sky");
  const night = $("#night");
  const heroCopy = $("#heroCopy");
  const hint = $("#scrollHint");
  const screens = $$(".screen");
  const captions = $$(".caption");
  const captionsWrap = $("#features");
  const dots = $$("#stepDots i");
  const dotsWrap = $("#stepDots");

  const sheet = $("#sheet");
  const sliders = $$("[data-slider]");
  const chips = $$("[data-chip]");
  const notes = $$("[data-note]");
  const gauges = $$("[data-gauge]");
  const carousel = $("#carousel");
  const rooms = $$("[data-room]");
  const wkDots = $$("#wkDots span");

  /* ─── geometry ──────────────────────────────────────────────────────── */
  const PHONE_H = 876, PHONE_W = 417;
  const PHOTO = { w: 1440, h: 1236 };    // hero photo, in its own pixels
  const R0 = 252 / PHONE_H;              // the phone in the photo is ~252px tall
  const RX0 = 115.5 / PHONE_W;             // ...and ~116px wide (seen slightly side-on)
  const PC = { x: 1005, y: 356 };        // ...and centred here
  const TILT = 2.4;                      // ...and leans this many degrees clockwise
  let G = {};

  function layout() {
    const vw = window.innerWidth, vh = window.innerHeight;
    const mobile = vw < 820;
    let s0, p0, hF, p1;
    if (mobile) {
      s0 = (vh * 0.72) / PHOTO.h;
      const left = vw / 2 - 862 * s0, top = vh - PHOTO.h * s0;
      p0 = { x: left + PC.x * s0, y: top + PC.y * s0 };
      hF = Math.min(vh * 0.6, (vw * 0.82) / (PHONE_W / PHONE_H));
      p1 = { x: vw / 2, y: 64 + hF / 2 };
    } else {
      s0 = Math.max(vh / PHOTO.h, (vw * 0.62) / PHOTO.w);
      let left = vw * 0.6 - (PHOTO.w / 2) * s0;
      const top = (vh - PHOTO.h * s0) / 2;
      // on tall, narrow windows keep the phone fully inside the right edge
      left -= Math.max(0, left + (PC.x + 75) * s0 - (vw - 24));
      p0 = { x: left + PC.x * s0, y: top + PC.y * s0 };
      hF = Math.min(vh * 0.84, 780);
      p1 = { x: vw * (vw > 1200 ? 0.66 : 0.68), y: vh * 0.52 };
    }
    const s1 = hF / (PHONE_H * R0);
    G = { vw, vh, mobile, s0, s1, p0, p1 };
    night.style.setProperty("--glow-x", `${(p1.x / vw) * 100}%`);
  }

  /* ─── helpers ───────────────────────────────────────────────────────── */
  const prog = (v, a, b) => clamp(0, 1, (v - a) / (b - a));
  const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const easeOut = (t) => 1 - Math.pow(1 - t, 3);
  const band = (f, a, b, fade) => Math.min(prog(f, a - fade, a + fade), 1 - prog(f, b - fade, b + fade));

  /* timeline, as fractions of the story's scroll */
  const HOLD = 0.035, ZOOM_END = 0.2, FEAT_START = 0.215, FEAT_END = 0.985, STEPS = 5;
  const STEP = (FEAT_END - FEAT_START) / STEPS;

  /* ─── render one frame for progress p ──────────────────────────────── */
  function render(p) {
    const { s0, s1, p0, p1, mobile } = G;

    // 1 · zoom from the character into her phone
    const z = ease(prog(p, HOLD, ZOOM_END));
    const s = Math.exp(mix(Math.log(s0), Math.log(s1), z));
    const cx = mix(p0.x, p1.x, z), cy = mix(p0.y, p1.y, z);
    comp.style.transform = `translate3d(${cx - PC.x * s}px, ${cy - PC.y * s}px, 0) scale(${s})`;
    holder.style.transform = `rotate(${mix(TILT, 0, z)}deg) scale(${mix(RX0, R0, z)}, ${R0})`;
    phone.style.opacity = prog(z, 0.03, 0.18);   // the photo's own phone shows until the zoom begins

    const fadeScene = 1 - prog(z, 0.55, 0.92);
    character.style.opacity = fadeScene;
    sky.style.opacity = 1 - prog(z, 0.5, 0.95);
    night.style.opacity = prog(z, 0.45, 0.95);

    const heroOut = prog(p, 0.006, 0.06);
    heroCopy.style.opacity = 1 - heroOut;
    heroCopy.style.translate = `0 ${-heroOut * 50}px`;
    hint.style.opacity = 1 - prog(p, 0, 0.02);
    nav.classList.toggle("solid", p > 0.12 || p >= 1);

    // 2 · features
    const f = (p - FEAT_START) / STEP;            // 0 … 5 across the five screens
    const idx = clamp(0, STEPS - 1, Math.floor(f));

    screens.forEach((el, i) => {
      const a = i === 0 ? -99 : i;
      const b = i === STEPS - 1 ? 99 : i + 1;
      const o = band(f, a, b, 0.05);
      el.style.opacity = o;
      el.classList.toggle("is-on", o > 0.001);
    });

    captions.forEach((el, i) => {
      const inT = prog(f, i + 0.02, i + 0.16);
      const outT = i === STEPS - 1 ? prog(p, 0.995, 1.2) : prog(f, i + 0.84, i + 0.98);
      el.style.opacity = Math.min(inT, 1 - outT);
      const y = (1 - easeOut(inT)) * 36 - easeOut(outT) * 36;
      el.style.translate = `0 ${y}px`;
    });
    const featOn = prog(f, -0.1, 0.05);
    dotsWrap.style.opacity = mobile ? 0 : featOn * (1 - prog(p, 0.99, 1.0));
    captionsWrap.style.setProperty("--cap-bg", featOn);
    dots.forEach((d, i) => d.classList.toggle("on", i === idx && f >= 0));

    // Today stays exactly as it is on the phone in the photo

    // Check in with the giraffe
    const l1 = f - 1;
    sheet.style.transform = `translateY(${(1 - easeOut(prog(l1, -0.05, 0.16))) * 100}%)`;
    sliders.forEach((sl, k) => {
      const to = +sl.dataset.to;
      const v = mix(1, to, easeOut(prog(l1, 0.2 + k * 0.08, 0.38 + k * 0.08)));
      const pct = ((v - 1) / 9) * 100;
      sl.querySelector(".sl-fill").style.width = `${pct}%`;
      sl.querySelector(".sl-knob").style.left = `calc(18px + ${pct / 100} * (100% - 36px))`;
      sl.querySelector("b").textContent = `${Math.round(v)}/10`;
    });
    chips.forEach((c, k) => c.classList.toggle("on", l1 > 0.64 + k * 0.08));
    notes.forEach((n) => n.classList.toggle("on", l1 > 0.64));

    // Plan, synced to the cycle: step through December
    const l2 = f - 2;
    const decDay = Math.round(mix(1, 24, prog(l2, 0.08, 0.88)));
    renderWeek(decDay);
    $("#planDate").textContent = `Dec ${decDay}, 2026`;
    const ph = PHASES[phaseOfCycleDay(cycleDayOn(decDay))];
    const phLabel = `${ph.name.toUpperCase()} · ${ph.label.toUpperCase()}`;
    if ($("#phaseName").textContent !== phLabel) {
      $("#phaseName").textContent = phLabel;
      $("#phaseDot").style.background = ph.color;
    }
    if (shownDay !== decDay) {
      shownDay = decDay;
      const w = WORKOUTS[decDay - 1];
      $("#dcTitle").textContent = w[0];
      $("#dcMeta").textContent = w[1];
      animate("#planTrain", { opacity: [0.3, 1], x: [10, 0] }, { duration: 0.35, ease: [0.16, 1, 0.3, 1] });
    }

    // Stats: rings fill, today's marker rides the cycle chart
    const l3 = f - 3;
    gauges.forEach((g, k) => {
      const t = easeOut(prog(l3, 0.1 + k * 0.06, 0.5 + k * 0.06));
      const to = +g.dataset.to, val = +g.dataset.val;
      g.querySelector(".ring-arc").style.strokeDashoffset = 188.5 * (1 - to * t);
      const n = val * t;
      g.querySelector("b").textContent = val % 1 ? n.toFixed(1) : Math.round(n);
    });
    const cday = Math.round(mix(2, 12, ease(prog(l3, 0.2, 0.7))));
    const cph = PHASES[phaseOfCycleDay(cday)];
    $("#cyDay").textContent = `Day ${cday} of 28`;
    $("#cyPhase").textContent = `${cph.name} phase`;
    const x = 8 + ((cday - 1) / 27) * 324;
    $("#cyToday").setAttribute("transform", `translate(${x} 0)`);
    $("#cyDot").setAttribute("cy", estroY(x));

    // Training gym: from today's finished yoga to tomorrow's session
    const l4 = f - 4;
    const c = mix(0, 1, ease(prog(l4, 0.25, 0.7)));
    carousel.style.transform = `translateX(${-c * 309}px)`;
    rooms.forEach((r, i) => {
      const d = Math.min(1, Math.abs(i - c));
      r.style.transform = `scale(${mix(1, 0.9, d)})`;
      r.style.opacity = mix(1, 0.5, d);
    });
    const selDay = c > 0.5 ? 2 : 1;
    wkDots.forEach((el, i) => { el.classList.toggle("sel", i === selDay); el.classList.toggle("pink", i === 1 && selDay === 1); });
  }

  /* ─── wire it to the scroll with Motion ─────────────────────────────── */
  layout();
  const raw = motionValue(0);
  const smooth = springValue(raw, { stiffness: 260, damping: 42, mass: 0.6, restDelta: 0.00001 });
  smooth.on("change", render);
  scroll((p) => raw.set(p), { target: story, offset: ["start start", "end end"] });
  render(0);

  window.addEventListener("resize", () => { layout(); render(smooth.get()); });

  /* reveal-on-scroll for the sections after the story */
  inView(".reveal", (el) => {
    animate(el, { opacity: [0, 1], y: [30, 0] }, { duration: 0.9, ease: [0.16, 1, 0.3, 1] });
  }, { margin: "0px 0px -12% 0px" });

  /* in-page links glide */
  $$('a[href^="#"]').forEach((a) => {
    a.addEventListener("click", (e) => {
      const id = a.getAttribute("href");
      if (id === "#" || a.dataset.waitlist !== undefined) return;
      const target = id === "#features"
        ? story.offsetTop + (FEAT_START + 0.02) * (story.offsetHeight - window.innerHeight)
        : $(id)?.offsetTop;
      if (target == null) return;
      e.preventDefault();
      window.scrollTo({ top: target, behavior: "smooth" });
    });
  });
})();
