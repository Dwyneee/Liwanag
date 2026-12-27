// ===== Filipino New Year fireworks, with sound =====
(() => {
    const VOLUME = 0.6; // 60%
    const ENDS = Date.parse('2027-01-01T01:00:00+08:00'); // fireworks stop at 1:00 AM, Philippine time
    // its own drawing layer, so the old burst can never show on top
    const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
    $('fx').after(canvas);
    $('fx').style.display = 'none';
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let running = false, sparks = [], rockets = [], smoke = [], flashes = [];
    let W = 0, H = 0, next = 0, shot = 0, wordTurn = 0, last = 0, key = '', sky, waiting = [];
    const rand = (a, b) => a + Math.random() * (b - a);

    // ----- each sky has its own show -----
    // floor: the lowest the fireworks may reach, as part of the screen height [wide, tall], always above the land and water
    // colors: [hue, strength, lightness] · order: what gets launched, in turn · gap: time between launches
    // pitch and crackle change how the same sounds feel under each sky
    const SHOWS = {
        moonlight: { floor: [.66, .68], gap: 1500, pitch: .85, crackle: .5,
            colors: [[215, 90, 78], [200, 70, 88], [48, 80, 82]],
            order: ['peony', 'moon', 'ring', 'words', 'strobe', 'chrysanthemum', 'moon', 'finale'] },
        dusk: { floor: [.62, .66], gap: 1350, pitch: .9, crackle: .8,
            colors: [[14, 100, 68], [36, 100, 66], [345, 100, 72]],
            order: ['palm', 'sun', 'chrysanthemum', 'words', 'willow', 'heart', 'sun', 'finale'] },
        wishing: { floor: [.62, .66], gap: 1400, pitch: 1, crackle: .7,
            colors: [[36, 100, 66], [268, 90, 74], [320, 80, 74]],
            order: ['star', 'peony', 'comets', 'words', 'ring', 'star', 'willow', 'finale'] },
        fiesta: { floor: [.6, .66], gap: 950, pitch: 1.15, crackle: 1.8,
            colors: [[345, 100, 65], [45, 100, 62], [168, 80, 58], [212, 100, 68], [275, 100, 74], [24, 100, 62]],
            order: ['chrysanthemum', 'kwitis', 'parol', 'crossette', 'words', 'ring', 'kwitis', 'strobe', 'finale'] },
        northern: { floor: [.6, .66], gap: 1500, pitch: .8, crackle: .4,
            colors: [[150, 90, 66], [174, 90, 62], [272, 85, 74], [330, 85, 74]],
            order: ['curtain', 'ring', 'peony', 'words', 'curtain', 'strobe', 'chrysanthemum', 'finale'] },
        lanterns: { floor: [.58, .64], gap: 1600, pitch: .75, crackle: .6,
            colors: [[34, 100, 62], [44, 100, 68], [20, 95, 60]],
            order: ['lotus', 'willow', 'peony', 'words', 'embers', 'lotus', 'chrysanthemum', 'finale'] },
        fireworks: { floor: [.62, .65], gap: 1350, pitch: 1, crackle: .7, // Lavender dusk
            colors: [[285, 75, 80], [340, 85, 78], [22, 100, 75]],
            order: ['spiral', 'heart', 'peony', 'words', 'willow', 'spiral', 'ring', 'finale'] },
        harbor: { floor: [.6, .64], gap: 1200, pitch: 1.05, crackle: 1,
            colors: [[325, 100, 68], [190, 95, 66], [265, 95, 74], [42, 100, 68]],
            order: ['blossom', 'kwitis', 'ring', 'words', 'blossom', 'chrysanthemum', 'comets', 'finale'] }
    };
    const color = () => { const [hue, sat, light] = sky.colors[Math.random() * sky.colors.length | 0]; return { hue, sat, light }; };

    // ----- sound -----
    let audio, master, noise;
    function wake() {
        if (!running) return;
        if (!audio) {
            audio = new (window.AudioContext || window.webkitAudioContext)();
            const limit = audio.createDynamicsCompressor(); // stops harsh peaks
            master = audio.createGain();
            master.gain.value = VOLUME;
            master.connect(limit).connect(audio.destination);
            noise = audio.createBuffer(1, audio.sampleRate * 2, audio.sampleRate);
            noise.getChannelData(0).forEach((_, i, data) => data[i] = Math.random() * 2 - 1);
        }
        audio.resume();
    }
    ['pointerup', 'keydown'].forEach(type => document.addEventListener(type, wake, true));
    const hearing = () => audio?.state === 'running' && !$('opening')?.open;
    function hiss(delay, length, loud, pitch, type = 'bandpass') {
        if (!hearing()) return;
        const t = audio.currentTime + delay;
        const source = audio.createBufferSource(), filter = audio.createBiquadFilter(), gain = audio.createGain();
        source.buffer = noise;
        filter.type = type;
        filter.frequency.value = pitch * sky.pitch;
        gain.gain.setValueAtTime(.001, t);
        gain.gain.exponentialRampToValueAtTime(loud, t + .01);
        gain.gain.exponentialRampToValueAtTime(.001, t + length);
        source.connect(filter).connect(gain).connect(master);
        source.start(t, Math.random() * .5);
        source.stop(t + length + .05);
    }
    function tone(delay, length, from, to, loud) {
        if (!hearing()) return;
        const t = audio.currentTime + delay, osc = audio.createOscillator(), gain = audio.createGain();
        osc.frequency.setValueAtTime(from * sky.pitch, t);
        osc.frequency.exponentialRampToValueAtTime(to * sky.pitch, t + length);
        gain.gain.setValueAtTime(loud, t);
        gain.gain.exponentialRampToValueAtTime(.001, t + length);
        osc.connect(gain).connect(master);
        osc.start(t);
        osc.stop(t + length + .05);
    }
    const crackle = (delay, n, spread) => { for (let i = 0; i < n * sky.crackle; i++) hiss(delay + Math.random() * spread, .035, rand(.1, .3), rand(2500, 6000), 'highpass'); };
    function boom(size) { // a thump, a blast and a distant echo
        tone(0, .5, 110, 38, .5 * size);
        hiss(0, 1.1, .8 * size, 420, 'lowpass');
        hiss(.35, 1.4, .18 * size, 260, 'lowpass');
    }

    // ----- particles -----
    const spark = o => sparks.push({ vx: 0, vy: 0, life: 1, fade: .012, gravity: .03, drag: .975, size: 2, light: 70, sat: 100, ...o });
    function sphere(x, y, n, speed, extra) {
        for (let i = 0; i < n; i++) {
            const a = Math.random() * 6.283, z = Math.random() * 2 - 1, r = speed * Math.sqrt(1 - z * z) * rand(.92, 1.08);
            spark({ x, y, vx: Math.cos(a) * r, vy: Math.sin(a) * r, ...extra });
        }
    }
    function circle(x, y, n, speed, extra, shape) {
        for (let i = 0; i < n; i++) {
            const a = i / n * 6.283;
            const [vx, vy] = shape ? shape(a) : [Math.cos(a), Math.sin(a)];
            spark({ x, y, vx: vx * speed, vy: vy * speed, ...extra });
        }
    }
    // a drawing made of stars that opens out and hangs for a moment
    const picture = (x, y, n, speed, extra, shape) => circle(x, y, n, speed, { fade: .01, gravity: .018, size: 2.4, ...extra }, shape);
    // corners of a star, walked evenly along its edges
    const starShape = points => a => {
        const at = a / 6.283 * points * 2, i = Math.floor(at), t = at - i;
        const corner = k => {
            const angle = k / (points * 2) * 6.283 - 1.571, r = k % 2 ? .45 : 1;
            return [Math.cos(angle) * r, Math.sin(angle) * r];
        };
        const [ax, ay] = corner(i), [bx, by] = corner(i + 1);
        return [ax + (bx - ax) * t, ay + (by - ay) * t];
    };
    const SHELLS = {
        chrysanthemum: (x, y) => { sphere(x, y, 150, 4.6, { ...color(), fade: .01 }); sphere(x, y, 40, 2, { ...color(), fade: .014 }); },
        peony: (x, y) => sphere(x, y, 130, 4, { ...color(), size: 2.6, fade: .014 }),
        willow: (x, y) => { sphere(x, y, 90, 3.4, { ...color(), fade: .0055, gravity: .035, drag: .965, size: 1.6 }); crackle(1.2, 20, 1.2); },
        palm: (x, y) => {
            const c = color();
            for (let k = 0; k < 9; k++) {
                const a = k / 9 * 6.283;
                for (let i = 0; i < 12; i++) spark({ x, y, vx: Math.cos(a) * (1.5 + i * .27), vy: Math.sin(a) * (1.5 + i * .27) - 1, ...c, fade: .009, gravity: .05, size: 2.8 });
            }
        },
        crossette: (x, y) => circle(x, y, 14, 3.6, { ...color(), size: 3, fade: .016, split: .55 }),
        strobe: (x, y) => { sphere(x, y, 100, 3.6, { ...color(), light: 92, fade: .009, blink: true }); crackle(.4, 14, 1.4); },
        ring: (x, y) => { circle(x, y, 60, 4, color()); circle(x, y, 30, 2, color()); },
        heart: (x, y) => picture(x, y, 90, .25, color(), t => [
            16 * Math.sin(t) ** 3, -(13 * Math.cos(t) - 5 * Math.cos(2 * t) - 2 * Math.cos(3 * t) - Math.cos(4 * t))]),
        // Moonlight: a crescent
        moon: (x, y) => picture(x, y, 90, 4, { hue: 48, sat: 90, light: 82 }, a => {
            const t = a / 6.283 * 2;
            if (t < 1) return [Math.cos(1.571 + t * 3.1416), Math.sin(1.571 + t * 3.1416)]; // outer edge
            const u = 4.712 - (t - 1) * 3.1416;
            return [Math.cos(u) * .45, Math.sin(u)]; // inner edge
        }),
        // Last dusk: a sun with long rays
        sun: (x, y) => {
            const c = color();
            picture(x, y, 40, 2.2, c);
            for (let k = 0; k < 12; k++) {
                const a = k / 12 * 6.283;
                for (let i = 0; i < 4; i++) spark({ x, y, vx: Math.cos(a) * (2.9 + i * .45), vy: Math.sin(a) * (2.9 + i * .45), ...color(), fade: .012, gravity: .018 });
            }
        },
        // Wishing night: a five-point star
        star: (x, y) => { picture(x, y, 100, 4.8, color(), starShape(5)); sphere(x, y, 30, 1.4, color()); },
        // Fiesta night: a parol, a star inside a ring with two tails
        parol: (x, y) => {
            picture(x, y, 80, 3.4, { hue: 45, light: 70 }, starShape(5));
            picture(x, y, 60, 4.3, color());
            [-1, 1].forEach(side => {
                for (let i = 0; i < 12; i++) spark({ x, y, vx: side * (.9 + i * .08), vy: 2.4 + i * .22, ...color(), fade: .011, gravity: .03 });
            });
        },
        // Northern: curtains of light that drift down like the aurora
        curtain: (x, y) => {
            const c = color(), d = color();
            for (let i = 0; i < 46; i++) {
                const across = (i / 45 - .5) * Math.min(W * .5, 420), lift = Math.sin(i * .28) * 28;
                for (let k = 0; k < 3; k++) spark({ x: x + across, y: y + lift + k * 14, vx: Math.sin(i * .2) * .35, vy: .25 + k * .22,
                    ...(k ? c : d), gravity: .006, drag: .995, fade: .008 + k * .002, size: 2.2 });
            }
        },
        // Lantern sea: a lotus, petals opening upward
        lotus: (x, y) => {
            const c = color();
            picture(x, y, 140, 4.6, c, a => {
                const petal = Math.abs(Math.sin(a * 4.5));
                const r = .45 + .55 * petal;
                return [Math.cos(a) * r, Math.sin(a) * r * .75];
            });
            sphere(x, y, 24, 1.2, { hue: 48, light: 85 });
        },
        // Lantern sea: warm embers that float upward
        embers: (x, y) => sphere(x, y, 90, 2.6, { ...color(), gravity: -.018, drag: .96, fade: .006, size: 3 }),
        // Lavender dusk: a turning spiral
        spiral: (x, y) => {
            const tones = [color(), color(), color()];
            for (let arm = 0; arm < 3; arm++) {
                for (let i = 1; i <= 34; i++) {
                    const a = arm * 2.094 + i * .13, v = i * .14;
                    spark({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, ...tones[arm], fade: .01, gravity: .02, size: 2.4 });
                }
            }
        },
        // Lantern harbor: a five-petal blossom
        blossom: (x, y) => {
            picture(x, y, 130, 4.6, color(), a => {
                const r = .35 + .65 * Math.abs(Math.sin(a * 2.5)) ** .6;
                return [Math.cos(a) * r, Math.sin(a) * r];
            });
            sphere(x, y, 26, 1.1, { hue: 48, light: 80 });
        }
    };
    function explode(r) {
        SHELLS[r.kind](r.x, r.y);
        flashes.push({ x: r.x, y: r.y, hue: r.hue, life: 1 });
        for (let i = 0; i < 4; i++) smoke.push({ x: r.x + rand(-50, 50), y: r.y + rand(-40, 40), r: rand(30, 60), life: 1 });
        boom(r.kind === 'crossette' ? .7 : 1);
    }
    // rockets rise from the horizon, not from the bottom of the screen
    function launch(kind, x = W * rand(.1, .9), small = false) {
        rockets.push({ x, y: H, to: H * (small ? rand(.42, .6) : rand(.16, .46)), sway: rand(-.5, .5), kind, hue: color().hue });
        tone(0, .8, 420, 1600, small ? .08 : .05); // kwitis whistle
        hiss(0, .7, .08, 1800);
    }
    function words(text) {
        const pad = document.createElement('canvas'), p = pad.getContext('2d');
        p.font = '700 100px Quicksand, sans-serif';
        const size = Math.min(150, H * .26, 100 * W * .88 / p.measureText(text).width); // always fits across
        pad.width = W;
        pad.height = Math.ceil(size * 1.3);
        p.font = `700 ${size}px Quicksand, sans-serif`;
        p.textAlign = 'center';
        p.textBaseline = 'middle';
        p.fillText(text, W / 2, pad.height / 2);
        const data = p.getImageData(0, 0, W, pad.height).data, step = Math.max(4, Math.round(size / 24));
        const c = color();
        for (let y = 0; y < pad.height; y += step) {
            for (let x = 0; x < W; x += step) {
                if (data[(y * W + x) * 4 + 3] > 128) spark({ x: W / 2, y: H * .4, tx: x, ty: H * .22 + y, ...c, fade: .0065 });
            }
        }
        boom(.8);
        crackle(.3, 25, 1.2);
    }

    // a quick volley of rockets; each waits its turn inside the frame loop, so a sky change drops them
    const volley = (time, count, every, pick) => { for (let i = 0; i < count; i++) waiting.push({ at: time + i * every, go: () => pick(i) }); };
    function director(time) {
        waiting = waiting.filter(w => w.at > time || (w.go(), false));
        if (time <= next) return;
        const kind = sky.order[shot++ % sky.order.length];
        const shells = sky.order.filter(k => SHELLS[k]);
        next = time + sky.gap;
        if (kind === 'words') {
            words(['2027', 'MANIGONG', 'BAGONG TAON', '2027'][wordTurn++ % 4]);
            next = time + 2700;
        } else if (kind === 'kwitis') {
            volley(time, 4, 260, i => launch('peony', W * (.2 + i * .2), true));
            next = time + 1900;
        } else if (kind === 'comets') { // one after another across the sky
            volley(time, 5, 200, i => launch('willow', W * (.12 + i * .19), true));
            next = time + 2100;
        } else if (kind === 'finale') {
            volley(time, 8, 230, i => launch(shells[i % shells.length]));
            next = time + 4200;
        } else launch(kind);
    }

    // fit the drawing layer to this sky, so nothing can show on the ground or the water
    function fit() {
        const name = typeof currentSky === 'string' && SHOWS[currentSky] ? currentSky : 'moonlight';
        const tall = innerWidth < innerHeight;
        const height = Math.round(innerHeight * SHOWS[name].floor[tall ? 1 : 0]);
        if (name === key && W === innerWidth && H === height) return;
        if (name !== key) { shot = 0; next = 0; }
        key = name;
        sky = SHOWS[name];
        W = canvas.width = innerWidth;
        H = canvas.height = height;
        canvas.style.height = H + 'px';
        canvas.style.maskImage = canvas.style.webkitMaskImage = 'linear-gradient(#000 82%, transparent)';
        sparks = []; rockets = []; smoke = []; flashes = []; waiting = [];
    }

    function frame(time) {
        if (!running) return;
        fit();
        requestAnimationFrame(frame);
        if (time - last < 15) return; // same speed on fast screens
        last = time;
        director(time);

        // fade what was drawn before, which leaves glowing trails
        g.globalCompositeOperation = 'destination-out';
        g.fillStyle = 'rgba(0,0,0,.24)';
        g.fillRect(0, 0, W, H);
        g.globalCompositeOperation = 'source-over';
        smoke = smoke.filter(s => (s.life -= .006) > 0);
        for (const s of smoke) {
            g.fillStyle = `rgba(150,155,190,${s.life * .012})`;
            g.beginPath();
            g.arc(s.x += .12, s.y -= .08, s.r += .2, 0, 7);
            g.fill();
        }
        g.globalCompositeOperation = 'lighter';
        flashes = flashes.filter(f => (f.life -= .09) > 0);
        for (const f of flashes) {
            const glow = g.createRadialGradient(f.x, f.y, 0, f.x, f.y, 200);
            glow.addColorStop(0, `hsla(${f.hue},100%,75%,${f.life * .22})`);
            glow.addColorStop(1, 'transparent');
            g.fillStyle = glow;
            g.fillRect(f.x - 200, f.y - 200, 400, 400);
        }
        rockets = rockets.filter(r => {
            r.y -= Math.max(5, (r.y - r.to) * .045);
            r.x += r.sway;
            spark({ x: r.x, y: r.y + 6, vx: rand(-.4, .4), vy: rand(.5, 1.8), hue: r.hue, light: 80, fade: .06, size: 1.6 });
            if (r.y > r.to + 6) return true;
            explode(r);
            return false;
        });

        const born = [];
        sparks = sparks.filter(s => (s.life -= s.fade) > 0);
        for (const s of sparks) {
            const fromX = s.x, fromY = s.y;
            if (s.tx !== undefined) {
                s.x += (s.tx - s.x) * .09;
                s.y += (s.ty - s.y) * .09;
                if (s.life < .35) s.ty += 1.1;
            } else {
                s.x += s.vx;
                s.y += s.vy;
                s.vx *= s.drag;
                s.vy = s.vy * s.drag + s.gravity;
                if (s.split && s.life < s.split) { // crossette: one star becomes four
                    for (let i = 0; i < 4; i++) born.push({ x: s.x, y: s.y, vx: Math.cos(i * 1.571) * 2.4, vy: Math.sin(i * 1.571) * 2.4, hue: s.hue + 40, fade: .022 });
                    s.life = 0;
                }
            }
            if (s.blink && s.life < .7 && Math.random() < .55) continue;
            const hot = s.life > .85 && s.tx === undefined ? 92 : s.light; // white-hot at first
            g.strokeStyle = `hsla(${s.hue},${s.sat}%,${hot}%,${Math.min(1, Math.max(0, s.life) * 1.5)})`;
            g.lineWidth = s.size;
            g.lineCap = 'round';
            g.beginPath();
            g.moveTo(fromX, fromY);
            g.lineTo(s.x + .4, s.y + .4);
            g.stroke();
        }
        if (born.length) { born.forEach(spark); crackle(0, 6, .25); }
        g.globalCompositeOperation = 'source-over';
    }

    // takes over from the old short burst, and keeps going
    fireworks = () => {
        if (running || calm || Date.now() >= ENDS) return;
        running = true;
        fit();
        wake();
        requestAnimationFrame(frame);
    };
    function finish() {
        running = false;
        g.clearRect(0, 0, W, H);
        audio?.suspend();
    }
    const check = () => {
        if (running && Date.now() >= ENDS) finish();
        else if (open) fireworks();
    };
    check();
    setInterval(check, 500);
})();
