// ===== QR codes: shown right away, tap or swipe to switch =====
const $ = id => document.getElementById(id);

// name, picture file name (without .png), accent color
const APPS = [['GCash', 'gcash', '#3b8cff'], ['Maya', 'maya', '#35e08a'], ['GoTyme', 'gotyme', '#22d3e6']];

const find = (name, file) => new Promise(done => {
    const tries = [file, name].flatMap(n => ['png', 'jpg', 'jpeg', 'PNG', 'JPG'].map(type => `/${n}.${type}`));
    const next = () => {
        const url = tries.shift();
        if (!url) return done('');
        const test = new Image();
        test.onload = () => done(url);
        test.onerror = next;
        test.src = url;
    };
    next();
});

const pictures = APPS.map(([name, file]) => find(name, file));
let current = -1;

async function choose(i) {
    i = (i + APPS.length) % APPS.length;
    if (i === current) return;
    current = i;
    const [name, file, color] = APPS[i];
    document.body.style.setProperty('--app', color);
    $('pill').style.translate = i * 100 + '%';
    [...document.querySelectorAll('.tab')].forEach((t, n) => t.setAttribute('aria-pressed', n === i));
    const url = await pictures[i];
    if (current !== i) return;
    $('qr').hidden = $('save').hidden = !url;
    $('missing').hidden = !!url;
    $('missing').textContent = `The ${name} QR isn’t added yet (${file}.png).`;
    if (url) {
        $('qr').src = $('save').href = url;
        $('qr').alt = name + ' QR code';
        $('save').download = 'liwanag-' + file + url.slice(url.lastIndexOf('.'));
        $('save').textContent = `Save ${name} QR`;
    }
    $('frame').animate([{ opacity: 0, transform: 'scale(.92) rotate(-2deg)' }, { opacity: 1, transform: 'none' }],
        { duration: 380, easing: 'cubic-bezier(.2,.9,.3,1.3)' });
}

APPS.forEach(([name], i) => {
    const tab = document.createElement('button');
    tab.type = 'button';
    tab.className = 'tab';
    tab.textContent = name;
    tab.onclick = () => choose(i);
    $('tabs').append(tab);
});
choose(0);

// swipe the QR on phones
let startX = null;
$('frame').addEventListener('pointerdown', e => startX = e.clientX);
addEventListener('pointerup', e => {
    if (startX !== null && Math.abs(e.clientX - startX) > 50) choose(current + (e.clientX < startX ? 1 : -1));
    startX = null;
});

// ===== The living sky =====
const canvas = $('sky'), g = canvas.getContext('2d');
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const random = (a, b) => a + Math.random() * (b - a);
let W, H, stars, lanterns, comet, wait = 120;

function setUp() {
    const ratio = Math.min(2, devicePixelRatio || 1);
    W = innerWidth;
    H = innerHeight;
    canvas.width = W * ratio;
    canvas.height = H * ratio;
    g.setTransform(ratio, 0, 0, ratio, 0, 0);
    stars = Array.from({ length: Math.min(160, W / 8) }, () => ({ x: random(0, W), y: random(0, H * .8), r: random(.4, 1.5), p: random(0, 6) }));
    lanterns = Array.from({ length: Math.min(26, Math.max(12, W / 50)) }, () => ({ x: random(0, W), y: random(0, H), s: random(.35, 1.2), p: random(0, 6) }))
        .sort((a, b) => a.s - b.s);
}

function lantern(l, t) {
    g.save();
    g.translate(l.x + Math.sin(t / 1400 + l.p) * 14 * l.s, l.y);
    g.scale(l.s, l.s);
    g.rotate(Math.sin(t / 1700 + l.p) * .08);
    const glow = g.createRadialGradient(0, 4, 4, 0, 4, 46);
    glow.addColorStop(0, `rgba(255,160,60,${.34 + Math.sin(t / 180 + l.p) * .05})`);
    glow.addColorStop(1, 'rgba(255,160,60,0)');
    g.fillStyle = glow;
    g.fillRect(-46, -42, 92, 92);
    const paper = g.createLinearGradient(0, -20, 0, 20);
    paper.addColorStop(0, '#e8663a');
    paper.addColorStop(1, '#ffc766');
    g.fillStyle = paper;
    g.beginPath();
    g.moveTo(-9, 18);
    g.bezierCurveTo(-22, -6, -14, -22, 0, -22);
    g.bezierCurveTo(14, -22, 22, -6, 9, 18);
    g.fill();
    g.fillStyle = '#fff3c4';
    g.beginPath();
    g.ellipse(0, 13, 4, 5 + Math.sin(t / 110 + l.p), 0, 0, 7);
    g.fill();
    g.restore();
}

function draw(t) {
    g.clearRect(0, 0, W, H);
    for (const s of stars) {
        g.fillStyle = `rgba(255,244,220,${.45 + Math.sin(t / 700 + s.p) * .4})`;
        g.beginPath();
        g.arc(s.x, s.y, s.r, 0, 7);
        g.fill();
    }
    if (!still && --wait < 0 && !comet) comet = { x: random(W * .3, W), y: random(0, H * .3), life: 1 };
    if (comet) {
        const tail = g.createLinearGradient(comet.x, comet.y, comet.x + 110, comet.y - 55);
        tail.addColorStop(0, `rgba(255,246,213,${comet.life})`);
        tail.addColorStop(1, 'rgba(255,209,102,0)');
        g.strokeStyle = tail;
        g.lineWidth = 2;
        g.beginPath();
        g.moveTo(comet.x, comet.y);
        g.lineTo(comet.x + 110, comet.y - 55);
        g.stroke();
        comet.x -= 9;
        comet.y += 4.5;
        if ((comet.life -= .016) <= 0) {
            comet = null;
            wait = random(180, 420);
        }
    }
    for (const l of lanterns) {
        if (!still) l.y -= .25 + l.s * .45;
        if (l.y < -60) {
            l.y = H + 60;
            l.x = random(0, W);
        }
        lantern(l, still ? 0 : t);
    }
    // quiet hills
    [['#0a1030', 80, 0], ['#050918', 45, 2]].forEach(([color, height, shift]) => {
        g.fillStyle = color;
        g.beginPath();
        g.moveTo(0, H);
        for (let x = 0; x <= W + 20; x += 20) g.lineTo(x, H - height - Math.sin(x / 170 + shift) * 22);
        g.lineTo(W, H);
        g.fill();
    });
    if (!still) requestAnimationFrame(draw);
}

setUp();
addEventListener('resize', () => { setUp(); if (still) draw(0); });
requestAnimationFrame(draw);
