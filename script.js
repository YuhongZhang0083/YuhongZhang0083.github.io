// Footer year
const yearNode = document.getElementById("year");
if (yearNode) yearNode.textContent = new Date().getFullYear();

// Mobile navigation
const navToggle = document.querySelector(".nav-toggle");
const siteNav = document.querySelector(".site-nav");

if (navToggle && siteNav) {
  navToggle.addEventListener("click", () => {
    const isOpen = siteNav.classList.toggle("open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  siteNav.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      siteNav.classList.remove("open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

// Hero signal traces. Each channel is synthesized to look like the real
// thing, with a fixed seed so the page looks the same on every visit.
(function drawTraces() {
  const figure = document.querySelector(".traces");
  if (!figure) return;

  const N = 1000;

  function rng(seed) {
    return function () {
      seed |= 0;
      seed = (seed + 0x6d2b79f5) | 0;
      let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const rand = rng(83);
  const noise = () => (rand() + rand() + rand() - 1.5) / 1.5;

  // EEG: alpha rhythm that waxes and wanes, slower theta, broadband noise
  function eeg() {
    const out = [];
    for (let i = 0; i < N; i++) {
      const t = i / 250;
      const alphaEnv = 0.55 + 0.45 * Math.sin(2 * Math.PI * 0.35 * t);
      out.push(
        alphaEnv * 0.55 * Math.sin(2 * Math.PI * 10 * t) +
          0.25 * Math.sin(2 * Math.PI * 4.3 * t + 1) +
          0.2 * noise()
      );
    }
    return out;
  }

  // Gaze: reading a line. Fixations hold, saccades jump right,
  // and a return sweep jumps back to the start of the next line.
  function gaze() {
    const out = [];
    let pos = -0.85;
    let hold = 0;
    for (let i = 0; i < N; i++) {
      if (hold <= 0) {
        if (pos > 0.7) {
          pos = -0.85 + rand() * 0.1;
          hold = 35 + rand() * 30;
        } else {
          pos += 0.14 + rand() * 0.16;
          hold = 18 + rand() * 30;
        }
      }
      hold--;
      out.push(pos + 0.02 * noise());
    }
    // Soften saccades slightly so they read as fast movements, not cuts
    return out.map((v, i) => (i > 0 ? 0.35 * out[i - 1] + 0.65 * v : v));
  }

  // IMU: head motion while walking, roughly a 1.8 Hz gait rhythm
  function imu() {
    const out = [];
    for (let i = 0; i < N; i++) {
      const t = i / 250;
      out.push(
        0.5 * Math.sin(2 * Math.PI * 1.8 * t) +
          0.22 * Math.sin(2 * Math.PI * 3.6 * t + 0.6) +
          0.15 * Math.sin(2 * Math.PI * 0.4 * t) +
          0.06 * noise()
      );
    }
    return out;
  }

  // Audio: speech-like bursts with pauses between them
  function audio() {
    const out = [];
    const bursts = [
      [60, 210], [250, 330], [400, 590], [660, 720], [770, 950],
    ];
    for (let i = 0; i < N; i++) {
      let env = 0.04;
      for (const [a, b] of bursts) {
        if (i >= a && i <= b) {
          const x = (i - a) / (b - a);
          env = Math.max(env, Math.sin(Math.PI * x) * (0.55 + 0.45 * Math.sin(i * 0.11)));
        }
      }
      out.push(env * (i % 2 === 0 ? 1 : -1) * (0.6 + 0.4 * rand()));
    }
    return out;
  }

  const generators = { eeg, gaze, imu, audio };

  function toPath(values) {
    const max = Math.max(...values.map(Math.abs)) || 1;
    let d = "";
    values.forEach((v, i) => {
      const x = (i / (N - 1)) * 1000;
      const y = 20 - (v / max) * 17;
      d += (i === 0 ? "M" : "L") + x.toFixed(1) + " " + y.toFixed(2);
    });
    return d;
  }

  figure.querySelectorAll(".channel").forEach((channel) => {
    const make = generators[channel.dataset.channel];
    const path = channel.querySelector("path");
    if (make && path) path.setAttribute("d", toPath(make()));
  });

  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!reduceMotion) figure.classList.add("is-drawing");
})();
