export function initRoyalMotion(): void {
  const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const clamp = (value: number, min = 0, max = 1) => Math.min(max, Math.max(min, value));
  const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

  const header = document.querySelector<HTMLElement>('.site-header');
  const items = [...document.querySelectorAll<HTMLElement>('[data-reveal]')];

  if ('IntersectionObserver' in window && !reduce) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('in');
            io.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.15 },
    );
    items.forEach((el) => io.observe(el));
  } else {
    items.forEach((el) => el.classList.add('in'));
  }

  if (reduce) return;

  const pg = document.querySelector<HTMLElement>('.progress i');
  const heroPic = document.querySelector<HTMLElement>('.hero-image picture');
  const scene = document.querySelector<HTMLElement>('.scene');

  let ring: HTMLElement | null = null;
  let panels: HTMLElement[] = [];
  let caption: HTMLElement | null = null;
  let cap: HTMLElement | null = null;
  let capP: HTMLElement | null = null;
  let count: HTMLElement | null = null;
  let bar: HTMLElement | null = null;
  let hint: HTMLElement | null = null;
  let names: [string, string][] = [];

  if (scene) {
    ring = scene.querySelector<HTMLElement>('.ring');
    panels = ring ? ([...ring.children] as HTMLElement[]) : [];
    caption = scene.querySelector<HTMLElement>('.scene-cap');
    cap = scene.querySelector<HTMLElement>('.scene-cap h2');
    capP = scene.querySelector<HTMLElement>('.scene-cap p');
    count = scene.querySelector<HTMLElement>('.scene-num');
    bar = scene.querySelector<HTMLElement>('.scene-bar i');
    hint = scene.querySelector<HTMLElement>('.scene-hint');
    names = panels.map((panel) => [panel.dataset.title || '', panel.dataset.meta || '']);
  }

  const cv = document.querySelector<HTMLCanvasElement>('.dust');
  const cx = cv?.getContext('2d') ?? null;
  const pts: { x: number; y: number; z: number; r: number }[] = [];

  function drawDust(scrollRatio: number): void {
    if (!cv || !cx) return;
    const width = cv.offsetWidth;
    const height = cv.offsetHeight;
    if (!width || !height) return;
    if (cv.width !== width || cv.height !== height) {
      cv.width = width;
      cv.height = height;
    }
    if (!pts.length) {
      for (let i = 0; i < 70; i++) {
        pts.push({
          x: Math.random(),
          y: Math.random(),
          z: 0.3 + Math.random() * 0.9,
          r: Math.random() * 1.6 + 0.4,
        });
      }
    }
    cx.clearRect(0, 0, width, height);
    const t = performance.now() / 1000;
    pts.forEach((p) => {
      const x = ((p.x + Math.sin(t * 0.2 + p.y * 6) * 0.01) % 1) * width;
      const y = ((((p.y - t * 0.012 * p.z - scrollRatio * 0.6 * p.z) % 1) + 1) % 1) * height;
      cx.beginPath();
      cx.fillStyle = `rgba(220,192,136,${0.15 + 0.45 * p.z * 0.6})`;
      cx.arc(x, y, p.r * p.z, 0, Math.PI * 2);
      cx.fill();
    });
  }

  let cur = 0;
  let target = 0;
  let idx = -1;
  let capTimer = 0;
  let rafId = 0;
  let running = true;

  const intro = document.querySelector<HTMLElement>('.scene-intro');
  const tilts = [...document.querySelectorAll<HTMLElement>('[data-3d]')];
  const tcur = new Map<HTMLElement, number>();

  function layout(): { R: number; n: number } {
    const w = ring ? ring.offsetWidth : 600;
    const n = panels.length || 3;
    const R = Math.round(w / 2 / Math.tan(Math.PI / n)) * 1.05 + w * 0.18;
    return { R, n };
  }

  if (scene && panels.length) {
    const { R, n } = layout();
    panels.forEach((panel, i) => {
      panel.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${R}px)`;
    });
  }

  function frame(): void {
    if (!running) return;
    const y = window.scrollY;
    const vh = window.innerHeight;

    header?.classList.toggle('is-scrolled', y > 20);
    if (pg) {
      const maxScroll = Math.max(1, document.documentElement.scrollHeight - vh);
      pg.style.transform = `scaleX(${clamp(y / maxScroll)})`;
    }

    if (heroPic) {
      const p = clamp(y / (vh * 0.9));
      heroPic.style.transform = `translate3d(0,${p * 40}px,0) scale(${1 + p * 0.12})`;
    }

    tilts.forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.bottom < -200 || r.top > vh + 200) return;
      const c = (r.top + r.height / 2 - vh / 2) / (vh / 2);
      const t = clamp(c, -1.4, 1.4);
      const o = tcur.get(el) ?? t;
      const n = o + (t - o) * 0.12;
      tcur.set(el, n);
      const isZoom = el.dataset.zoom !== undefined;
      el.style.transform = `perspective(1300px) rotateX(${(n * (isZoom ? 16 : 9)).toFixed(2)}deg) rotateY(${(-n * 5).toFixed(2)}deg) translate3d(0,${(n * -18).toFixed(1)}px,${(-Math.abs(n) * (isZoom ? 160 : 60)).toFixed(1)}px) scale(${isZoom ? (1 - Math.abs(n) * 0.06).toFixed(3) : 1})`;
    });

    if (scene && ring && panels.length) {
      const r = scene.getBoundingClientRect();
      const total = Math.max(1, r.height - vh);
      target = clamp(-r.top / total);
      cur += (target - cur) * 0.085;
      if (Math.abs(target - cur) < 0.0004) cur = target;

      if (r.bottom > -100 && r.top < vh + 100) {
        const { R, n } = layout();
        const zoom = ease(clamp(cur / 0.18));
        const rot = clamp((cur - 0.12) / 0.8);
        const tz = -R - (1 - zoom) * 1400 + zoom * 180;
        const rx = 14 - zoom * 10 + Math.sin(rot * Math.PI) * 3;
        const sx = window.innerWidth > 700 ? (1 - zoom) * window.innerWidth * 0.34 : 0;

        ring.style.opacity = String(0.45 + zoom * 0.55);
        ring.style.transform = `translate3d(${sx}px,0,${tz}px) rotateX(${rx}deg) rotateY(${-rot * (360 * ((n - 1) / n))}deg)`;
        panels.forEach((panel, i) => {
          panel.style.transform = `rotateY(${(i * 360) / n}deg) translateZ(${R}px)`;
          const d = (rot * (n - 1) - i) % n;
          panel.style.setProperty('--sh', `${-100 + Math.max(-1, Math.min(1, d)) * -120 + 100}%`);
        });

        drawDust(cur);

        const k = Math.round(rot * (n - 1));
        if (k !== idx && names[k]) {
          idx = k;
          window.clearTimeout(capTimer);
          if (cap) cap.style.opacity = '0';
          if (capP) capP.style.opacity = '0';
          capTimer = window.setTimeout(() => {
            if (cap) {
              cap.textContent = names[k][0];
              cap.style.opacity = '1';
            }
            if (capP) {
              capP.textContent = names[k][1];
              capP.style.opacity = '1';
            }
            if (count) {
              count.textContent = `${String(k + 1).padStart(2, '0')} / ${String(n).padStart(2, '0')}`;
            }
          }, 180);
        }

        if (bar) bar.style.transform = `scaleX(${cur})`;
        if (caption) caption.style.opacity = String(clamp((cur - 0.1) / 0.08));
        if (intro) {
          const f = clamp(cur / 0.1);
          intro.style.opacity = String(1 - f);
          const verticalPosition = window.innerWidth > 700 ? 'translateY(-54%) ' : '';
          intro.style.transform = `${verticalPosition}scale(${1 + f * 0.06})`;
        }
        if (hint) hint.style.opacity = cur > 0.04 ? '0' : '1';
      }
    }

    rafId = window.requestAnimationFrame(frame);
  }

  const onVisibility = () => {
    if (document.hidden) {
      running = false;
      window.cancelAnimationFrame(rafId);
      rafId = 0;
    } else if (!running) {
      running = true;
      rafId = window.requestAnimationFrame(frame);
    }
  };
  document.addEventListener('visibilitychange', onVisibility);
  window.addEventListener(
    'pagehide',
    () => {
      running = false;
      window.cancelAnimationFrame(rafId);
      window.clearTimeout(capTimer);
      document.removeEventListener('visibilitychange', onVisibility);
    },
    { once: true },
  );

  rafId = window.requestAnimationFrame(frame);
}
