// ===== Moonlight sky, silent fireworks and rising lanterns =====

// your Moonlight sky, the same drawing as on the site
    const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const layer = (w, h, dpr) => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
        const g = c.getContext('2d');
        g.scale(dpr, dpr);
        return [c, g];
    };
    function calmWater(w, h, dpr, o) {
        const r = seeded(o.seed), y = Math.round(h * .76), unit = Math.min(w, h);
        const fill = (g, y0, y1, a, b) => {
            const s = g.createLinearGradient(0, y0, 0, y1);
            s.addColorStop(0, a);
            s.addColorStop(1, b);
            return s;
        };
        const halo = (g, x, cy, size, color) => {
            const s = g.createRadialGradient(x, cy, 0, x, cy, size);
            s.addColorStop(0, color);
            s.addColorStop(1, color.slice(0, 7) + '00');
            g.fillStyle = s;
            g.fillRect(x - size, cy - size, size * 2, size * 2);
        };
        const [back, b] = layer(w, h, dpr);
        b.fillStyle = fill(b, 0, y, o.sky[0], o.sky[1]);
        b.fillRect(0, 0, w, y);
        b.fillStyle = fill(b, y, h, o.sea[0], o.sea[1]);
        b.fillRect(0, y, w, h - y);
        const stars = Array.from({ length: o.stars }, () => ({ x: r() * w, y: r() * y * .8, s: .5 + r() * 1.2, p: r() * 7 }));
        const [front, f] = layer(w, h, dpr);
        o.land(f, w, y, unit, halo, r);
        return (g, time) => {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(back, 0, 0, w, h);
            g.fillStyle = '#fff6e0';
            stars.forEach(s => {
                g.globalAlpha = .25 + .55 * Math.abs(Math.sin(time * .7 + s.p));
                g.beginPath();
                g.arc(s.x, s.y, s.s, 0, 7);
                g.fill();
            });
            g.globalAlpha = 1;
            o.behind?.(g, time, w, y, unit, halo);
            if (o.mirror) {
                g.save();
                g.globalAlpha = .3;
                g.translate(0, y * 2);
                g.scale(1, -1);
                g.drawImage(front, 0, 0, front.width, y * dpr, 0, 0, w, y);
                g.restore();
            }
            g.drawImage(front, 0, 0, w, h);
            // ripples: short bright strokes, wider under the light
            for (let i = 0; i < 60; i++) {
                const depth = (i * .618) % 1, ry = y + 6 + depth * (h - y - 10);
                const near = i % 3 === 0, rx = near ? w * o.shine + Math.sin(i * 9) * unit * .08 : (i * 137.5) % w;
                const long = (near ? 26 : 12) * (.5 + depth);
                g.globalAlpha = (near ? .5 : .16) * Math.max(0, Math.sin(time * 1.1 + i * 1.7));
                g.fillStyle = o.ripple;
                g.fillRect(rx - long / 2 + Math.sin(time * .6 + i) * 6, ry, long, 1.5);
            }
            g.globalAlpha = 1;
            o.over?.(g, time, w, h, y, unit, halo);
        };
    }
    // a soft rolling ridge
    const ridge = (g, w, y, height, color, wave, shift) => {
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(0, y);
        for (let x = 0; x <= w + 8; x += 8) g.lineTo(x, y - height * (.55 + .45 * Math.sin(x / w * wave + shift)));
        g.lineTo(w, y);
        g.fill();
    };
    function moonNight(w, h, dpr) {
        return calmWater(w, h, dpr, {
            seed: 11, stars: 90, shine: .8, ripple: '#cfe0ff', sky: ['#030617', '#1d3264'], sea: ['#16264d', '#050a1c'],
            behind(g, time, w, y, unit, halo) {
                const x = w * .8, cy = y * .3, size = Math.max(26, unit * .065);
                halo(g, x, cy, size * (4.6 + Math.sin(time * .5) * .2), '#bcd2ff30');
                g.fillStyle = '#f7efd6';
                g.beginPath();
                g.arc(x, cy, size, 0, 7);
                g.fill();
                for (let i = 0; i < 3; i++) { // thin clouds sliding past
                    const cx = (time * (5 + i * 3) + i * w * .41) % (w + 400) - 200;
                    halo(g, cx, y * (.2 + i * .14), 90 + i * 25, '#8fa8e414');
                }
            },
            land(f, w, y) {
                ridge(f, w, y, y * .16, '#111f45', 7, 1);
                ridge(f, w, y, y * .09, '#091330', 11, 4);
            }
        });
    }

// silent fireworks and rising lanterns
const canvas = document.getElementById('fx'), g = canvas.getContext('2d');
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const rand = (a, b) => a + Math.random() * (b - a);
let W, H, sky, sparks = [], next = 0;

function fit() {
  const dpr = Math.min(devicePixelRatio || 1, 2);
  W = innerWidth; H = innerHeight;
  canvas.width = W * dpr; canvas.height = H * dpr;
  sky = moonNight(W, H, dpr);
  if (calm) requestAnimationFrame(frame);
}

addEventListener('resize', fit);
fit();

const lanterns = Array.from({ length: 12 }, () => ({ x: Math.random(), y: Math.random(), s: rand(9, 22), v: rand(.15, .5) }));

function burst(x, y) {
  const hue = [42, 18, 340, 265, 170][Math.random() * 5 | 0];
  for (let i = 0; i < 90; i++) {
    const a = Math.random() * 6.283, v = Math.sqrt(Math.random()) * 4.5;
    sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: 1, hue });
  }
}

if (!calm) addEventListener('pointerdown', e => burst(e.clientX, e.clientY));

function lantern(l, time) {
  const x = l.x * W + Math.sin(time / 1400 + l.s) * 12, y = l.y * H, s = l.s;
  g.shadowColor = '#ff9a2e';
  g.shadowBlur = s * 1.5;
  g.fillStyle = '#f59a4acc';
  g.beginPath();
  g.moveTo(x - s * .5, y - s * .7);
  g.quadraticCurveTo(x, y - s, x + s * .5, y - s * .7);
  g.lineTo(x + s * .35, y + s * .6);
  g.lineTo(x - s * .35, y + s * .6);
  g.fill();
  g.shadowBlur = 0;
  g.fillStyle = '#fff1b8';
  g.fillRect(x - s * .12, y + s * .25, s * .24, s * .3);
}

function frame(time) {
  sky(g, calm ? 0 : time / 1000);
  if (!calm && time > next) { burst(W * rand(.1, .9), H * rand(.1, .5)); next = time + rand(700, 1500); }
  for (const l of lanterns) {
    if (!calm) l.y -= l.v / H;
    if (l.y < -.05) { l.y = 1.05; l.x = Math.random(); }
    lantern(l, calm ? 0 : time);
  }
  sparks = sparks.filter(s => (s.life -= .014) > 0);
  for (const s of sparks) {
    s.x += s.vx; s.y += s.vy;
    s.vx *= .97; s.vy = s.vy * .97 + .035;
    g.strokeStyle = `hsla(${s.hue},100%,70%,${s.life})`;
    g.lineWidth = 2.2;
    g.beginPath();
    g.moveTo(s.x - s.vx * 3, s.y - s.vy * 3);
    g.lineTo(s.x, s.y);
    g.stroke();
  }
  if (!calm) requestAnimationFrame(frame);
}
if (!calm) requestAnimationFrame(frame);
