// ===== New sky colors =====
const recolor = (key, top, low) => Object.assign(SCENES[key], { top, low });
recolor('fiesta', '#14040c', '#c2471c');
recolor('moonlight', '#02030d', '#33306e');
recolor('northern', '#020b14', '#11805f');
recolor('fireworks', '#0d0216', '#7a1f5c');
recolor('dusk', '#1b1036', '#e07a5f');

// ===== Sky full of lanterns =====
const crowd = Array.from({ length: 70 }, (_, i) => {
    const x = (i * 97) % 680, y = (i * 53) % 420, s = 0.25 + ((i * 7) % 10) / 14;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="animation-delay:-${i % 9}s">
        <circle r="24" fill="#ff9a2e" opacity=".16"/><path d="M0-15C11-15 15-6 14 4L9 14H-9L-14 4C-15-6-11-15 0-15Z" fill="#ff9d3c"/>
        <ellipse cy="8" rx="3" ry="5" fill="#fff0b8"/></g></g>`;
}).join('');
SCENES.lanterns = { label: 'Lantern sea', top: '#030208', low: '#2a120c', art: crowd };

let currentSky = 'moonlight';
const basePaint = paintSky;
paintSky = key => {
    currentSky = SCENES[key] ? key : 'moonlight';
    basePaint(currentSky);
};
if ($('welcome')) welcomePage();

// ===== Share popup =====
const shareLink = () => location.hostname === '127.0.0.1'
    ? location.origin + location.pathname + '?s=' + slug
    : location.origin + '/a/' + slug;

function storyImage() {
    const canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1920;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];
    const fill = g.createLinearGradient(0, 0, 0, 1920);
    fill.addColorStop(0.2, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, 1080, 1920);
    g.fillStyle = '#ffc46b';
    for (let i = 0; i < 60; i++) {
        g.beginPath();
        g.arc((i * 197) % 1080, (i * 331) % 1920, 2 + (i % 4), 0, 7);
        g.fill();
    }
    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="700" height="910" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            g.drawImage(picture, 190, 420);
            g.textAlign = 'center';
            g.fillStyle = '#fff4dc';
            g.font = '700 46px Quicksand, sans-serif';
            g.fillText('Liwanag', 540, 150);
            g.font = '500 78px Quicksand, sans-serif';
            g.fillText(owner + '’s Lantern', 540, 320, 980);
            g.font = '500 54px Quicksand, sans-serif';
            g.fillText('Send me a lantern for 2027', 540, 1480);
            g.font = '34px Quicksand, sans-serif';
            g.fillText(shareLink().replace(/^https?:\/\//, ''), 540, 1580, 980);
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
}

async function openShare() {
    const box = document.createElement('dialog');
    box.id = 'share';
    box.innerHTML = `<img alt="Your story picture"><button id="story">Share to story</button>
        <button id="copy">Copy link</button><button id="closeShare">Close</button><p aria-live="polite"></p>`;
    document.body.append(box);
    box.onclose = () => box.remove();
    box.showModal();

    const blob = await storyImage();
    const file = new File([blob], 'liwanag-story.png', { type: 'image/png' });
    box.querySelector('img').src = URL.createObjectURL(blob);
    const say = text => box.querySelector('p').textContent = text;

    $('closeShare').onclick = () => box.close();
    $('copy').onclick = async () => {
        await navigator.clipboard.writeText(shareLink());
        say('Link copied');
        setTimeout(() => say(''), 2500);
    };
    $('story').onclick = () => {
        if (navigator.canShare && navigator.canShare({ files: [file] })) {
            navigator.clipboard.writeText(shareLink()).catch(() => {});
            say('In Instagram, add the Link sticker and paste your link.');
            navigator.share({ files: [file] }).catch(() => {});
        } else {
            const download = document.createElement('a');
            download.href = box.querySelector('img').src;
            download.download = file.name;
            download.click();
            say('Picture saved. Post it from your phone and add your link.');
        }
    };
}

// ===== Owner page =====
if (!friendSlug) {
    $('link').textContent = 'Share the link';
    $('link').onclick = openShare;
    $('mine').closest('label').hidden = true;
    $('dots').addEventListener('click', () => $('see').hidden = !open);
    document.body.style.setProperty('--mine', 'transparent');
}

// ===== Calmer, well spaced lanterns =====
let seed = 7;
const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;

const lantern = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><g class="drift" style="animation-delay:-${(chance() * 8).toFixed(1)}s">
    <circle r="30" fill="#ff9a2e" opacity=".12"/><path d="M-11-17Q0-21 11-17L14 4L9 15Q0 17-9 15L-14 4Z" fill="#ffa64d"/>
    <path d="M-7 0Q0-6 7 0L6 14Q0 16-6 14Z" fill="#ffd27a"/><ellipse cy="12" rx="4" ry="3" fill="#fff6d5"/></g></g>`;

// keep a minimum gap, and leave the middle clear for words
function spread(count, gap) {
    const spots = [];
    for (let tries = 0; spots.length < count && tries < 3000; tries++) {
        const x = 20 + chance() * 640, y = 25 + chance() * 370;
        const middle = x > 190 && x < 490 && y > 95 && y < 340;
        if (!middle && spots.every(p => Math.hypot(p[0] - x, p[1] - y) > gap)) spots.push([x, y]);
    }
    return spots.map(([x, y]) => lantern(x.toFixed(0), y.toFixed(0), (0.4 + chance() * 0.55).toFixed(2))).join('');
}

SCENES.lanterns.art = spread(24, 80);

const sparks = Array.from({ length: 260 }, () =>
    `<circle cx="${(chance() * 680).toFixed(0)}" cy="${(chance() ** 0.8 * 400).toFixed(0)}" r="${(0.6 + chance() * 1.8).toFixed(1)}" fill="${chance() > 0.4 ? '#ffb35c' : '#ff7a59'}" opacity="${(0.25 + chance() * 0.65).toFixed(2)}"/>`).join('');
SCENES.wishing = {
    label: 'Wishing night', top: '#120c2c', low: '#4a2350',
    art: sparks + spread(9, 120) + '<path fill="#150e2b" d="M0 440V395Q120 355 230 385Q340 335 450 380T680 375V440Z"/>'
};

// ===== No key screen: go straight to sharing =====
createSky = async (name, scene) => {
    $('use').disabled = true;
    const { data, error } = await db.rpc('create_sky', { p_name: name });
    if (error) {
        console.error(error);
        $('use').disabled = false;
        $('problem').textContent = 'Could not create your sky. Try again.';
        return;
    }
    const { sky_link, sky_key } = data[0];
    remember({ owner: name, slug: sky_link, code: sky_key });
    const saved = await db.rpc('set_scene', { p_slug: sky_link, p_key: sky_key, p_scene: scene });
    if (saved.error) console.error(saved.error);
    location.reload();
};

if (!friendSlug) {
    // the code and key stay available as a backup in the menu
    const backup = document.createElement('button');
    backup.textContent = 'Copy backup key';
    backup.onclick = async () => {
        await navigator.clipboard.writeText('Sky code: ' + slug + '\nSecret key: ' + pass);
        backup.textContent = 'Copied. Keep it private.';
    };
    $('code').hidden = true;
    $('menu').append(backup);

}

// repaint once all the new skies exist
if (friendSlug || slug) {
    db.rpc('sky_scene', { p_slug: friendSlug || slug }).then(({ data }) => {
        if (data) paintSky(data);
    });
}

// ===== Open your sky with the secret key only =====
askKey = () => {
    panel(`<h2>Open your sky</h2>
        <input id="oldKey" placeholder="Secret key" autocomplete="off">
        <button id="enter">Open</button>
        <button id="home" class="plain">Back</button>
        <p id="problem"></p>`);
    $('home').onclick = welcomePage;
    $('enter').onclick = async () => {
        const key = $('oldKey').value.trim().toUpperCase();
        const { data, error } = await db.rpc('find_sky', { p_key: key });
        if (error || !data.length) {
            $('problem').textContent = 'That key doesn’t match any sky.';
            return;
        }
        remember({ owner: data[0].owner_name, slug: data[0].sky_link, code: key });
        location.reload();
    };
};
if ($('welcome')) welcomePage();

if (!friendSlug) {
    const copyKey = [...$('menu').querySelectorAll('button')].find(b => b.textContent === 'Copy backup key');
    if (copyKey) copyKey.onclick = async () => {
        await navigator.clipboard.writeText(pass);
        copyKey.textContent = 'Copied. Keep it private.';
    };
}

// ===== “Your lantern” on the friend page =====
if (friendSlug) {
    const store = 'liwanag_mine_' + friendSlug;
    const mine = () => JSON.parse(localStorage.getItem(store) || '[]');
    let fresh = null;

    async function markMine() {
        if (!mine().length) return;
        const { data, error } = await db.rpc('sky_designs', { p_slug: friendSlug });
        if (error) return;
        if (typeof showCrowd === 'function') await showCrowd();
        const lanterns = document.querySelectorAll('#crowd .l');
        data.forEach((row, i) => {
            const el = lanterns[i];
            if (!el || !mine().includes(row.id) || el.classList.contains('mine')) return;
            el.classList.add('mine');
            el.tabIndex = 0;
            const tag = document.createElement('span');
            tag.className = 'yours';
            tag.textContent = 'Your lantern';
            el.append(tag);
            // show the label for a few seconds on hover, tap or keyboard focus
            const peek = () => {
                el.classList.add('peek');
                clearTimeout(el.hideTag);
                el.hideTag = setTimeout(() => el.classList.remove('peek'), 3000);
            };
            ['pointerenter', 'click', 'focus'].forEach(type => el.addEventListener(type, peek));
            if (row.id === fresh) {
                el.classList.add('fresh');
                el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                setTimeout(() => el.classList.remove('fresh'), 4000);
            }
        });
    }

    // remember the lantern this device just sent
    const rpc = db.rpc.bind(db);
    db.rpc = async (name, args) => {
        const result = await rpc(name, args);
        if (name === 'send_lantern' && !result.error && result.data) {
            fresh = result.data;
            localStorage.setItem(store, JSON.stringify([...mine(), fresh]));
            setTimeout(markMine, 300);
        }
        return result;
    };
    setTimeout(markMine, 800);
    setInterval(markMine, 10000);
}

// ===== Square share card =====
storyImage = () => {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 1080;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];
    const gradient = () => {
        const fill = g.createLinearGradient(0, 0, 0, 1080);
        fill.addColorStop(0.15, sky.top);
        fill.addColorStop(1, sky.low);
        return fill;
    };
    g.fillStyle = '#07060f';
    g.fillRect(0, 0, 1080, 1080);

    // rounded card
    g.beginPath();
    if (g.roundRect) g.roundRect(40, 40, 1000, 1000, 72);
    else g.rect(40, 40, 1000, 1000);
    g.fillStyle = gradient();
    g.fill();
    g.strokeStyle = '#ffffff26';
    g.lineWidth = 2;
    g.stroke();

    g.fillStyle = '#ffd27a';
    for (let i = 0; i < 46; i++) {
        g.globalAlpha = 0.25 + (i % 5) / 9;
        g.beginPath();
        g.arc(80 + (i * 197) % 920, 80 + (i * 331) % 920, 1.5 + (i % 3), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="520" height="560" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            const write = (text, y, font, color) => {
                g.font = font + ' Quicksand, sans-serif';
                g.fillStyle = color;
                g.fillText(text, 540, y, 900);
            };
            g.textAlign = 'center';
            write('L I W A N A G', 120, '700 28px', '#ffd166');
            write(owner + '’s Lantern', 210, '500 66px', '#fff4dc');
            g.drawImage(picture, 280, 240);
            write('Send me a lantern for 2027', 885, '500 42px', '#fff4dc');
            write(shareLink().replace(/^https?:\/\//, ''), 955, '28px', '#c5cdea');
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
};

// ===== Cleaner share popup =====
const shareCard = async () => {
    const box = document.createElement('dialog');
    box.id = 'share';
    box.innerHTML = `<button id="closeShare" aria-label="Close">✕</button>
        <img alt="Your lantern card">
        <button id="story" disabled>Share to story</button>
        <div class="pair"><button id="save" disabled>Save image</button><button id="copy">Copy link</button></div>
        <p aria-live="polite"></p>`;
    document.body.append(box);
    box.onclose = () => box.remove();
    box.showModal();

    let timer;
    const say = (text, time = 2500) => {
        box.querySelector('p').textContent = text;
        clearTimeout(timer);
        timer = setTimeout(() => box.querySelector('p').textContent = '', time);
    };
    $('closeShare').onclick = () => box.close();
    $('copy').onclick = async () => {
        await navigator.clipboard.writeText(shareLink());
        say('Link copied');
    };

    const phone = matchMedia('(pointer: coarse)').matches;
    // named after the sky, minus characters that file names cannot have
    const skyName = owner.replace(/[\\/:*?"<>|]/g, '').trim();
    let file, url;
    const draw = async () => {
        const blob = await storyImage();
        file = new File([blob], (skyName ? skyName + '’s Lantern' : 'My Lantern') + '.png', { type: 'image/png' });
        URL.revokeObjectURL(url);
        url = URL.createObjectURL(blob);
        if (!phone) return box.querySelector('img').src = url;
        // a plain data picture can be saved with press and hold, even inside chat apps
        const reader = new FileReader();
        reader.onload = () => box.querySelector('img').src = reader.result;
        reader.readAsDataURL(blob);
    };

    const save = () => {
        const download = document.createElement('a');
        download.href = url;
        download.download = file.name;
        download.click();
        say('Image saved');
    };
    const byHand = () => say('This browser can’t send the picture to Instagram. Press and hold the picture to save it, then add it to your story.', 15000);
    $('save').onclick = save;
    $('story').onclick = () => {
        if (!phone) return save();
        navigator.clipboard?.writeText(shareLink()).catch(() => {});
        if (!navigator.canShare?.({ files: [file] })) return byHand();
        say('Choose Instagram, then Stories. Add the Link sticker and paste your link.', 12000);
        navigator.share({ files: [file] }).catch(error => { if (error.name !== 'AbortError') byHand(); });
    };
    await draw();
    $('save').disabled = $('story').disabled = false;
};

if (!friendSlug) $('link').onclick = shareCard;

// ===== 4:5 lantern poster, edge to edge =====
storyImage = () => {
    const W = 1080, H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(540, 660, 40, 540, 660, 520);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 80; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const lanternPicture = (color) => new Promise(done => {
        const svg = art({ shape: 'sky', color, candle: 'gold' })
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
            .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
        const picture = new Image();
        picture.onload = () => done(picture);
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });

    return Promise.all([lanternPicture('orange'), lanternPicture('gold')]).then(([main, small]) => new Promise(done => {
        const place = (picture, x, y, width, tilt, alpha) => {
            g.save();
            g.globalAlpha = alpha;
            g.translate(x, y);
            g.rotate(tilt);
            g.drawImage(picture, -width / 2, -width * 0.54, width, width * 1.077);
            g.restore();
        };
        place(small, 170, 560, 230, -0.14, 0.75);
        place(small, 920, 480, 170, 0.16, 0.6);
        place(small, 880, 930, 260, 0.08, 0.85);
        place(main, 540, 660, 640, -0.04, 1);

        const write = (text, y, font, color) => {
            g.font = font + ' Quicksand, sans-serif';
            g.fillStyle = color;
            g.fillText(text, 540, y, 940);
        };
        g.textAlign = 'center';
        write('L I W A N A G   2 0 2 7', 100, '700 26px', '#ffd166');
        write(owner + '’s', 205, '500 92px', '#fff4dc');
        write('lantern sky', 290, '300 68px', '#fff4dc');
        write('Send me a little light', 1145, '500 48px', '#fff4dc');

        const link = shareLink().replace(/^https?:\/\//, '');
        g.font = '30px Quicksand, sans-serif';
        const wide = Math.min(g.measureText(link).width + 80, 960);
        g.beginPath();
        if (g.roundRect) g.roundRect(540 - wide / 2, 1195, wide, 72, 36);
        else g.rect(540 - wide / 2, 1195, wide, 72);
        g.fillStyle = '#ffffff1f';
        g.fill();
        write(link, 1241, '30px', '#fff4dc');
        canvas.toBlob(done, 'image/png');
    }));
};

// icons and labels for the new buttons
const dressButtons = () => {
    $('story').innerHTML = 'Share to story';
    $('save').innerHTML = '<span aria-hidden="true">↓</span><small>Save</small>';
    $('copy').innerHTML = '<span aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/></svg></span><small>Copy link</small>';
};
if (!friendSlug) $('link').onclick = () => { shareCard(); dressButtons(); };

// ===== Share button follows the chosen sky =====
const BUTTON_COLORS = {
    fiesta: ['#ffd166', '#ff7a3d'],
    moonlight: ['#e6e9ff', '#a9a4f5'],
    northern: ['#c9ffe8', '#4fd1a5'],
    fireworks: ['#ffd1f0', '#d98cff'],
    dusk: ['#ffe0b0', '#f58f7c'],
    lanterns: ['#ffe29a', '#ffa64d'],
    wishing: ['#ffd9a0', '#e58bc0']
};

if (!friendSlug) $('link').onclick = () => {
    shareCard();
    dressButtons();
    $('save').hidden = true;
    const [from, to] = BUTTON_COLORS[currentSky] || BUTTON_COLORS.moonlight;
    $('story').style.background = `linear-gradient(100deg, ${from}, ${to})`;
};

// ===== Wide lantern card =====
storyImage = () => {
    const W = 1440, H = 1080;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(1050, 520, 40, 1050, 520, 520);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 80; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const svg = art({ shape: 'sky', color: 'orange', candle: 'gold' })
        .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
        .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"');
    const picture = new Image();
    return new Promise(done => {
        picture.onload = () => {
            const place = (x, y, width, tilt, alpha) => {
                g.save();
                g.globalAlpha = alpha;
                g.translate(x, y);
                g.rotate(tilt);
                g.drawImage(picture, -width / 2, -width * 0.54, width, width * 1.077);
                g.restore();
            };
            place(1310, 210, 190, 0.15, 0.55);
            place(800, 850, 170, -0.14, 0.6);
            place(1050, 520, 600, -0.04, 1);

            const write = (text, y, font, color, width = 640) => {
                g.font = font + ' Quicksand, sans-serif';
                g.fillStyle = color;
                g.fillText(text, 100, y, width);
            };
            g.textAlign = 'left';
            write('L I W A N A G   2 0 2 7', 180, '700 28px', '#ffd166');
            write(owner + '’s', 430, '500 112px', '#fff4dc');
            write('lantern sky', 535, '300 86px', '#fff4dc');
            write('Send me a little light', 650, '500 42px', '#ffd9b0');
            write(location.host, 975, '32px', '#fff4dc', 1240);
            canvas.toBlob(done, 'image/png');
        };
        picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    });
};

// ===== Help button =====
const help = document.createElement('button');
help.id = 'help';
help.textContent = '?';
help.setAttribute('aria-label', 'How Liwanag works');
if ($('dots')) $('dots').before(help);
else document.body.append(help);

function popup(html) {
    const box = document.createElement('dialog');
    box.className = 'card-pop';
    box.innerHTML = html;
    box.onclose = () => box.remove();
    document.body.append(box);
    box.showModal();
    return box;
}

help.onclick = () => {
    const box = popup(`<h2>How Liwanag works</h2>
        <ol>
            <li><b>Light your sky</b>Enter your name, pick a sky and share your link. Keep your backup key private.</li>
            <li><b>Send a lantern</b>Open a friend’s link, design your lantern, write, pick a song and release it.</li>
            <li><b>Open at midnight</b>The sky’s owner reads the lanterns from January 1, 2027, Philippine time.</li>
        </ol>
        <p>Want to change yours? Before midnight, tap your own lantern, delete it, then make a new one.</p>
        <button>Got it</button>`);
    box.querySelector('button').onclick = () => box.close();
};

// ===== Delete your own lantern =====
if (friendSlug) {
    const tokenStore = 'liwanag_tokens_' + friendSlug;
    const tokens = () => JSON.parse(localStorage.getItem(tokenStore) || '{}');

    // give each new lantern a private delete code
    const send = db.rpc;
    db.rpc = async (name, args) => {
        if (name !== 'send_lantern') return send(name, args);
        const token = crypto.randomUUID();
        const result = await send(name, { ...args, p_design: { ...args.p_design, token } });
        if (!result.error && result.data) {
            localStorage.setItem(tokenStore, JSON.stringify({ ...tokens(), [result.data]: token }));
        }
        return result;
    };

    document.addEventListener('click', async event => {
        const lanternEl = event.target.closest('#crowd .l.mine');
        if (!lanternEl) return;
        const index = [...document.querySelectorAll('#crowd .l')].indexOf(lanternEl);
        const { data } = await db.rpc('sky_designs', { p_slug: friendSlug });
        const id = data?.[index]?.id;
        const token = tokens()[id];
        if (!token || document.querySelector('.card-pop')) return;

        const box = popup(`<h2>Your lantern</h2>
            <p>Delete it? Your message will be gone for good.</p>
            <button class="danger">Delete lantern</button>
            <button class="keep">Keep it</button>`);
        box.querySelector('.keep').onclick = () => box.close();
        box.querySelector('.danger').onclick = async () => {
            const { data: gone, error } = await db.rpc('delete_lantern', { p_id: id, p_token: token });
            if (error || !gone) {
                box.querySelector('p').textContent = 'It couldn’t be deleted. Try again.';
                return;
            }
            const key = 'liwanag_mine_' + friendSlug;
            const left = JSON.parse(localStorage.getItem(key) || '[]').filter(x => x !== id);
            localStorage.setItem(key, JSON.stringify(left));
            location.reload();
        };
    });
}

// ===== Welcome-page guide =====
document.body.append(help);

help.onclick = () => {
    const steps = [
        ['1', 'Create your sky', 'Type your name and choose a background.'],
        ['2', 'Share your link', 'Send it to the people you want to hear from.'],
        ['3', 'Send a lantern', 'On a friend’s link, design it, write and add a song.'],
        ['4', 'Open at midnight', 'Lanterns open on January 1, 2027, Philippine time.']
    ].map(([icon, title, text]) =>
        `<li><span aria-hidden="true">${icon}</span><div><b>${title}</b>${text}</div></li>`).join('');
    const box = popup(`<h2>How it works</h2>
        <ul class="guide">${steps}</ul>
        <p><b>Changing your lantern?</b> Before midnight, tap your own lantern on the same browser, delete it and send a new one.</p>
        <p><b>Keep your key.</b> In your sky, tap ⋯ then Copy backup key.</p>
        <button>Got it</button>`);
    box.querySelector('button').onclick = () => box.close();
};

// keep the guide scrolled to its title when it opens
const openGuide = help.onclick;
help.onclick = () => {
    openGuide();
    const box = document.querySelector('.card-pop');
    box.classList.add('wide');
    box.scrollTop = 0;
};

// ===== "Open your sky" pop-up =====

// accepts a bare code, or a whole shared link (/a/code or ?s=code)
const readCode = text => {
    const t = text.trim().toLowerCase();
    const found = t.match(/(?:\/a\/|[?&]s=)([a-z0-9-]+)/);
    return found ? found[1] : t.replace(/^\/+|\/+$/g, '');
};

askKey = () => {
    if (document.querySelector('.key-pop')) return;

    const box = popup(`
        <button type="button" class="x" aria-label="Close">✕</button>
        <div class="glow">${art({ shape: 'sky', color: 'orange', candle: 'gold' })}</div>
        <h2>Welcome back</h2>
        <p>Light up your sky again.</p>
        <form novalidate>
            <label for="popCode">Shared link code</label>
            <input id="popCode" placeholder="e.g. 9sp12" autocomplete="off" autocapitalize="none" spellcheck="false">
            <label for="popKey">Secret key</label>
            <div class="secret">
                <input id="popKey" type="password" placeholder="Only you have this" autocomplete="off" autocapitalize="characters" spellcheck="false">
                <button type="button" class="eye" aria-pressed="false">Show</button>
            </div>
            <p class="oops" aria-live="polite"></p>
            <button class="open" disabled>Open my sky</button>
        </form>`);
    box.classList.add('key-pop');

    const find = s => box.querySelector(s);
    const code = find('#popCode'), key = find('#popKey'), go = find('.open'), oops = find('.oops'), eye = find('.eye');
    let busy = false;

    const check = () => {
        go.disabled = busy || !readCode(code.value) || !key.value.trim();
        oops.textContent = '';
    };
    code.oninput = key.oninput = check;

    // a pasted link shrinks to just the code
    code.onchange = () => code.value = readCode(code.value);
    code.onpaste = () => setTimeout(() => {
        code.value = readCode(code.value);
        check();
        key.focus();
    });

    eye.onclick = () => {
        const show = key.type === 'password';
        key.type = show ? 'text' : 'password';
        eye.textContent = show ? 'Hide' : 'Show';
        eye.setAttribute('aria-pressed', show);
    };
    // shrink and drift away before closing (X button or Esc)
    const dismiss = () => {
        box.classList.remove('shake');
        box.classList.add('bye');
        setTimeout(() => box.close(), 250);
    };
    find('.x').onclick = dismiss;
    box.oncancel = event => {
        event.preventDefault();
        dismiss();
    };

    const fail = message => {
        busy = false;
        go.textContent = 'Open my sky';
        check();
        oops.textContent = message;
        box.classList.remove('shake');
        void box.offsetWidth; // restart the animation
        box.classList.add('shake');
    };

    find('form').onsubmit = async event => {
        event.preventDefault();
        if (go.disabled) return;
        busy = true;
        go.disabled = true;
        go.textContent = 'Finding your sky…';

        const sky = readCode(code.value), secret = key.value.trim().toUpperCase();
        try {
            const match = await db.rpc('check_key', { p_slug: sky, p_key: secret });
            if (match.error) return fail('Something went wrong. Please try again.');
            if (!match.data) return fail('That code and key don’t match.');

            const info = await db.rpc('sky_info', { p_slug: sky });
            if (info.error || !info.data.length) return fail('Something went wrong. Please try again.');

            remember({ owner: info.data[0].owner_name, slug: sky, code: secret });
            go.textContent = 'Welcome back, ' + info.data[0].owner_name;
            box.classList.add('lit');
            setTimeout(() => location.reload(), 1100);
        } catch (e) {
            console.error(e);
            fail('Could not connect. Check your internet.');
        }
    };

    code.focus();
};

// redraw the welcome page so its button uses the new pop-up
if ($('welcome')) welcomePage();

// ===== More lanterns on the welcome page =====
const extraLanterns = [
    { shape: 'round', color: 'gold', pattern: 'stars' },
    { shape: 'heart', color: 'rose', pattern: 'plain', tassel: 'tassel' },
    { shape: 'sky', color: 'orange' },
    { shape: 'drum', color: 'violet', pattern: 'moons', tassel: 'tassel' },
    { shape: 'diamond', color: 'teal', pattern: 'plain', tassel: 'tassel' },
    { shape: 'sky', color: 'pink', pattern: 'hearts' },
    { shape: 'tulip', color: 'red', pattern: 'flowers' },
    { shape: 'sky', color: 'gold' },
    { shape: 'round', color: 'blue', pattern: 'stars' },
    { shape: 'sky', color: 'orange' }
];

const plainWelcome = welcomePage;
welcomePage = () => {
    plainWelcome();
    // added at the start so the text and button animations stay the same
    $('welcome').insertAdjacentHTML('afterbegin', extraLanterns.map((d, i) =>
        `<i class="deco extra e${i}" aria-hidden="true">${art({ candle: 'gold', ...d })}</i>`).join(''));
};
if ($('start')) welcomePage();

// ===== Back button on the sky picker =====
const plainPickSky = pickSky;
pickSky = (name, current, done, label) => {
    plainPickSky(name, current, done, label);
    const box = $('welcome');
    const back = document.createElement('button');
    back.className = 'plain back';
    back.innerHTML = '<span aria-hidden="true">←</span> Back';
    box.prepend(back);

    back.onclick = () => {
        // ignore extra taps, and taps while the sky is being created
        if (box.classList.contains('leaving') || $('use').disabled) return;
        box.classList.add('leaving');
        setTimeout(() => {
            box.classList.remove('leaving');
            if (slug) { // changing an existing sky: keep the old one
                paintSky(current);
                box.remove();
            } else {
                welcomePage();
            }
        }, 250);
    };
};

// ===== Friendly reminder when the name is empty =====
const plainAskName = askName;
askName = () => {
    plainAskName();
    const input = $('newName'), button = $('toSky'), next = button.onclick;

    const hint = document.createElement('div');
    hint.className = 'name-hint';
    hint.id = 'nameHint';
    hint.setAttribute('aria-live', 'polite');
    input.after(hint);
    input.placeholder = 'Your name';
    input.setAttribute('aria-describedby', 'nameHint');

    let timer;
    const clear = () => {
        clearTimeout(timer);
        hint.textContent = '';
        input.removeAttribute('aria-invalid');
    };

    button.onclick = () => {
        if (input.value.trim()) return next();
        clearTimeout(timer);
        timer = setTimeout(clear, 3000);
        hint.textContent = 'Please put your name to light your sky';
        input.setAttribute('aria-invalid', 'true');
        input.focus();
        if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
            input.animate({ translate: ['0', '-10px', '10px', '-6px', '6px', '0'] }, 400);
        }
    };
    input.oninput = clear;
    input.onkeydown = event => {
        if (event.key === 'Enter') button.click();
    };
};
if ($('start')) $('start').onclick = askName;

// ===== Share card: a tall story for phones =====
const onPhone = () => matchMedia('(pointer: coarse)').matches;
const wideCard = storyImage;

const toPicture = canvas => new Promise(done => canvas.toBlob(done, 'image/png'));

// 9:16, the shape of an Instagram story
async function tallCard() {
    const W = 1080, H = 1920;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const g = canvas.getContext('2d');
    const sky = SCENES[currentSky];

    const fill = g.createLinearGradient(0, 0, 0, H);
    fill.addColorStop(0.1, sky.top);
    fill.addColorStop(1, sky.low);
    g.fillStyle = fill;
    g.fillRect(0, 0, W, H);

    const glow = g.createRadialGradient(540, 880, 40, 540, 880, 560);
    glow.addColorStop(0, '#ffb14a66');
    glow.addColorStop(1, '#ffb14a00');
    g.fillStyle = glow;
    g.fillRect(0, 0, W, H);

    g.fillStyle = '#ffe3a8';
    for (let i = 0; i < 90; i++) {
        g.globalAlpha = 0.15 + (i % 6) / 10;
        g.beginPath();
        g.arc((i * 197 + 40) % W, (i * 353 + 25) % H, 1 + (i % 4), 0, 7);
        g.fill();
    }
    g.globalAlpha = 1;

    const picture = new Image();
    picture.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        art({ shape: 'sky', color: 'orange', candle: 'gold' })
            .replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="646" ')
            .replace('viewBox="0 0 100 130"', 'viewBox="-15 -5 130 140"'));
    await picture.decode();
    const place = (x, y, width, alpha) => {
        g.globalAlpha = alpha;
        g.drawImage(picture, x - width / 2, y - width * 0.54, width, width * 1.077);
        g.globalAlpha = 1;
    };
    place(160, 700, 190, 0.6);
    place(930, 1090, 220, 0.7);
    place(540, 880, 660, 1);

    const write = (text, y, font, color) => {
        g.textAlign = 'center';
        g.font = font + ' Quicksand, sans-serif';
        g.fillStyle = color;
        g.fillText(text, 540, y, 940);
    };
    write('L I W A N A G   2 0 2 7', 230, '700 30px', '#ffd166');
    write(owner + '’s', 370, '500 112px', '#fff4dc');
    write('lantern sky', 465, '300 80px', '#fff4dc');
    write('Send me a little light', 1335, '500 52px', '#fff4dc');
    write(location.host, 1480, '36px', '#c5cdea');
    return toPicture(canvas);
}

storyImage = () => onPhone() ? tallCard() : wideCard();

if (!friendSlug) {
    const openCard = $('link').onclick;
    $('link').onclick = () => {
        openCard();
        const chip = document.createElement('button');
        chip.id = 'codeChip';
        chip.innerHTML = '<span>Shared link code</span><b></b><em>Copy</em>';
        chip.querySelector('b').textContent = slug;
        const word = chip.querySelector('em');
        word.setAttribute('aria-live', 'polite');
        let timer;
        chip.onclick = async () => {
            await navigator.clipboard.writeText(slug);
            clearTimeout(timer);
            word.textContent = 'Copied ✓';
            chip.classList.add('copied');
            timer = setTimeout(() => {
                word.textContent = 'Copy';
                chip.classList.remove('copied');
            }, 2000);
        };
        $('story').before(chip);
    };
}

// ===== Lantern maker: tabs, own color picker, better surprise, song discs =====
const el = (tag, cls, text) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text !== undefined) node.textContent = text;
    return node;
};
const press = (cls, label, onclick) => {
    const b = el('button', cls, label);
    b.type = 'button';
    b.onclick = onclick;
    return b;
};

const TABS = ['shape', 'color', 'candle', 'pattern', 'tassel'];
const MARKS = { plain: '○', stars: '✦', flowers: '✿', hearts: '♥', moons: '☾', sparkles: '❉', snow: '❄\uFE0E', notes: '♫', suns: '☼' };
const TASSELS = ['#c9362b', '#d9a52b', '#e35d9d', '#8a6bd1', '#2a9d9a', '#4f86d9', '#fff4dc'];
let makerTab = 'shape', picking = null;

// ----- color math -----
const toHex = (h, s, v) => '#' + [5, 3, 1].map(n => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * v * (1 - s * Math.max(0, Math.min(k, 4 - k, 1)))).toString(16).padStart(2, '0');
}).join('');
const toHsv = hex => {
    const [r, g, b] = rgb(hex.slice(1)).map(n => n / 255);
    const max = Math.max(r, g, b), d = max - Math.min(r, g, b);
    const h = !d ? 0 : max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4;
    return [h * 60, max ? d / max : 0, max];
};
const shown = key => /^#/.test(pick[key] || '') ? pick[key] : (key === 'color' ? C[pick.color] : key === 'candle' ? F[pick.candle] : '#c9362b');

function picker(key) {
    const before = pick[key];
    let [h, s, v] = toHsv(shown(key));
    const box = el('div', 'picker');
    box.innerHTML = `<div class="sv" tabindex="0" role="application" aria-label="Shade. Use the arrow keys"><i></i></div>
        <input class="hue" type="range" min="0" max="359" aria-label="Hue">
        <div class="codes"><span class="dotc"></span>
            <label class="hex">HEX<input maxlength="7" spellcheck="false"></label>
            <label>R<input inputmode="numeric" maxlength="3"></label>
            <label>G<input inputmode="numeric" maxlength="3"></label>
            <label>B<input inputmode="numeric" maxlength="3"></label></div>
        <div class="pickfoot"><span class="about"><b></b><a></a></span></div>`;
    const find = q => box.querySelector(q);
    const sv = find('.sv'), hue = find('.hue'), [hex, r, g, b] = box.querySelectorAll('.codes input');

    const paint = (typing) => {
        const value = toHex(h, s, v);
        sv.style.backgroundColor = toHex(h, 1, 1);
        sv.firstChild.style.left = s * 100 + '%';
        sv.firstChild.style.top = (1 - v) * 100 + '%';
        hue.value = h;
        find('.dotc').style.background = value;
        find('.pickfoot b').textContent = colorName(value).replace(/ \(.*/, '');
        const link = find('.about a');
        link.textContent = `${value.toUpperCase()} · RGB ${rgb(value.slice(1)).join(', ')}`;
        if (typing !== hex) hex.value = value.toUpperCase();
        rgb(value.slice(1)).forEach((n, i) => { if (typing !== [r, g, b][i]) [r, g, b][i].value = n; });
    };
    const use = typing => {
        paint(typing);
        pick[key] = toHex(h, s, v);
        $('prev').innerHTML = art(pick);
    };
    const drag = e => {
        const area = sv.getBoundingClientRect(), limit = n => Math.max(0, Math.min(1, n));
        s = limit((e.clientX - area.left) / area.width);
        v = 1 - limit((e.clientY - area.top) / area.height);
        use();
    };
    sv.onpointerdown = e => { sv.setPointerCapture(e.pointerId); drag(e); };
    sv.onpointermove = e => { if (sv.hasPointerCapture(e.pointerId)) drag(e); };
    sv.onkeydown = e => {
        const move = { ArrowLeft: [-.05, 0], ArrowRight: [.05, 0], ArrowUp: [0, .05], ArrowDown: [0, -.05] }[e.key];
        if (!move) return;
        e.preventDefault();
        s = Math.max(0, Math.min(1, s + move[0]));
        v = Math.max(0, Math.min(1, v + move[1]));
        use();
    };
    hue.oninput = () => { h = +hue.value; use(); };
    hex.oninput = () => {
        const found = hex.value.trim().match(/^#?([0-9a-f]{6})$/i);
        if (found) { [h, s, v] = toHsv('#' + found[1]); use(hex); }
    };
    [r, g, b].forEach(input => input.oninput = () => {
        const parts = [r, g, b].map(i => Math.max(0, Math.min(255, parseInt(i.value, 10) || 0)));
        [h, s, v] = toHsv('#' + parts.map(n => n.toString(16).padStart(2, '0')).join(''));
        use(input);
    });

    const close = () => { picking = null; options(); };
    find('.pickfoot').append(
        press('soft', 'Cancel', () => { pick[key] = before; close(); }),
        press('main', 'Done', close));
    paint();
    return box;
}

// ----- the five tabs -----
// the little tiles keep one plain look, so only the big preview changes
const PLAIN = { shape: 'round', color: 'orange', candle: 'orange', pattern: 'plain', tassel: 'none' };
function swatches(key, list) {
    const row = el('div', 'swatches');
    list.forEach(([value, color]) => {
        const b = press('swatch', '', () => { pick[key] = value; options(); });
        b.style.background = color;
        b.setAttribute('aria-label', value[0] === '#' ? colorName(value) : value);
        b.setAttribute('aria-pressed', (pick[key] || '#c9362b') === value);
        row.append(b);
    });
    const own = press('swatch own', '+', () => { picking = key; options(); });
    own.setAttribute('aria-label', 'Make your own color');
    own.setAttribute('aria-pressed', /^#/.test(pick[key] || '') && !list.some(x => x[0] === pick[key]));
    row.append(own);
    return row;
}

function tiles(key, icon) {
    const row = el('div', 'tiles ' + key);
    O[key].forEach(value => {
        const b = press('tile', '', () => { pick[key] = value; options(); });
        const picture = el('span');
        picture.innerHTML = icon(value);
        b.append(picture, el('small', '', value));
        b.setAttribute('aria-pressed', pick[key] === value);
        row.append(b);
    });
    return row;
}

// the design every lantern starts with
const START = { shape: 'sky', color: 'orange', candle: 'orange', pattern: 'plain', tassel: 'none' };

// shows “Back to original” whenever the lantern is not the starting one
function showUndo() {
    const changed = Object.keys(START).some(key => pick[key] !== START[key]);
    if (!changed) return;
    $('prev').append(press('undo', 'Back to original', () => {
        pick = { ...START };
        picking = null;
        options();
    }));
}

options = () => {
    $('prev').innerHTML = art(pick);
    showUndo();
    if (picking) return $('opts').replaceChildren(picker(picking));

    const bar = el('div', 'tabs');
    TABS.forEach(name => {
        const b = press('tab', name, () => { makerTab = name; options(); });
        b.setAttribute('aria-pressed', makerTab === name);
        bar.append(b);
    });

    const pane = el('div', 'pane');
    if (makerTab === 'shape') pane.append(tiles('shape', shape => art({ ...PLAIN, shape })));
    if (makerTab === 'color') pane.append(swatches('color', Object.entries(C)));
    if (makerTab === 'candle') pane.append(swatches('candle', Object.entries(F)));
    if (makerTab === 'pattern') pane.append(tiles('pattern', p => MARKS[p]));
    if (makerTab === 'tassel') {
        pane.append(tiles('tassel', tassel => art({ ...PLAIN, tassel })));
        if (pick.tassel !== 'none') pane.append(swatches('tc', TASSELS.map(c => [c, c])));
    }
    $('opts').replaceChildren(bar, pane);
};

// ----- Surprise me: a fresh design every time, with colors that go together -----
const SEEN = 'liwanag_surprises';
const bags = {};
// deals every choice once before any comes around again
const deal = (key, items, last) => {
    if (!bags[key]?.length) bags[key] = [...items].sort(() => Math.random() - .5);
    if (bags[key].length > 1 && bags[key].at(-1) === last) bags[key].reverse();
    return bags[key].pop();
};

const MOODS = [
    ['Ruby', 'Ember', 'Scarlet'], ['Amber', 'Sunset', 'Honey'], ['Golden', 'Sunlit', 'Marigold'],
    ['Spring', 'Meadow', 'Lime'], ['Jade', 'Emerald', 'Forest'], ['Lagoon', 'Sea glass', 'Aqua'],
    ['Sky', 'Ocean', 'Azure'], ['Midnight', 'Sapphire', 'Twilight'], ['Violet', 'Amethyst', 'Dreamy'],
    ['Plum', 'Orchid', 'Mystic'], ['Rose', 'Berry', 'Blush'], ['Cherry', 'Coral', 'Fiesta']
];
const ENDINGS = {
    plain: ['glow', 'dawn', 'light'], stars: ['wish', 'sky', 'sparkle'], flowers: ['garden', 'bloom', 'petals'],
    hearts: ['love', 'embrace', 'promise'], moons: ['night', 'dream', 'moon'], sparkles: ['magic', 'shimmer', 'burst'],
    snow: ['frost', 'snowfall', 'winter'], notes: ['song', 'melody', 'serenade'], suns: ['sunrise', 'warmth', 'day']
};
let lastHue = Math.random() * 360;

$('rand').onclick = () => {
    let seen = [];
    try { seen = JSON.parse(localStorage.getItem(SEEN)) || []; } catch (e) {}

    const shape = deal('shape', O.shape, pick.shape);
    const pattern = deal('pattern', O.pattern, pick.pattern);
    let hue, sat, light, tassel, code, tries = 0;
    do {
        hue = (lastHue + 60 + Math.random() * 240) % 360; // clearly different from the last one
        sat = .42 + Math.random() * .45; // soft to rich
        light = .62 + Math.random() * .36; // deep to bright
        tassel = Math.random() < .85 ? rnd(['fringe', 'long', 'both']) : 'none';
        code = [shape, pattern, tassel, hue / 4 | 0, sat * 10 | 0, light * 10 | 0].join('.');
    } while (seen.includes(code) && ++tries < 100);
    lastHue = hue;
    try { localStorage.setItem(SEEN, JSON.stringify([...seen, code].slice(-2000))); } catch (e) {}

    pick = {
        shape, pattern, tassel,
        color: toHex(hue, sat, light),
        candle: toHex(rnd([Math.random() * 60, 330 + Math.random() * 30, (hue + 25 + Math.random() * 40) % 360]), .45 + Math.random() * .4, 1),
        tc: toHex((hue + rnd([30, 120, 150, 180, 210, 240, 330]) + Math.random() * 20) % 360, .55 + Math.random() * .35, .8 + Math.random() * .2)
    };
    picking = null;
    options();

    const name = rnd(MOODS[hue / 30 | 0]) + ' ' + rnd(ENDINGS[pattern]);
    $('prev').append(el('em', 'look', name));
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        $('prev').querySelector('svg').animate(
            [{ scale: '.6', rotate: '-12deg', opacity: .2 }, { scale: '1.08', rotate: '4deg' }, { scale: '1', rotate: '0deg', opacity: 1 }], 500);
    }
};

// ----- close with an X -----
$('rand').textContent = 'Surprise me';
$('go').textContent = 'Write message →';
$('prevStep').textContent = '← Design';
$('cancel').textContent = '✕';
$('cancel').setAttribute('aria-label', 'Close');
const closeMaker = () => {
    $('make').classList.add('bye');
    setTimeout(() => {
        $('make').close();
        $('make').classList.remove('bye');
    }, 220);
};
$('cancel').onclick = closeMaker;
$('make').oncancel = e => { e.preventDefault(); closeMaker(); };

// ----- message screen: one question at a time -----
const writing = ['a', 'b', 'c'];
const writeBar = el('div', 'tabs');
let writeAt = 0;
const markFilled = () => [...writeBar.children].forEach((b, i) => b.classList.toggle('filled', !!$(writing[i]).value.trim()));
const writeTab = n => {
    writeAt = n;
    writing.forEach((id, i) => {
        $(id).closest('label').hidden = i !== n;
        writeBar.children[i].setAttribute('aria-pressed', i === n);
    });
    markFilled();
    showCount();
};
// characters in all three boxes together
// only used if no other file already provides chars()
if (typeof chars !== 'function') window.chars = () => ['a', 'b', 'c'].reduce((sum, id) => sum + $(id).value.length, 0);
function showCount() {
    const total = chars();
    $('count').textContent = `${total.toLocaleString()} / 4,000 characters`;
    $('count').style.color = total > 4000 ? '#ff9d94' : '';
}
writing.forEach(id => $(id).addEventListener('input', showCount));
['Moment', 'Message', 'Resolution'].forEach((name, i) => writeBar.append(press('tab', name, () => { writeTab(i); $(writing[i]).focus(); })));
$('a').closest('label').before(writeBar);
writing.forEach(id => $(id).addEventListener('input', markFilled));
$('n').placeholder = 'Name or “Anonymous”';
$('a').placeholder = 'The moment with you I won’t forget…';
$('b').placeholder = 'I just want to tell you that…';
$('c').placeholder = 'This 2027, I promise you…';

// footers and the song area
const designFoot = el('div', 'foot');
designFoot.append($('rand'), $('go'));
$('s1').append(designFoot);

const songBox = el('div', 'songbox');
$('q').closest('label').before(songBox);
songBox.append($('q').closest('label'), $('hits'), $('chosen'));
$('q').placeholder = 'Search a song or artist';
$('q').autocomplete = 'off';

const writeFoot = el('div', 'foot');
writeFoot.append($('prevStep'), $('send'));
$('s2').append(writeFoot);

const openMaker = $('add').onclick;
$('add').onclick = () => {
    makerTab = 'shape';
    picking = null;
    openMaker();
    writeTab(0);
};

// ----- real album covers from Apple's song search -----
// a cover is used only when the song, artist and album all match
const ALBUMS = {
    'Circles': /^hollywood.s bleeding/i,
    'Perfect': /^(÷|divide)/i,
    'Yellow': /^parachutes/i,
    'Tadhana': /^capacities/i,
    'Enchanted': /^speak now(?!.*taylor)/i,
    'Golden Hour': /^(this is what|golden hour)/i,
    'Photograph': /^(x|×)( |$)/i,
    'Count on Me': /^doo-wops/i,
    'A Thousand Years': /breaking dawn/i
};
const covers = new Map();
let lookups = 0;

function findCover([title, artist]) {
    const album = ALBUMS[title];
    if (!album) return Promise.resolve(null);
    if (!covers.has(title)) {
        covers.set(title, new Promise(done => {
            const name = 'liwanagCover' + lookups++, script = document.createElement('script');
            const finish = hit => {
                clearTimeout(timer);
                script.remove();
                window[name] = () => {};
                if (!hit) covers.delete(title); // try again next time
                done(hit);
            };
            const timer = setTimeout(finish, 8000, null);
            const plain = s => String(s).toLowerCase().replace(/[^a-z0-9]/g, '');
            window[name] = data => {
                const hit = data.results.find(r => plain(r.trackName).startsWith(plain(title))
                    && (plain(r.artistName).includes(plain(artist)) || (title === 'Tadhana' && r.artistName === 'UDD'))
                    && album.test(r.collectionName));
                finish(hit ? { img: hit.artworkUrl100.replace('100x100', '200x200'), link: hit.trackViewUrl } : null);
            };
            script.onerror = () => finish(null);
            script.src = 'https://itunes.apple.com/search?media=music&entity=song&limit=50&country=PH&callback='
                + name + '&term=' + encodeURIComponent(title + ' ' + artist);
            document.head.append(script);
        }));
    }
    return covers.get(title);
}

// ----- songs with a disc -----
const disc = ([title, artist]) => {
    const hue = [...title + artist].reduce((n, ch) => (n * 31 + ch.charCodeAt(0)) % 360, 0);
    const d = el('span', 'disc');
    d.setAttribute('aria-hidden', 'true');
    const middle = el('i', '', title[0]);
    middle.style.background = `linear-gradient(135deg, hsl(${hue} 80% 65%), hsl(${(hue + 60) % 360} 70% 45%))`;
    d.append(middle);
    findCover([title, artist]).then(hit => {
        if (!hit) return; // keep the letter disc
        middle.textContent = '';
        middle.style.background = `url("${hit.img}") center / cover`;
        d.classList.add('cover');
    });
    return d;
};
const plainCard = card;
card = (s, remove) => {
    const box = plainCard(s, remove);
    box.firstChild.replaceWith(disc(s));
    box.classList.add('songcard');
    findCover(s).then(hit => {
        if (!hit) return;
        const store = el('a', 'store', 'Apple Music ↗');
        store.href = hit.link;
        store.target = '_blank';
        store.rel = 'noopener';
        box.lastChild.before(store);
    });
    return box;
};
$('q').oninput = () => {
    const q = $('q').value.trim().toLowerCase();
    if (!q) return $('hits').replaceChildren();
    const found = SONGS.filter(s => s.join(' ').toLowerCase().includes(q));
    $('hits').replaceChildren(...(found.length ? found.map(s => {
        const b = press('hit', '', () => setSong(s));
        const words = el('span');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        b.append(disc(s), words);
        return b;
    }) : [el('p', 'nohit', 'No songs found yet. Try another word.')]));
};

// ===== One lantern per friend: delete the old one first =====
if (friendSlug) {
    const startMaking = $('add').onclick;
    const read = (name, empty) => JSON.parse(localStorage.getItem(name + friendSlug) || empty);

    $('add').onclick = async () => {
        if (document.querySelector('.card-pop')) return;
        const sent = read('liwanag_mine_', '[]');
        if (!sent.length) return startMaking();

        // it may have been deleted already, so ask the sky
        const { data, error } = await db.rpc('sky_designs', { p_slug: friendSlug });
        if (error) {
            $('note').textContent = 'Could not check your lantern. Try again.';
            return;
        }
        const id = sent.find(x => data.some(row => row.id === x));
        if (id === undefined) return startMaking();
        if (document.querySelector('.card-pop')) return;

        const box = popup(`<h2>You already sent a lantern</h2>
            <p>Delete it for good to make a new one.</p>
            <button class="danger">Delete my lantern</button>
            <button class="keep">Keep it</button>`);
        box.querySelector('.keep').onclick = () => box.close();
        box.querySelector('.danger').onclick = async event => {
            event.target.disabled = true;
            const token = read('liwanag_tokens_', '{}')[id];
            const result = token && await db.rpc('delete_lantern', { p_id: id, p_token: token });
            if (!result || result.error || !result.data) {
                box.querySelector('p').textContent = 'This lantern couldn’t be deleted.';
                event.target.disabled = false;
                return;
            }
            localStorage.setItem('liwanag_mine_' + friendSlug, JSON.stringify(sent.filter(x => x !== id)));
            box.close();
            await startMaking();
            // clear the deleted lantern from the sky behind
            $('crowd')?.lastChild.replaceChildren();
            showCrowd();
        };
    };
}
// ===== Songs: live search, preview, favorite part =====
const player = new Audio();
let playing = null; // the song card that owns the sound

// only trust addresses from Apple or Spotify
const fromHost = (url, ...hosts) => {
    try {
        const u = new URL(url);
        return u.protocol === 'https:' && hosts.some(h => u.hostname === h || u.hostname.endsWith('.' + h)) ? u.href : '';
    } catch (e) {
        return '';
    }
};
const songLink = url => fromHost(url, 'music.apple.com', 'itunes.apple.com', 'open.spotify.com');

function stopSong() {
    player.pause();
    if (playing) {
        playing.button.textContent = '▶';
        playing.box.classList.remove('on');
    }
    playing = null;
}

player.ontimeupdate = () => {
    if (!playing) return;
    // stop when the card is closed or hidden, loop inside the chosen part
    if (!playing.box.isConnected || !playing.box.offsetParent) return stopSong();
    const { start = 0, len = 30 } = playing.info;
    if (player.currentTime >= start + len || player.currentTime < start - 1) player.currentTime = start;
};
player.onended = () => {
    if (!playing) return;
    player.currentTime = playing.info.start || 0;
    player.play().catch(stopSong);
};

function playSong(box, button, info) {
    stopSong();
    playing = { box, button, info };
    player.src = info.preview;
    player.currentTime = info.start || 0;
    button.textContent = '❚❚';
    box.classList.add('on'); // spins the disc
    // some phones wait for a second tap; a replaced play request is not a failure
    player.play().catch(error => { if (error.name !== 'AbortError' && playing?.button === button) stopSong(); });
}

function trimmer(info, replay) {
    const box = el('div', 'trim');
    box.innerHTML = `<div class="wave" aria-hidden="true">${Array.from({ length: 40 }, (_, i) =>
            `<i style="height:${30 + (i * 37) % 70}%"></i>`).join('')}</div>
        <label>Starts at <b></b><input type="range" min="0" step="1"></label>
        <label>Length <b></b><input type="range" min="5" max="30" step="1"></label>`;
    const [start, len] = box.querySelectorAll('input');
    const [startText, lenText] = box.querySelectorAll('b');
    const paint = () => {
        start.max = 30 - info.len;
        start.value = info.start;
        len.value = info.len;
        startText.textContent = '0:' + String(info.start).padStart(2, '0');
        lenText.textContent = info.len + ' seconds';
        box.querySelectorAll('.wave i').forEach((bar, i) => {
            const at = i * 30 / 40;
            bar.classList.toggle('on', at >= info.start && at < info.start + info.len);
        });
    };
    start.oninput = () => { info.start = +start.value; paint(); };
    len.oninput = () => { info.len = +len.value; info.start = Math.min(info.start, 30 - info.len); paint(); };
    start.onchange = len.onchange = replay;
    paint();
    return box;
}

const oldCard = card;
card = (s, remove) => {
    const info = s[2];
    if (!info) return oldCard(s, remove); // songs sent before this update
    const box = el('div', 'track');
    const top = el('div', 'track-top');
    const cover = el('span', 'track-cover', '♪');
    const img = fromHost(info.img, 'mzstatic.com');
    if (img) {
        cover.textContent = '';
        cover.style.backgroundImage = `url("${img}")`;
    }
    const words = el('span', 'track-words');
    words.append(el('b', '', s[0]), el('small', '', s[1]));
    cover.classList.add('vinyl');
    const link = songLink(info.link);
    const stores = el('span', 'stores');
    const store = (label, href) => {
        const a = el('a', '', label + ' ↗');
        a.href = href;
        a.target = '_blank';
        a.rel = 'noopener';
        stores.append(a);
    };
    const onSpotify = link.includes('open.spotify.com');
    if (link) store(onSpotify ? 'Spotify' : 'Apple Music', link);
    // Spotify has no direct match here, so this opens its search for the song
    if (info.preview) store('Find on Spotify', 'https://open.spotify.com/search/' + encodeURIComponent(s[0] + ' ' + s[1]));
    words.append(stores);
    top.append(cover, words);
    box.append(top);

    if (fromHost(info.preview, 'apple.com')) {
        const button = press('track-play', '▶', () => {
            if (playing?.button === button) stopSong();
            else playSong(box, button, info);
        });
        button.setAttribute('aria-label', 'Play or pause ' + s[0]);
        top.append(button);
        if (remove) {
            box.append(trimmer(info, () => playSong(box, button, info)));
            // starts by itself right after the song is tapped
            playSong(box, button, info);
        }
    }
    if (remove) box.append(press('track-remove', 'Change song', () => { stopSong(); remove(); }));
    return box;
};

// Apple's search, asked directly from the page
let asked = 0;
const askApple = (term, country) => new Promise(done => {
    const name = 'liwanagSearch' + asked++, script = document.createElement('script');
    const finish = list => {
        clearTimeout(timer);
        script.remove();
        window[name] = () => {};
        done(list);
    };
    const timer = setTimeout(finish, 8000, null);
    window[name] = data => finish(data.results);
    script.onerror = () => finish(null);
    script.src = `https://itunes.apple.com/search?media=music&entity=song&limit=8&country=${country}&callback=${name}&term=${encodeURIComponent(term)}`;
    document.head.append(script);
});

let typing, latest = 0;
$('q').oninput = () => {
    clearTimeout(typing);
    const term = $('q').value.trim();
    const mine = ++latest;
    const note = text => $('hits').replaceChildren(el('p', 'nohit', text));
    if (term.length < 2) return $('hits').replaceChildren();

    // a pasted link is the backup when a song can't be found
    if (/^https?:\/\//i.test(term)) {
        const link = songLink(term);
        if (!link) return note('Paste a Spotify or Apple Music link.');
        const from = link.includes('spotify') ? 'Spotify' : 'Apple Music';
        const b = press('hit', 'Use this ' + from + ' link', () => setSong(['A song for you', 'Open it on ' + from, { link }]));
        return $('hits').replaceChildren(b);
    }

    note('Searching…');
    typing = setTimeout(async () => {
        let found = await askApple(term, 'PH');
        if (found && !found.length) found = await askApple(term, 'US');
        if (mine !== latest) return; // they typed something newer
        if (!found) return note('Search didn’t load. Try again, or paste a song link.');
        if (!found.length) return note('Not found. Paste a Spotify or Apple Music link.');
        $('hits').replaceChildren(...found.map(r => {
            const b = press('hit', '', () => setSong([r.trackName, r.artistName, {
                img: r.artworkUrl100, preview: r.previewUrl, link: r.trackViewUrl, start: 0, len: 15
            }]));
            const cover = el('span', 'track-cover');
            cover.style.backgroundImage = `url("${fromHost(r.artworkUrl100, 'mzstatic.com')}")`;
            cover.classList.add('vinyl');
            const words = el('span', 'track-words');
            words.append(el('b', '', r.trackName), el('small', '', r.artistName));
            b.append(cover, words);
            return b;
        }));
    }, 450);
};
$('q').placeholder = 'Search a song, or paste a link';
['make', 'read'].forEach(id => $(id).addEventListener('close', stopSong));

// ----- drag-the-waveform picker -----
const LENGTHS = [5, 10, 15, 20, 25, 30];

// reads the clip to draw its real waves and find its liveliest parts
const studied = new Map();
function study(url) {
    if (!studied.has(url)) {
        studied.set(url, (async () => {
            const data = await (await fetch(url)).arrayBuffer();
            const audio = await new OfflineAudioContext(1, 1, 44100).decodeAudioData(data);
            const samples = audio.getChannelData(0), size = Math.floor(samples.length / 90);
            const loud = Array.from({ length: 90 }, (_, i) => {
                let sum = 0;
                for (let j = i * size; j < (i + 1) * size; j += 20) sum += samples[j] ** 2;
                return Math.sqrt(sum / (size / 20));
            });
            const top = Math.max(...loud) || 1;
            const each = audio.duration / 90, span = Math.max(1, Math.round(5 / each));
            const ranked = loud.slice(0, 91 - span)
                .map((_, i) => ({ at: i * each, power: loud.slice(i, i + span).reduce((a, b) => a + b, 0) }))
                .sort((a, b) => b.power - a.power);
            const dots = [];
            for (const part of ranked) {
                if (dots.length < 3 && part.power > 0 && dots.every(d => Math.abs(d - part.at) > 6)) dots.push(part.at);
            }
            return { heights: loud.map(v => 15 + 85 * v / top), dots };
        })().catch(() => null)); // keep the decorative waves if it can't be read
    }
    return studied.get(url);
}
trimmer = (info, replay) => {
    const box = el('div', 'trim');
    const bars = Array.from({ length: 90 }, (_, i) =>
        `<i style="height:${22 + Math.round(Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.45)) * 78)}%"></i>`).join('');
    box.innerHTML = `<div class="trim-top">
            <button type="button" class="secs" aria-label="Choose the length" aria-expanded="false"></button>
            <div class="line"><i></i></div>
            <span class="range"></span>
        </div>
        <div class="choices" hidden></div>
        <div class="strip" tabindex="0" role="slider" aria-label="Starting second" aria-valuemin="0">
            <div class="track-wave">${bars}</div>
            <div class="window"><i></i></div>
        </div>
        <small>Drag the waves to your favorite part</small>`;
    const find = q => box.querySelector(q);
    const strip = find('.strip'), wave = find('.track-wave'), win = find('.window'), secs = find('.secs');
    const clock = n => '0:' + String(Math.round(n)).padStart(2, '0');
    const limit = n => Math.max(0, Math.min(30 - info.len, n));
    const perSecond = () => (strip.clientWidth * 0.5) / info.len; // the window is half the strip

    const paint = () => {
        const px = perSecond(), left = strip.clientWidth * 0.25;
        wave.style.width = 30 * px + 'px';
        wave.style.transform = `translateX(${left - info.start * px}px)`;
        secs.textContent = info.len;
        find('.range').textContent = `${clock(info.start)} – ${clock(info.start + info.len)}`;
        find('.line i').style.cssText = `left:${info.start / 30 * 100}%;width:${info.len / 30 * 100}%`;
        strip.setAttribute('aria-valuemax', 30 - info.len);
        strip.setAttribute('aria-valuenow', Math.round(info.start));
    };
    let moved = false;
    const settle = () => { moved = true; info.start = Math.round(info.start); paint(); replay(); };

    let from = null;
    strip.onpointerdown = e => { moved = true; from = { x: e.clientX, start: info.start }; strip.setPointerCapture(e.pointerId); };
    strip.onpointermove = e => {
        if (!from) return;
        info.start = limit(from.start - (e.clientX - from.x) / perSecond());
        paint();
    };
    strip.onpointerup = strip.onpointercancel = () => { if (from) { from = null; settle(); } };
    strip.onkeydown = e => {
        const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
        if (!step) return;
        e.preventDefault();
        info.start = limit(info.start + step);
        settle();
    };
    const choices = find('.choices');
    const open = show => {
        choices.hidden = !show;
        secs.setAttribute('aria-expanded', show);
    };
    LENGTHS.forEach(n => choices.append(press('choice', n + 's', () => {
        info.len = n;
        info.start = limit(info.start);
        [...choices.children].forEach(c => c.setAttribute('aria-pressed', c.textContent === n + 's'));
        open(false);
        settle();
    })));
    [...choices.children].forEach(c => c.setAttribute('aria-pressed', c.textContent === info.len + 's'));
    secs.onclick = () => open(choices.hidden);

    study(info.preview).then(result => {
        if (!result) return;
        box.querySelectorAll('.track-wave i').forEach((bar, i) => bar.style.height = result.heights[i] + '%');
        if (!moved) {
            // the loudest stretch of the chosen length is usually the chorus
            const span = Math.min(90, info.len * 3);
            const power = at => result.heights.slice(at, at + span).reduce((a, b) => a + b, 0);
            let best = 0;
            for (let at = 1; at + span <= 90; at++) if (power(at) > power(best)) best = at;
            info.start = Math.round(limit(best / 3));
            paint();
            if (playing?.info === info) player.currentTime = info.start;
        }
        result.dots.forEach(at => {
            const dot = press('hot', '', () => { info.start = limit(at); settle(); });
            dot.style.left = at / 30 * 100 + '%';
            dot.setAttribute('aria-label', 'Jump to a lively part at second ' + Math.round(at));
            find('.line').append(dot);
        });
        if (result.dots.length) find('small').textContent = 'Drag the waves, or tap a dot for a lively part';
    });

    // the gold fill follows the music inside the window
    let shown = false;
    const follow = () => {
        if (box.isConnected) shown = true;
        else if (shown) return;
        const mine = playing?.info === info;
        const part = mine ? (player.currentTime - info.start) / info.len : 0;
        win.firstChild.style.width = Math.max(0, Math.min(1, part)) * 100 + '%';
        requestAnimationFrame(follow);
    };
    new ResizeObserver(paint).observe(strip);
    requestAnimationFrame(follow);
    return box;
};

// ===== Animated skies: Lavender dusk and Lantern harbor =====
// "fireworks" keeps its key, so existing Fireworks skies get the new look.
(() => {
    // same seed, same scene, even after a repaint
    const seeded = seed => () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const layer = (w, h, dpr) => {
        const c = document.createElement('canvas');
        c.width = Math.max(1, Math.round(w * dpr));
        c.height = Math.max(1, Math.round(h * dpr));
        const g = c.getContext('2d');
        g.scale(dpr, dpr);
        return [c, g];
    };
    const gradient = (g, y0, y1, stops) => {
        const f = g.createLinearGradient(0, y0, 0, y1);
        stops.forEach(([at, color]) => f.addColorStop(at, color));
        return f;
    };
    const glow = (g, x, y, r, color) => {
        const f = g.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, color);
        f.addColorStop(1, color.slice(0, 7) + '00');
        g.fillStyle = f;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    };
    const shape = (g, color, points) => {
        g.fillStyle = color;
        g.beginPath();
        points.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y));
        g.closePath();
        g.fill();
    };

    // a paper lantern with its halo, drawn once and reused
    function lanternSprite(hot, mid, edge) {
        const [c, g] = layer(160, 190, 1);
        glow(g, 80, 100, 78, '#ff9a3c66');
        const body = () => {
            g.beginPath();
            g.moveTo(58, 62);
            g.quadraticCurveTo(80, 52, 102, 62);
            g.quadraticCurveTo(110, 96, 100, 134);
            g.quadraticCurveTo(80, 140, 60, 134);
            g.quadraticCurveTo(50, 96, 58, 62);
        };
        body();
        g.fillStyle = gradient(g, 56, 138, [[0, edge], [0.55, mid], [1, hot]]);
        g.fill();
        g.save();
        g.clip();
        glow(g, 80, 124, 36, '#fffbe6ee');
        const side = g.createLinearGradient(52, 0, 108, 0);
        side.addColorStop(0, '#5a150070');
        side.addColorStop(0.35, '#5a150000');
        side.addColorStop(0.65, '#5a150000');
        side.addColorStop(1, '#5a150070');
        g.fillStyle = side;
        g.fillRect(50, 50, 60, 95);
        g.strokeStyle = '#7a2a0840';
        [70, 90].forEach(x => { g.beginPath(); g.moveTo(x, 58); g.lineTo(x, 138); g.stroke(); });
        g.restore();
        g.fillStyle = '#8a3d12';
        g.fillRect(64, 134, 32, 3);
        return c;
    }

    // tiered castle with lit windows; (x, y) is the middle of its base
    function castle(g, x, y, size, color, light, seed) {
        const r = seeded(seed);
        const tower = (dx, w, h) => {
            const left = x + dx * size - w * size / 2, wide = w * size, top = y - h * size;
            g.fillStyle = color;
            g.fillRect(left, top, wide, h * size);
            g.fillRect(left - wide * 0.1, top, wide * 1.2, size * 0.025);
            shape(g, color, [[left - wide * 0.14, top], [left + wide / 2, top - wide * 1.7], [left + wide * 1.14, top]]);
            g.fillRect(left + wide / 2 - 0.5, top - wide * 1.7 - size * 0.05, 1, size * 0.06);
            g.fillStyle = light;
            for (let wy = top + size * 0.05; wy < y - size * 0.05; wy += size * 0.075) {
                for (let wx = left + wide * 0.2; wx < left + wide * 0.75; wx += wide * 0.34) {
                    if (r() > 0.45) g.fillRect(wx, wy, Math.max(1, wide * 0.13), Math.max(1.5, size * 0.024));
                }
            }
        };
        tower(-0.42, 0.11, 0.3);
        tower(0.4, 0.12, 0.34);
        tower(-0.24, 0.15, 0.44);
        tower(0.22, 0.14, 0.5);
        tower(0, 0.2, 0.68);
        tower(-0.11, 0.09, 0.62);
        tower(0.12, 0.08, 0.4);
        g.fillStyle = color;
        g.fillRect(x - size * 0.52, y - size * 0.15, size * 1.04, size * 0.15);
        for (let i = 0; i < 17; i++) g.fillRect(x - size * 0.52 + i * size * 0.063, y - size * 0.175, size * 0.034, size * 0.03);
        g.fillStyle = light;
        for (let i = 0; i < 11; i++) {
            const wx = x - size * 0.45 + i * size * 0.088;
            g.beginPath();
            g.arc(wx, y - size * 0.07, size * 0.014, Math.PI, 0);
            g.fillRect(wx - size * 0.014, y - size * 0.07, size * 0.028, size * 0.035);
            g.fill();
        }
    }

    const hills = (g, w, base, height, color, seed) => {
        const r = seeded(seed), points = [[0, base]];
        for (let i = 0; i <= 14; i++) points.push([w * i / 14, base - height * (0.25 + r() * 0.75)]);
        points.push([w, base]);
        shape(g, color, points);
    };
    const bushes = (g, x, y, spread, size, color, seed) => {
        const r = seeded(seed);
        g.fillStyle = color;
        for (let i = 0; i < 40; i++) {
            g.beginPath();
            g.arc(x + (r() - 0.5) * spread, y - r() * size, size * (0.35 + r() * 0.5), 0, 7);
            g.fill();
        }
    };
    const stars = (g, w, h, count, seed) => {
        const r = seeded(seed);
        for (let i = 0; i < count; i++) {
            g.fillStyle = `rgba(255,240,230,${0.2 + r() * 0.6})`;
            g.fillRect(r() * w, r() * h, 1 + r(), 1 + r());
        }
    };

    // one boat: it rides the swell, mirrors in the water and swings its lamp
    function vessel(g, x, y, s, time, way, moving) {
        const swell = px => (Math.sin(px * 0.024 + time * 1.4) * 2.4 + Math.sin(px * 0.013 - time * 0.9) * 1.6) * s / 100;
        const rear = swell(x - way * s * 0.7), nose = swell(x + way * s * 0.7), lift = (rear + nose) / 2;
        // a sailing boat also raises its nose and nods with each push
        const tilt = Math.atan2(nose - rear, s * 1.4) + (moving ? -0.02 + Math.sin(time * 1.8) * 0.012 : 0);
        const line = s * 0.19; // where the hull meets the water
        const hull = () => {
            g.beginPath();
            g.moveTo(-s, -s * 0.3);
            g.quadraticCurveTo(-s * 0.72, -s * 0.02, -s * 0.3, s * 0.01);
            g.lineTo(s * 0.45, 0);
            g.quadraticCurveTo(s * 0.82, -s * 0.06, s * 0.94, -s * 0.42);
            g.quadraticCurveTo(s * 1.04, -s * 0.03, s * 0.62, s * 0.21);
            g.quadraticCurveTo(0, s * 0.34, -s * 0.62, s * 0.2);
            g.quadraticCurveTo(-s * 0.94, s * 0.02, -s, -s * 0.3);
        };
        const ripple = (alpha, width) => {
            g.strokeStyle = `rgba(226,180,255,${alpha})`;
            g.lineWidth = width;
        };
        g.save();
        g.translate(x, y);
        g.scale(way, 1); // face the way it is going

        // broken reflection, one slice at a time
        for (let i = 0; i < 10; i++) {
            g.save();
            g.beginPath();
            g.rect(-s * 1.5, line + i * s * 0.055, s * 3, s * 0.04);
            g.clip();
            g.translate(Math.sin(time * 1.6 + i * 0.9) * (0.6 + i * 0.45), line * 2 + lift * 0.5);
            g.scale(1, -1);
            g.rotate(tilt);
            hull();
            g.fillStyle = `rgba(3,2,10,${0.6 - i * 0.052})`;
            g.fill();
            g.restore();
        }
        if (moving) { // wake spreading behind
            for (let i = 0; i < 4; i++) {
                const age = (time * 0.4 + i / 4) % 1, at = -s * (0.8 + age * 1.9);
                ripple((1 - age) * 0.3, 1.2);
                [1, -0.35].forEach(side => {
                    g.beginPath();
                    g.moveTo(at, line + side * age * s * 0.24);
                    g.quadraticCurveTo(at + s * 0.18, line + side * age * s * 0.14, at + s * 0.36, line + side * age * s * 0.18);
                    g.stroke();
                });
            }
        } else { // slow rings around the resting boat
            for (let i = 0; i < 2; i++) {
                const age = (time * 0.22 + i / 2) % 1;
                ripple((1 - age) * 0.24, 1);
                g.beginPath();
                g.ellipse(0, line + s * 0.04, s * (0.85 + age * 0.75), s * (0.07 + age * 0.15), 0, 0, 7);
                g.stroke();
            }
            g.fillStyle = '#0b0614'; // mooring post and rope
            g.fillRect(-s * 1.36, -s * 0.34, s * 0.07, s * 0.56);
            g.strokeStyle = '#a5705a';
            g.lineWidth = 1.2;
            g.beginPath();
            g.moveTo(-s * 1.32, -s * 0.28);
            g.quadraticCurveTo(-s * 1.17, -s * 0.05 - lift, -s * 0.98, -s * 0.27 + lift);
            g.stroke();
        }

        g.save();
        g.translate(0, lift);
        g.rotate(tilt);
        hull();
        g.fillStyle = '#080510';
        g.fill();
        g.strokeStyle = '#d9785a';
        g.lineWidth = 1.5;
        g.stroke();
        g.save(); // the part under water looks softer
        hull();
        g.clip();
        g.fillStyle = '#2a1650aa';
        g.fillRect(-s * 1.2, line - lift, s * 2.4, s);
        g.restore();
        // lamp hanging from a hook: it sways, leans back when sailing and flickers
        g.beginPath();
        g.moveTo(s * 0.94, -s * 0.42);
        g.quadraticCurveTo(s * 0.92, -s * 0.66, s * 0.72, -s * 0.54);
        g.stroke();
        g.translate(s * 0.72, -s * 0.54);
        const swing = Math.sin(time * 2.2 + (moving ? 0 : 2)) * 0.32 - tilt * 2 + (moving ? 0.26 : 0);
        g.rotate(swing);
        const flicker = 1 + Math.sin(time * 9) * 0.07 + Math.sin(time * 23) * 0.05;
        glow(g, 0, s * 0.2, s * 0.62 * flicker, '#ffb14a80');
        g.beginPath();
        g.moveTo(0, 0);
        g.lineTo(0, s * 0.12);
        g.stroke();
        g.fillStyle = '#ffd27a';
        g.beginPath();
        g.ellipse(0, s * 0.2, s * 0.058, s * 0.085, 0, 0, 7);
        g.fill();
        g.fillStyle = '#fff6d5';
        g.beginPath();
        g.ellipse(0, s * 0.215, s * 0.025 * flicker, s * 0.04 * flicker, 0, 0, 7);
        g.fill();
        g.restore();

        // water lapping against the hull
        for (let i = 0; i < 2; i++) {
            ripple(0.28 - i * 0.1, 1);
            g.beginPath();
            for (let px = -s * (0.85 - i * 0.12); px <= s * (0.8 - i * 0.1); px += s * 0.08) {
                const py = line + i * s * 0.05 + lift * 0.35 + Math.sin(px * 0.09 - time * (moving ? 3 : 1.6) + i * 2) * s * 0.008;
                g.lineTo(px, py);
            }
            g.stroke();
        }
        // the lamp light shimmering on the water
        for (let i = 0; i < 8; i++) {
            const wide = s * (0.2 - i * 0.014) * (1 + Math.sin(time * 5 + i * 2) * 0.35);
            g.fillStyle = `rgba(255,190,100,${0.45 - i * 0.05})`;
            g.fillRect(s * 0.72 - wide / 2 + Math.sin(time * 2.2 + i * 0.8) * (3 + i), line + s * (0.12 + i * 0.075), wide, 2);
        }
        g.restore();
    }

    const LOOKS = {
        // purple dusk, clouds and three castle islands on still water
        fireworks: {
            label: 'Lavender dusk', top: '#0f1036', low: '#4a2a66', horizon: 0.7, mist: '#f0a8b8',
            water: ['#6d4c86', '#2b2158', '#0c0a22'], ripple: '255,178,120', seed: 41,
            lantern: ['#ffe9a8', '#ffa64d', '#d9582b'], extras: false,
            paint(g, w, h, y) {
                g.fillStyle = gradient(g, 0, y, [[0, '#0f1036'], [0.4, '#2d3274'], [0.68, '#6a5298'], [0.86, '#b8749f'], [1, '#e8a08f']]);
                g.fillRect(0, 0, w, y);
                stars(g, w, y * 0.6, w * h / 6000, 5);
                const r = seeded(17);
                // soft cloud banks, heavier near the edges so the words stay clear
                for (let bank = 0; bank < 11; bank++) {
                    const cx = bank % 2 ? w * (0.55 + r() * 0.5) : w * (r() * 0.45);
                    const cy = y * (0.18 + r() * 0.68), size = Math.min(w, 900) * (0.08 + r() * 0.09);
                    for (let i = 0; i < 16; i++) {
                        const px = cx + (r() - 0.5) * size * 3, py = cy + (r() - 0.5) * size * 0.5;
                        glow(g, px, py + size * 0.12, size * 0.55, '#e48fb01c');
                        glow(g, px, py, size * (0.35 + r() * 0.35), '#1d17464d');
                    }
                }
                const s = Math.min(h * 0.27, w * 0.34);
                [[0.14, 0.72, 61], [0.5, 0.46, 62], [0.85, 1, 63]].forEach(([at, k, seed]) => {
                    glow(g, w * at, y, s * k * 0.9, '#ffb06a40');
                    castle(g, w * at, y - s * k * 0.06, s * k, '#241a46', '#ffc875', seed);
                    bushes(g, w * at - s * k * 0.42, y, s * k * 0.35, s * k * 0.13, '#1a1336', seed + 5);
                    bushes(g, w * at + s * k * 0.45, y, s * k * 0.3, s * k * 0.1, '#1a1336', seed + 9);
                    shape(g, '#1a1336', [[w * at - s * k * 0.75, y], [w * at - s * k * 0.5, y - s * k * 0.09],
                        [w * at + s * k * 0.45, y - s * k * 0.1], [w * at + s * k * 0.8, y]]);
                });
            },
            front(g, w, h) {
                const r = seeded(29);
                [[0.03, 0.87, 1.3], [0.11, 0.93, 0.8], [0.95, 0.91, 1.1], [0.72, 0.79, 0.4], [0.33, 0.76, 0.3]].forEach(([x, y, k]) => {
                    const s = Math.min(w, h) * 0.09 * k;
                    const points = [[w * x - s * 1.4, h * y]];
                    for (let i = 1; i < 7; i++) points.push([w * x - s * 1.4 + s * 2.8 * i / 7, h * y - s * (0.25 + r() * 0.5)]);
                    points.push([w * x + s * 1.4, h * y]);
                    shape(g, '#0e0b24', points);
                });
            }
        },
        // deep night harbor: castle on the hill, falling blossoms and a lone boat
        harbor: {
            label: 'Lantern harbor', top: '#070720', low: '#2a1248', horizon: 0.68, mist: '#a878d0', crowd: 0.82, calm: 0.5,
            water: ['#3b1f5c', '#1a1040', '#06050f'], ripple: '255,110,190', seed: 97,
            lantern: ['#fff0c4', '#ffae6a', '#d8567e'], extras: true,
            paint(g, w, h, y) {
                g.fillStyle = gradient(g, 0, y, [[0, '#070720'], [0.45, '#17195c'], [0.75, '#35307f'], [1, '#8a4f8e']]);
                g.fillRect(0, 0, w, y);
                stars(g, w, y * 0.85, w * h / 3500, 9);
                for (let i = 0; i < 9; i++) glow(g, w * (0.55 + i * 0.055), y * (0.74 + (i % 3) * 0.035), h * 0.08, '#b9a8ff30');
                hills(g, w, y, h * 0.16, '#272563', 3);
                const s = Math.min(h * 0.34, w * 0.62), x = w * (w < h ? 0.34 : 0.23);
                glow(g, x, y - s * 0.3, s, '#ff6f9140');
                shape(g, '#150c2c', [[0, y], [0, y - s * 0.24], [x - s * 0.5, y - s * 0.2], [x, y - s * 0.24],
                    [x + s * 0.5, y - s * 0.17], [x + s * 0.95, y]]);
                castle(g, x, y - s * 0.2, s, '#2a123d', '#ffb457', 71);
                bushes(g, x - s * 0.55, y, s * 0.7, s * 0.14, '#0d0a20', 12);
                bushes(g, x + s * 0.4, y, s * 0.6, s * 0.08, '#0d0a20', 13);
                castle(g, w * 0.91, y - 2, s * 0.34, '#1b1140', '#ffb457', 72);
                bushes(g, w * 0.97, y, s * 0.5, s * 0.09, '#0d0a20', 14);
            },
            front() {},
            boat(g, w, h, time) {
                const s = Math.max(70, Math.min(150, w * 0.11)), tall = w < h;
                // the resting boat, a little farther away
                vessel(g, w * (tall ? 0.3 : 0.2), h * (tall ? 0.82 : 0.76), s * 0.52, time, 1, false);
                // the sailing boat: across, a short wait, turn and come back
                const sail = 34, rest = 10, clock = time + 9;
                const way = Math.floor(clock / (sail + rest)) % 2 ? -1 : 1;
                const done = Math.min(1, (clock % (sail + rest)) / sail), span = w + s * 5.6;
                const x = way > 0 ? done * span - s * 2.8 : w + s * 2.8 - done * span;
                vessel(g, x + Math.sin(time * 1.8) * s * 0.015, h * (tall ? 0.93 : 0.94), s, time, way, true);
            }
        }
    };

    // ----- shared by Fiesta night and Northern -----
    const risers = (r, w, h, amount) => Array.from({ length: amount }, () => {
        const near = r() ** 2;
        const side = r() < .5 ? r() * .3 : .7 + r() * .3; // most stay clear of the words
        return { x: r() < .75 ? side : r(), start: r(), size: 14 + near * 40, speed: 5 + near * 12, phase: r() * 7 };
    });
    const rise = (g, list, sprite, w, floor, time) => {
        const span = floor * 1.1;
        list.forEach(l => {
            const up = (l.start * span + time * l.speed) % span;
            g.globalAlpha = Math.min(1, up / (span * .1)) * .9;
            g.drawImage(sprite, l.x * w + Math.sin(time * .4 + l.phase) * 9 - l.size / 2, floor - up - l.size * .6, l.size, l.size * 1.19);
        });
        g.globalAlpha = 1;
    };

    // ===== Fiesta night: fireworks, parols, banderitas and a lit-up plaza =====
    function fiesta(w, h, dpr) {
        const r = seeded(83), unit = Math.min(w, h), tall = w < h;
        const COLORS = ['#ff4d7a', '#ffc63d', '#35d6b4', '#5aa8ff', '#c57bff', '#ff8a3d'];
        const base = h * (tall ? .91 : .9);

        const [back, bg] = layer(w, h, dpr);
        bg.fillStyle = gradient(bg, 0, h, [[0, '#0b0620'], [.4, '#2a0f45'], [.68, '#7a1f55'], [.86, '#d2532f'], [1, '#ff9a3c']]);
        bg.fillRect(0, 0, w, h);
        stars(bg, w, h * .55, w * h / 5000, 21);
        [.12, .5, .88].forEach(at => glow(bg, w * at, base, unit * .5, '#ffb04755'));

        // the town: houses with warm windows, and a church at one side
        const [town, tg] = layer(w, h, dpr);
        const house = (x, wide, tallness, color) => {
            const top = base - tallness;
            shape(tg, color, [[x, h], [x, top], [x + wide / 2, top - wide * .32], [x + wide, top], [x + wide, h]]);
            for (let col = 0; col < 2; col++) {
                if (r() < .25) continue;
                const wx = x + wide * (.18 + col * .46), wy = top + tallness * .2;
                glow(tg, wx + wide * .09, wy + wide * .1, wide * .35, '#ffc45a55');
                tg.fillStyle = r() < .8 ? '#ffc45a' : '#ff9ec4';
                tg.fillRect(wx, wy, wide * .18, wide * .22);
            }
        };
        const size = Math.max(46, unit * .12);
        for (let x = -size * .3; x < w; x += size * (.8 + r() * .35)) house(x, size, size * (.35 + r() * .55), '#2a0c2c');
        const cx = w * (tall ? .78 : .84), c = Math.max(110, unit * .34);
        const wall = '#1c0822';
        glow(tg, cx, base - c * .5, c, '#ffb04766');
        tg.fillStyle = wall;
        tg.fillRect(cx - c * .36, base - c * .5, c * .72, h);
        shape(tg, wall, [[cx - c * .4, base - c * .5], [cx, base - c * .82], [cx + c * .4, base - c * .5]]);
        tg.fillRect(cx + c * .36, base - c * .92, c * .22, h);
        shape(tg, wall, [[cx + c * .33, base - c * .92], [cx + c * .47, base - c * 1.18], [cx + c * .61, base - c * .92]]);
        tg.fillRect(cx + c * .462, base - c * 1.28, c * .016, c * .12);
        tg.fillRect(cx + c * .43, base - c * 1.245, c * .08, c * .016);
        tg.fillStyle = '#ffd27a';
        const arch = (x, y, rad, long) => {
            tg.beginPath();
            tg.arc(x, y, rad, Math.PI, 0);
            tg.lineTo(x + rad, y + long);
            tg.lineTo(x - rad, y + long);
            tg.fill();
        };
        arch(cx, base - c * .2, c * .09, c * .24);
        [-.2, .2].forEach(dx => arch(cx + dx * c, base - c * .36, c * .04, c * .1));
        arch(cx + c * .47, base - c * .76, c * .05, c * .1);
        tg.beginPath();
        tg.arc(cx, base - c * .58, c * .065, 0, 7);
        tg.fill();
        tg.fillStyle = '#16061a';
        tg.fillRect(0, base + size * .2, w, h);

        // fireworks keep to the sides and top, away from the words
        const spots = tall ? [[.18, .24], [.82, .3], [.5, .46], [.14, .52], [.86, .56]]
            : [[.1, .3], [.9, .24], [.24, .52], [.76, .46], [.62, .12]];
        const bursts = spots.map(([x, y], i) => ({
            x: w * x, y: h * y, color: COLORS[(i * 2 + 1) % COLORS.length], every: 3.6 + r() * 1.8, delay: i * 1.3,
            reach: unit * (.11 + r() * .07)
        }));
        const firework = (g, b, time) => {
            const t = ((time + b.delay) % b.every) / b.every;
            if (t < .22) { // on the way up
                const k = t / .22, y = base - (base - b.y) * (1 - (1 - k) ** 2);
                g.fillStyle = gradient(g, y, y + 34, [[0, '#fff2c8ee'], [1, '#fff2c800']]);
                g.fillRect(b.x - 1, y, 2, 34);
                return;
            }
            const k = (t - .22) / .78, out = 1 - (1 - k) ** 3, fade = (1 - k) ** 1.5;
            if (k < .35) glow(g, b.x, b.y, b.reach * 1.4, b.color + '33');
            g.strokeStyle = g.fillStyle = b.color;
            g.lineWidth = 1.6;
            g.lineCap = 'round';
            for (let ring = 0; ring < 2; ring++) {
                const count = ring ? 12 : 22, far = b.reach * out * (ring ? .55 : 1);
                for (let i = 0; i < count; i++) {
                    const a = i / count * Math.PI * 2 + ring * .3, drop = k * k * b.reach * .4;
                    const x = b.x + Math.cos(a) * far, y = b.y + Math.sin(a) * far + drop;
                    g.globalAlpha = fade;
                    g.beginPath();
                    g.moveTo(b.x + Math.cos(a) * far * .72, b.y + Math.sin(a) * far * .72 + drop * .7);
                    g.lineTo(x, y);
                    g.stroke();
                    g.beginPath();
                    g.arc(x, y, ring ? 1.4 : 2, 0, 7);
                    g.fill();
                }
            }
            g.globalAlpha = 1;
        };

        // a parol: the Filipino star lantern, with two tails
        const parol = (g, x, y, s, color, inner, time, phase) => {
            g.save();
            g.translate(x, y);
            g.rotate(Math.sin(time * 1.1 + phase) * .09);
            const pulse = .85 + Math.sin(time * 3 + phase) * .15;
            glow(g, 0, 0, s * 2.1 * pulse, color + '55');
            const star = (outer, core, fill) => shape(g, fill, Array.from({ length: 10 }, (_, i) => {
                const a = i * Math.PI / 5 - Math.PI / 2, d = i % 2 ? core : outer;
                return [Math.cos(a) * d, Math.sin(a) * d];
            }));
            [-1, 1].forEach(side => {
                g.strokeStyle = color;
                g.lineWidth = s * .05;
                for (let k = 0; k < 4; k++) {
                    g.beginPath();
                    g.moveTo(side * s * .55, s * .7);
                    g.quadraticCurveTo(side * s * (.7 + k * .09), s * 1.2,
                        side * s * (.5 + k * .13) + Math.sin(time * 2 + phase + k) * s * .08, s * 1.75);
                    g.stroke();
                }
                glow(g, side * s * .55, s * .7, s * .4, inner + 'aa');
            });
            g.strokeStyle = '#ffe7a8';
            g.lineWidth = s * .05;
            g.beginPath();
            g.arc(0, 0, s * 1.04, 0, 7);
            g.stroke();
            star(s, s * .44, color);
            star(s * .66, s * .3, inner);
            star(s * .34, s * .16, '#fff7d6');
            for (let i = 0; i < 10; i++) { // chasing bulbs round the rim
                const a = i * Math.PI / 5 - Math.PI / 2 + .31;
                g.globalAlpha = (i + Math.floor(time * 5)) % 3 ? .35 : 1;
                g.fillStyle = '#fff7d6';
                g.beginPath();
                g.arc(Math.cos(a) * s * 1.04, Math.sin(a) * s * 1.04, s * .06, 0, 7);
                g.fill();
            }
            g.globalAlpha = 1;
            g.restore();
        };

        // flags and bulbs on a sagging line
        const string = (g, x0, y0, x1, y1, sag, time, bulbs) => {
            const at = k => [x0 + (x1 - x0) * k, y0 + (y1 - y0) * k + Math.sin(Math.PI * k) * (sag + Math.sin(time * 1.2 + x0) * 3)];
            g.strokeStyle = '#1a0a18';
            g.lineWidth = 1.3;
            g.beginPath();
            for (let i = 0; i <= 30; i++) g.lineTo(...at(i / 30));
            g.stroke();
            const count = Math.max(5, Math.round(Math.abs(x1 - x0) / (bulbs ? 34 : 24)));
            for (let i = 1; i < count; i++) {
                const [x, y] = at(i / count), color = COLORS[i % COLORS.length];
                if (bulbs) {
                    const on = .55 + Math.sin(time * 4 + i * 1.7) * .45;
                    glow(g, x, y + 7, 13, on > .5 ? '#ffd86a88' : '#ffd86a33');
                    g.fillStyle = '#fff0b8';
                    g.beginPath();
                    g.ellipse(x, y + 6, 2.6, 3.6, 0, 0, 7);
                    g.fill();
                } else {
                    const flap = Math.sin(time * 4 + i * .9) * 4;
                    shape(g, color, [[x - 8, y], [x + 8, y], [x + flap, y + 19]]);
                }
            }
        };

        const sprite = lanternSprite('#fff0b8', '#ffa33d', '#e2462e');
        const lanterns = risers(r, w, h, Math.round(Math.max(10, Math.min(26, w * h / 45000))));
        const confetti = Array.from({ length: Math.round(w / 22) }, () => ({ x: r(), y: r(), v: 14 + r() * 22, p: r() * 7 }));
        const low = base - size * 1.1;

        return (g, time) => {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(back, 0, 0, w, h);
            bursts.forEach(b => firework(g, b, time));
            rise(g, lanterns, sprite, w, low, time);
            g.drawImage(town, 0, 0, w, h);

            string(g, -10, low - unit * .2, w * .5, low - unit * .02, unit * .07, time, false);
            string(g, w * .5, low - unit * .02, w + 10, low - unit * .22, unit * .07, time, false);
            string(g, -10, low - unit * .08, w + 10, low - unit * .1, unit * .14, time, true);

            const p = Math.max(17, unit * .045);
            const hung = tall ? [[.09, .3, 1], [.91, .34, .85]] : [[.07, .3, 1.25], [.93, .34, 1.1], [.17, .46, .7], [.83, .18, .65]];
            hung.forEach(([x, y, k], i) => {
                g.strokeStyle = '#ffe7a855';
                g.lineWidth = 1;
                g.beginPath();
                g.moveTo(w * x, 0);
                g.lineTo(w * x, h * y - p * k);
                g.stroke();
                parol(g, w * x, h * y, p * k, COLORS[[0, 2, 1, 4][i]], COLORS[[1, 4, 0, 1][i]], time, i * 1.9);
            });

            confetti.forEach((c, i) => {
                g.save();
                g.translate(c.x * w + Math.sin(time * .8 + c.p) * 16, (c.y * h + time * c.v) % h);
                g.rotate(time * 2 + c.p);
                g.scale(1, Math.abs(Math.sin(time * 3 + c.p)) + .15);
                g.globalAlpha = .75;
                g.fillStyle = COLORS[i % COLORS.length];
                g.fillRect(-2.5, -4, 5, 8);
                g.restore();
            });
        };
    }

    // ===== Northern: moving aurora over snow peaks, pines and a still lake =====
    function northern(w, h, dpr) {
        const r = seeded(131), unit = Math.min(w, h), tall = w < h;
        const shore = Math.round(h * (tall ? .8 : .76));

        // the lights are painted small and stretched, which keeps them soft and quick
        const small = 4, aw = Math.ceil(w / small), ah = Math.ceil(shore / small);
        const [aurora, ag] = layer(aw, ah, 1);
        // path(k, time) is where the bright lower edge runs, from the left (0) to the right (1)
        const curtain = ({ path, long, colors, rays = 1, tail = .12, seed = 1, where = () => 1 }) => {
            const tallness = ah * long;
            const f = ag.createLinearGradient(0, -tallness, 0, tallness * tail);
            f.addColorStop(0, colors[0] + '00');
            f.addColorStop(.45, colors[0] + '70');
            f.addColorStop(1 / (1 + tail) - .02, colors[1] + 'e6');
            f.addColorStop(1, colors[1] + '00');
            return (time, strength) => {
                for (let x = 0; x < aw; x += 2) {
                    const k = x / aw;
                    const ray = .5 + .3 * Math.sin(k * 41 + time * .9 + seed * 3) + .2 * Math.sin(k * 107 - time * 1.6);
                    const calm = 1 - rays + rays * Math.max(.08, ray);
                    ag.save();
                    ag.translate(x, path(k, time) * ah);
                    ag.scale(1, 1 - .3 * rays + ray * .45 * rays);
                    ag.globalAlpha = strength * calm * where(k) * (.6 + .4 * Math.sin(k * 3.1 - time * .35 + seed) ** 2);
                    ag.fillStyle = f;
                    ag.fillRect(0, -tallness, 2.4, tallness * (1 + tail));
                    ag.restore();
                }
            };
        };
        const wave = (at, deep, speed, seed) => (k, t) =>
            at + Math.sin(k * 6 + t * speed + seed) * deep + Math.sin(k * 15 - t * speed * 1.7 + seed) * deep * .35;

        const VARIATIONS = [
            { // violet and green dancing curtains
                sky: ['#0a0f3a', '#1d2a70', '#3a4a8c', '#4f7f8a'], tint: '#8f7dff',
                lantern: ['#fbf6ff', '#c3aaff', '#7460d8'],
                curtains: [
                    { path: (k, t) => .54 - k * .1 + Math.sin(k * 9 + t * .25) * .12, long: .7, colors: ['#1fbf9a', '#6dff7a'], seed: 2, where: k => Math.min(1, Math.max(0, (.72 - k) * 3)) },
                    { path: (k, t) => .5 + Math.sin(k * 7 - t * .2 + 2) * .2, long: .5, colors: ['#3a5cf0', '#8c6cff'], seed: 5, where: k => .45 },
                    { path: (k, t) => .82 - k * k * .5 + Math.sin(k * 13 + t * .3) * .05, long: .65, colors: ['#8a3cff', '#e870e8'], seed: 9, where: k => Math.min(1, Math.max(0, (k - .45) * 3)) }
                ]
            },
            { // a great emerald sweep across the whole sky, no lanterns
                sky: ['#010805', '#03180c', '#08301a', '#0f4a26'], tint: '#46ff7a',
                curtains: [
                    { path: (k, t) => .18 + k ** 1.5 * .8 + Math.sin(k * 4 + t * .22) * .07, long: .34, tail: .5, rays: .35, colors: ['#0f8a34', '#8dff7a'], seed: 3 },
                    { path: (k, t) => .55 + k ** 2 * .5 + Math.sin(k * 5 - t * .3) * .06, long: .22, tail: .6, rays: .25, colors: ['#1fae44', '#d9ffb0'], seed: 7 },
                    { path: wave(.34, .07, .18, 6), long: .5, colors: ['#05502a', '#2fd060'], seed: 4 }
                ]
            },
            { // a rose crown
                sky: ['#12051f', '#2c0d3d', '#56204f', '#8a4a5c'], tint: '#ff7ab8',
                lantern: ['#fff4ee', '#ff9fc4', '#c24f8e'],
                curtains: [
                    { path: (k, t) => .34 + (k - .5) ** 2 * 1.3 + Math.sin(k * 11 + t * .3) * .05, long: .5, colors: ['#8a2fd0', '#ff5fae'], seed: 1 },
                    { path: wave(.66, .08, .24, 4), long: .36, colors: ['#e0568a', '#ffd08a'], seed: 8 },
                    { path: wave(.76, .06, .2, 2), long: .26, colors: ['#1c9a78', '#8fffc4'], seed: 6 }
                ]
            },
            { // still ice-blue ribbons, no lanterns
                sky: ['#01040f', '#04163a', '#0a3560', '#1a6478'], tint: '#5fd8ff',
                curtains: [
                    { path: wave(.42, .14, .16, 3), long: .3, tail: .35, colors: ['#1f5ad8', '#7fe8ff'], seed: 5 },
                    { path: wave(.62, .1, .22, 7), long: .24, tail: .35, colors: ['#1490a8', '#9fffe8'], seed: 2 },
                    { path: wave(.24, .06, .12, 1), long: .2, colors: ['#3a3ac0', '#8fb0ff'], seed: 9 }
                ]
            }
        ];
        const scenes = VARIATIONS.map(v => {
            const [back, bg] = layer(w, h, dpr);
            bg.fillStyle = gradient(bg, 0, shore, v.sky.map((color, i) => [[0, .45, .8, 1][i], color]));
            bg.fillRect(0, 0, w, h);
            stars(bg, w, shore * .9, w * h / 2600, 33);
            return { ...v, back, draw: v.curtains.map(curtain), sprite: v.lantern && lanternSprite(...v.lantern) };
        });
        const HOLD = 18, FADE = 6; // seconds each variation stays, then melts into the next

        const [land, lg] = layer(w, h, dpr);
        const range = (base, height, peaks, color, snow) => {
            for (let i = 0; i < peaks; i++) {
                const x = w * (i + .25 + r() * .5) / peaks, tallness = height * (.55 + r() * .45), half = tallness * (1.3 + r() * .6);
                shape(lg, color, [[x - half, base], [x, base - tallness], [x + half, base]]);
                const top = base - tallness;
                shape(lg, snow, [[x, top], [x + half * .3, top + tallness * .3], [x + half * .12, top + tallness * .24],
                    [x, top + tallness * .34], [x - half * .14, top + tallness * .23], [x - half * .3, top + tallness * .3]]);
            }
        };
        range(shore, unit * .34, tall ? 3 : 5, '#0d2234', '#9fb8c8');
        range(shore, unit * .2, tall ? 4 : 7, '#071522', '#657f94');
        const pine = (x, y, s) => {
            for (let i = 0; i < 4; i++) {
                const wide = s * (.34 - i * .055), top = y - s * (.42 + i * .2);
                shape(lg, '#020b10', [[x - wide, top + s * .36], [x, top], [x + wide, top + s * .36]]);
            }
            lg.fillRect(x - s * .03, y - s * .1, s * .06, s * .12);
        };
        const s = Math.max(40, unit * .13);
        for (let i = 0; i < (tall ? 26 : 46); i++) {
            const left = i % 2, k = r() ** 1.6;
            pine(left ? k * w * .34 : w - k * w * .34, shore + 3, s * (1.15 - k * .75) * (.75 + r() * .5));
        }
        // a cabin with someone still awake
        const cx = w * (tall ? .24 : .19), c = Math.max(34, unit * .085), cy = shore + 2;
        lg.fillStyle = '#12101a';
        lg.fillRect(cx - c / 2, cy - c * .52, c, c * .52);
        lg.fillRect(cx + c * .22, cy - c * .92, c * .12, c * .3);
        shape(lg, '#d8e6f0', [[cx - c * .66, cy - c * .5], [cx, cy - c * .96], [cx + c * .66, cy - c * .5]]);
        shape(lg, '#12101a', [[cx - c * .56, cy - c * .46], [cx, cy - c * .84], [cx + c * .56, cy - c * .46]]);
        glow(lg, cx, cy - c * .24, c, '#ffb54a99');
        lg.fillStyle = '#ffd27a';
        [-.28, .1].forEach(dx => lg.fillRect(cx + dx * c, cy - c * .34, c * .18, c * .2));

        const lanterns = risers(r, w, h, Math.round(Math.max(10, Math.min(20, w * h / 55000))));
        const snow = Array.from({ length: Math.round(w * h / 9000) }, () => ({ x: r(), y: r(), s: .7 + r() * 2, v: 10 + r() * 22, p: r() * 7 }));
        const twinkles = Array.from({ length: 24 }, () => ({ x: r() * w, y: r() * shore * .7, p: r() * 7, s: 3 + r() * 4 }));
        const [scene, sg] = layer(w, shore, dpr);

        return (g, time) => {
            const turn = Math.floor(time / (HOLD + FADE));
            const mix = Math.max(0, (time % (HOLD + FADE) - HOLD) / FADE);
            const showing = [[scenes[turn % scenes.length], 1 - mix], [scenes[(turn + 1) % scenes.length], mix]]
                .filter(([, strength]) => strength > 0);
            ag.clearRect(0, 0, aw, ah);
            ag.globalCompositeOperation = 'lighter';
            showing.forEach(([v, strength]) => v.draw.forEach(draw => draw(time, strength)));

            // everything above the water, so the lake can mirror it
            sg.clearRect(0, 0, w, shore);
            showing.forEach(([v, strength], i) => {
                sg.globalAlpha = i ? strength : 1;
                sg.drawImage(v.back, 0, 0, v.back.width, shore * dpr, 0, 0, w, shore);
            });
            sg.globalCompositeOperation = 'lighter';
            sg.globalAlpha = .72;
            sg.drawImage(aurora, 0, 0, w, shore);
            sg.globalAlpha = 1;
            sg.globalCompositeOperation = 'source-over';
            twinkles.forEach(t => {
                const lit = Math.max(0, Math.sin(time * 1.4 + t.p));
                sg.fillStyle = `rgba(230,255,250,${lit})`;
                sg.fillRect(t.x - t.s * lit, t.y, t.s * 2 * lit, 1);
                sg.fillRect(t.x, t.y - t.s * lit, 1, t.s * 2 * lit);
            });
            const shot = (time % 6) / .8;
            if (shot < 1) {
                const x = w * (.15 + (Math.floor(time / 6) * .41) % .65) + shot * 170, y = shore * .08 + shot * 80;
                const tail = sg.createLinearGradient(x - 90, y - 42, x, y);
                tail.addColorStop(0, '#ffffff00');
                tail.addColorStop(1, `rgba(220,255,245,${Math.sin(shot * Math.PI)})`);
                sg.strokeStyle = tail;
                sg.lineWidth = 2;
                sg.beginPath();
                sg.moveTo(x - 90, y - 42);
                sg.lineTo(x, y);
                sg.stroke();
            }
            sg.drawImage(land, 0, 0, land.width, shore * dpr, 0, 0, w, shore);
            showing.forEach(([v, strength]) => { // the snow and trees catch the color of the lights
                sg.globalAlpha = strength;
                sg.globalCompositeOperation = 'lighter';
                sg.fillStyle = gradient(sg, shore * .55, shore, [[0, v.tint + '00'], [1, v.tint + '24']]);
                sg.fillRect(0, shore * .55, w, shore * .45);
                sg.globalCompositeOperation = 'source-over';
                sg.globalAlpha = 1;
            });
            for (let i = 0; i < 5; i++) { // chimney smoke
                const age = (time * .16 + i / 5) % 1;
                sg.fillStyle = `rgba(200,225,230,${(1 - age) * .2})`;
                sg.beginPath();
                sg.arc(cx + c * .28 + Math.sin(age * 4 + i) * 6 + age * 14, cy - c * .95 - age * c * 1.3, 3 + age * 9, 0, 7);
                sg.fill();
            }

            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(scene, 0, 0, w, shore);
            // the lake: the same picture upside down, rippling
            const deep = h - shore;
            for (let row = 0; row < deep; row += 3) {
                const from = Math.max(0, shore - 3 - row * 1.5), sway = Math.sin(row * .12 - time * 1.7) * (.6 + row / deep * 5);
                g.drawImage(scene, 0, from * dpr, scene.width, 3 * dpr, sway - 8, shore + row, w + 16, 3.5);
            }
            g.fillStyle = gradient(g, shore, h, [[0, '#02141a55'], [1, '#01070cdd']]);
            g.fillRect(0, shore, w, deep);
            for (let i = 0; i < 40; i++) {
                const y = shore + 5 + (i * 47 % 100) / 100 * (deep - 8);
                g.globalAlpha = Math.max(0, Math.sin(time * 1.2 + i * 2.1)) * .22;
                g.fillStyle = showing.at(-1)[1] > .5 ? showing.at(-1)[0].tint : showing[0][0].tint;
                g.fillRect((i * 131.7) % w + Math.sin(time + i) * 8, y, 8 + (y - shore) / deep * 40, 1.4);
            }
            g.globalAlpha = 1;
            // lanterns only join some of the lights, in colors to match, fading with them
            showing.forEach(([v, strength]) => {
                if (!v.sprite) return;
                const span = shore * 1.1;
                lanterns.forEach(l => {
                    const up = (l.start * span + time * l.speed) % span;
                    g.globalAlpha = Math.min(1, up / (span * .1)) * .9 * strength;
                    const size = l.size * 1.45;
                    g.drawImage(v.sprite, l.x * w + Math.sin(time * .4 + l.phase) * 9 - size / 2, shore - up - size * .6, size, size * 1.19);
                });
            });
            g.globalAlpha = 1;
            g.fillStyle = '#eafffa';
            snow.forEach(f => {
                g.globalAlpha = .25 + f.s / 4;
                g.beginPath();
                g.arc((f.x * w + Math.sin(time * .5 + f.p) * 14 + w) % w, (f.y * h + time * f.v) % h, f.s, 0, 7);
                g.fill();
            });
            g.globalAlpha = 1;
        };
    }

    LOOKS.fiesta = { label: 'Fiesta night', top: '#0b0620', low: '#c24a32', make: fiesta };
    LOOKS.northern = { label: 'Northern', top: '#01030f', low: '#14564f', make: northern };

    // ===== Lantern sea: a dark, quiet night with a moon and lotus lights =====
    function lanternSea(w, h, dpr) {
        const r = seeded(207), unit = Math.min(w, h), tall = w < h;
        const y = Math.round(h * (tall ? .7 : .64)), deep = h - y;

        const [back, bg] = layer(w, h, dpr);
        bg.fillStyle = gradient(bg, 0, y, [[0, '#030208'], [.55, '#0a0509'], [.85, '#1c0c0c'], [1, '#3a1a0e']]);
        bg.fillRect(0, 0, w, y);
        stars(bg, w, y * .8, w * h / 7000, 44);
        glow(bg, w * .5, y, unit * .6, '#ff8a3022');
        // a thin crescent moon
        const mx = w * (tall ? .8 : .76), my = h * (tall ? .24 : .27), mr = Math.max(16, unit * .04);
        glow(bg, mx, my, mr * 4, '#ffe3b033');
        const [moon, mg] = layer(mr * 3, mr * 3, dpr);
        mg.fillStyle = '#ffedc4';
        mg.beginPath();
        mg.arc(mr * 1.5, mr * 1.5, mr, 0, 7);
        mg.fill();
        mg.globalCompositeOperation = 'destination-out';
        mg.beginPath();
        mg.arc(mr * 1.95, mr * 1.2, mr * .92, 0, 7);
        mg.fill();
        bg.drawImage(moon, mx - mr * 1.5, my - mr * 1.5, mr * 3, mr * 3);
        // two headlands that slope down into the sea
        [[0, 1], [w, -1]].forEach(([edge, way]) => {
            const points = [[edge, y]];
            [.9, 1, .65, .8, .45, .55, .25, .12].forEach((tallness, i) => points.push([edge + way * w * .042 * i, y - unit * .07 * tallness]));
            points.push([edge + way * w * .36, y]);
            shape(bg, '#0a0407', points);
        });
        bg.fillStyle = gradient(bg, y, h, [[0, '#2a120c'], [.25, '#10070a'], [1, '#030205']]);
        bg.fillRect(0, y, w, deep);

        // one tiny light, reused hundreds of times
        const [dot, dg] = layer(32, 32, 1);
        glow(dg, 16, 16, 16, '#ff9a3caa');
        dg.fillStyle = '#ffe6ad';
        dg.fillRect(13, 12, 6, 8);

        // thousands far away, gathered into two drifting streams
        const far = Array.from({ length: Math.round(Math.max(36, Math.min(80, w * h / 14000))) }, (_, i) => {
            const stream = i % 2 ? .2 : .8;
            return {
                x: i % 5 ? stream + (r() - .5) * .34 : r(), start: r(), size: 4 + r() ** 3 * 13,
                speed: 2 + r() * 6, phase: r() * 7, lean: (i % 2 ? 1 : -1) * r() * .2
            };
        });
        const sprite = lanternSprite('#fff2bd', '#ffac42', '#e0551f');
        const near = Array.from({ length: Math.round(Math.max(9, Math.min(16, w * h / 60000))) }, (_, i) => {
            const k = (i < 4 ? .75 + r() * .25 : r() ** 2 * .6);
            const side = r() < .5 ? r() * .24 : .76 + r() * .24;
            return { x: k > .35 ? side : r(), start: r(), size: 22 + k * Math.min(130, Math.max(80, w * .09)), speed: 5 + k * 12, phase: r() * 7, k };
        }).sort((a, b) => a.k - b.k);

        // lotus lights resting on the water: [across, down, size], clear of the middle
        const lotus = (tall
            ? [[.18, .18, .65], [.8, .3, .8], [.3, .52, 1], [.86, .66, .6], [.62, .12, .4]]
            : [[.09, .5, 1], [.22, .26, .65], [.3, .7, .8], [.72, .66, .75], [.82, .3, .6], [.93, .54, 1.05], [.38, .16, .4], [.63, .18, .42]])
            .map(([x, depth, k], i) => ({ x, depth, k, phase: i * 1.7 }));
        const bloom = (g, x, base, s, time, phase) => {
            const pulse = .9 + Math.sin(time * 1.8 + phase) * .1;
            glow(g, x, base - s * .3, s * 2.6 * pulse, '#ff8a4a55');
            g.strokeStyle = 'rgba(255,176,110,.22)'; // ring spreading on the water
            g.lineWidth = 1;
            const age = (time * .18 + phase / 7) % 1;
            g.globalAlpha = 1 - age;
            g.beginPath();
            g.ellipse(x, base + s * .12, s * (1 + age * 1.4), s * (.2 + age * .28), 0, 0, 7);
            g.stroke();
            g.globalAlpha = 1;
            const petal = (angle, long, wide, color) => {
                g.save();
                g.translate(x, base);
                g.rotate(angle);
                g.fillStyle = color;
                g.beginPath();
                g.moveTo(0, 0);
                g.quadraticCurveTo(-wide, -long * .55, 0, -long);
                g.quadraticCurveTo(wide, -long * .55, 0, 0);
                g.fill();
                g.restore();
            };
            [-1.25, 1.25, -.8, .8].forEach(a => petal(a, s * .95, s * .34, '#c8476a'));
            [-.42, .42].forEach(a => petal(a, s * 1.02, s * .36, '#f0768a'));
            glow(g, x, base - s * .5, s * .8 * pulse, '#ffe9a8cc');
            petal(0, s * .9, s * .32, '#ffb08a');
            petal(0, s * .55, s * .2, '#fff0c4');
            g.fillStyle = '#14080c';
            g.beginPath();
            g.ellipse(x, base + s * .06, s * .9, s * .13, 0, 0, Math.PI);
            g.fill();
            for (let i = 0; i < 6; i++) { // its light stretching down the water
                const wide = s * (1.3 - i * .18) * (1 + Math.sin(time * 3 + phase + i) * .2);
                g.fillStyle = `rgba(255,150,100,${.28 - i * .042})`;
                g.fillRect(x - wide / 2 + Math.sin(time * 1.6 + i + phase) * 2.5, base + s * (.3 + i * .2), wide, 1.5);
            }
        };

        const reflect = (g, x, ly, size, alpha, time) => {
            const mirror = y + (y - ly) * .5;
            if (mirror > h + size) return;
            g.save(); // a soft smear of light, stretched down the water
            g.translate(x + Math.sin(mirror * .08 - time * 1.8) * 3, Math.max(y + size * .4, mirror));
            g.scale(.32, 1);
            g.globalAlpha = alpha * .5;
            glow(g, 0, 0, size * .65, '#ff9a3c66');
            g.restore();
        };

        return (g, time) => {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(back, 0, 0, w, h);

            const span = y * 1.05;
            far.forEach(l => {
                const up = (l.start * span + time * l.speed) % span, k = up / span;
                const x = (l.x + l.lean * k) * w + Math.sin(time * .3 + l.phase) * 7;
                g.globalAlpha = Math.min(1, k * 7) * (1 - k * .45) * (.75 + Math.sin(time * 2 + l.phase) * .25);
                g.drawImage(dot, x - l.size, y - up - l.size, l.size * 2, l.size * 2);
                if (l.size > 9) { // the closer ones show on the water
                    g.globalAlpha *= .25;
                    g.fillStyle = '#ffa547';
                    g.fillRect(x + Math.sin(up * .1 - time * 2) * 4 - l.size / 3, Math.min(h - 2, y + 2 + up * .5), l.size * .66, 1.5);
                }
            });
            g.globalAlpha = 1;

            // the swell: faint rows of waves, wider as they come closer
            for (let row = 0; row < 14; row++) {
                const k = (row / 14) ** 1.5, wy = y + 3 + k * deep;
                g.strokeStyle = `rgba(255,150,100,${.09 - k * .05})`;
                g.lineWidth = 1 + k * 1.5;
                g.beginPath();
                for (let x = 0; x <= w + 24; x += 24) {
                    g.lineTo(x, wy + Math.sin(x * (.033 - k * .02) + time * (.6 + k * .6) + row * 1.7) * (1 + k * 6));
                }
                g.stroke();
            }
            for (let i = 0; i < 40; i++) { // moonlight on the water
                const k = (i * 47 % 100) / 100, x = mx + ((i * 131.7) % 100 / 50 - 1) * (10 + k * 40);
                g.fillStyle = `rgba(255,228,180,${Math.max(0, Math.sin(time * 1.5 + i * 2.3)) * .35 * (1 - k * .6)})`;
                g.fillRect(x, y + 3 + k * deep * .85, 3 + k * 18, 1.3);
            }

            const placed = near.map(l => {
                const up = (l.start * span + time * l.speed) % span;
                return {
                    size: l.size, px: l.x * w + Math.sin(time * .35 + l.phase) * (6 + l.k * 14), py: y - up,
                    alpha: Math.min(1, up / (span * .1)) * (.75 + Math.min(.25, l.k))
                };
            });
            placed.forEach(l => reflect(g, l.px, l.py, l.size, l.alpha, time));

            lotus.forEach(f => {
                const s = Math.max(13, Math.min(38, unit * .045)) * f.k;
                bloom(g, w * f.x, y + 12 + f.depth * (deep - 40) + Math.sin(time * 1.1 + f.phase) * 2, s, time, f.phase);
            });

            placed.forEach(l => {
                g.globalAlpha = l.alpha;
                g.drawImage(sprite, l.px - l.size / 2, l.py - l.size * .6, l.size, l.size * 1.19);
            });
            g.globalAlpha = 1;
        };
    }
    LOOKS.lanterns = { label: 'Lantern sea', top: '#030208', low: '#2a120c', make: lanternSea };

    // build the still parts for one size, then return a function that draws a moment in time
    function build(key, w, h, dpr) {
        const look = LOOKS[key];
        if (look.make) return look.make(w, h, dpr); // a sky that draws itself
        const y = Math.round(h * look.horizon);
        const [back, bg] = layer(w, h, dpr);
        look.paint(bg, w, h, y);
        // still water with a dimmed mirror of the land
        const [water, wg] = layer(w, h - y, dpr);
        wg.save();
        wg.scale(1, -1);
        wg.drawImage(back, 0, 0, back.width, y * dpr, 0, -y, w, y);
        wg.restore();
        wg.globalAlpha = 0.72;
        wg.fillStyle = gradient(wg, 0, h - y, [[0, look.water[0]], [0.4, look.water[1]], [1, look.water[2]]]);
        wg.fillRect(0, 0, w, h - y);
        const [front, fg] = layer(w, h, dpr);
        look.front(fg, w, h);

        const sprite = lanternSprite(...look.lantern), r = seeded(look.seed);
        const amount = Math.round(Math.max(24, Math.min(62, w * h / 17000)) * (look.crowd || 1));
        const lanterns = Array.from({ length: amount }, (_, i) => {
            const near = i < amount * 0.12 ? 0.75 + r() * 0.25 : r() ** 2.2 * 0.6;
            let x = r();
            // the big ones stay at the sides, away from the buttons
            if (near > 0.45) x = i % 2 ? r() * 0.22 : 0.78 + r() * 0.22;
            return { x, start: r(), near, speed: 4 + near * 13, phase: r() * 7, size: 20 + near * Math.min(150, Math.max(90, w * 0.1)) };
        }).sort((a, b) => a.near - b.near);
        const extras = Array.from({ length: look.extras ? Math.round(w / 16) : 26 }, () =>
            ({ x: r(), y: r(), s: 1.5 + r() * 3.5, v: 8 + r() * 18, p: r() * 7 }));

        return (g, time) => {
            g.setTransform(dpr, 0, 0, dpr, 0, 0);
            g.drawImage(back, 0, 0, w, h);
            // water, in thin strips that sway more the closer they are
            const deep = h - y;
            for (let row = 0; row < deep; row += 3) {
                const sway = Math.sin(row * 0.09 - time * 1.6) * (0.5 + row / deep * 5) * (look.calm || 1);
                g.drawImage(water, 0, row * dpr, water.width, Math.min(3 * dpr, water.height - row * dpr), sway - 8, y + row, w + 16, 3);
            }
            const span = y * 1.08;
            const placed = lanterns.map(l => {
                const up = (l.start * span + time * l.speed) % span;
                return {
                    ...l,
                    px: l.x * w + Math.sin(time * 0.35 + l.phase) * (6 + l.near * 16),
                    py: y - up,
                    alpha: Math.min(1, up / (span * 0.08)) * (0.74 + Math.min(0.26, l.near)),
                    wide: l.size * (1 + Math.sin(time * 3 + l.phase) * 0.012)
                };
            });
            // reflections first
            placed.forEach(l => {
                const mirror = y + (y - l.py) * 0.55;
                if (mirror > h + l.size) return;
                g.save();
                g.beginPath();
                g.rect(0, y, w, deep);
                g.clip();
                g.globalAlpha = l.alpha * 0.34;
                g.translate(l.px + Math.sin(mirror * 0.09 - time * 1.6) * 4, mirror);
                g.scale(1, -1.35);
                g.drawImage(sprite, -l.wide / 2, -l.wide * 0.6, l.wide, l.wide * 1.19);
                g.restore();
            });
            // glints on the water
            for (let i = 0; i < 70; i++) {
                const gy = y + 4 + ((i * 47) % 100) / 100 * (deep - 8);
                const long = 6 + (gy - y) / deep * 46;
                g.fillStyle = `rgba(${look.ripple},${Math.max(0, Math.sin(time * 1.3 + i * 2.1)) * 0.24})`;
                g.fillRect((i * 131.7) % w + Math.sin(time + i) * 8, gy, long, 1.5);
            }
            const mist = h * 0.035;
            g.fillStyle = gradient(g, y - mist, y + mist, [[0, look.mist + '00'], [0.5, look.mist + '55'], [1, look.mist + '00']]);
            g.fillRect(0, y - mist, w, mist * 2);
            g.drawImage(front, 0, 0, w, h);
            // a shooting star every few seconds
            const shot = (time % 7) / 0.9;
            if (shot < 1) {
                const sx = w * (0.1 + (Math.floor(time / 7) * 0.37) % 0.7) + shot * 180, sy = h * 0.06 + shot * 70;
                const tail = g.createLinearGradient(sx - 80, sy - 31, sx, sy);
                tail.addColorStop(0, '#ffffff00');
                tail.addColorStop(1, `rgba(255,244,220,${Math.sin(shot * Math.PI)})`);
                g.strokeStyle = tail;
                g.lineWidth = 2;
                g.beginPath();
                g.moveTo(sx - 80, sy - 31);
                g.lineTo(sx, sy);
                g.stroke();
            }
            placed.forEach(l => {
                g.globalAlpha = l.alpha;
                g.drawImage(sprite, l.px - l.wide / 2, l.py - l.wide * 0.6, l.wide, l.wide * 1.19);
            });
            g.globalAlpha = 1;
            if (look.boat) look.boat(g, w, h, time);
            extras.forEach((e, i) => {
                if (look.extras) { // blossoms drifting down
                    const py = (e.y * y + time * e.v) % y, px = e.x * w + Math.sin(time * 0.6 + e.p) * 18;
                    g.save();
                    g.translate(px, py);
                    g.rotate(time * 0.7 + e.p);
                    g.fillStyle = i % 3 ? '#c99bf0aa' : '#ffb3d1aa';
                    for (let k = 0; k < 5; k++) {
                        g.rotate(Math.PI * 0.4);
                        g.beginPath();
                        g.ellipse(0, -e.s * 0.7, e.s * 0.36, e.s * 0.7, 0, 0, 7);
                        g.fill();
                    }
                    g.restore();
                } else { // little sparks over the water
                    const py = y + deep * 0.3 - (e.y * deep + time * e.v * 0.5) % (deep * 0.8);
                    glow(g, e.x * w + Math.sin(time * 0.5 + e.p) * 12, py, e.s * 2.5,
                        Math.sin(time * 2 + e.p) > 0 ? '#ffd28acc' : '#ffd28a55');
                }
            });
        };
    }

    function animate(holder, key) {
        const canvas = document.createElement('canvas'), g = canvas.getContext('2d');
        canvas.setAttribute('aria-hidden', 'true');
        holder.append(canvas);
        const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
        let draw, size = '', last = 0;
        const frame = now => {
            if (!canvas.isConnected) return; // another sky was painted
            const w = holder.clientWidth, h = holder.clientHeight;
            if (w && h && (size !== w + 'x' + h || (!still && now - last > 30))) {
                if (size !== w + 'x' + h) {
                    size = w + 'x' + h;
                    const dpr = Math.min(devicePixelRatio || 1, 1.5);
                    canvas.width = Math.round(w * dpr);
                    canvas.height = Math.round(h * dpr);
                    draw = build(key, w, h, dpr);
                }
                last = now;
                draw(g, still ? 8 : now / 1000);
            }
            requestAnimationFrame(frame);
        };
        frame(performance.now());
    }

    // ===== Moonlight, Last dusk and Wishing night, redrawn =====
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

    function lastDusk(w, h, dpr) {
        return calmWater(w, h, dpr, {
            seed: 23, stars: 30, shine: .5, ripple: '#ffd9a0', sky: ['#1b1238', '#e0795a'], sea: ['#a85360', '#1d0f28'],
            behind(g, time, w, y, unit, halo) {
                const size = unit * .17, cy = y - size * .2 + Math.sin(time * .25) * 3;
                halo(g, w / 2, cy, size * 3.2, '#ffb27048');
                const sun = g.createLinearGradient(0, cy - size, 0, y);
                sun.addColorStop(0, '#ffe3a3');
                sun.addColorStop(1, '#ff8a5c');
                g.save();
                g.beginPath();
                g.rect(0, 0, w, y);
                g.clip();
                g.fillStyle = sun;
                g.beginPath();
                g.arc(w / 2, cy, size, 0, 7);
                g.fill();
                g.restore();
                g.strokeStyle = '#3a1c3c';
                g.lineWidth = 1.6;
                for (let i = 0; i < 4; i++) { // birds heading home
                    const bx = (time * 14 + i * 34) % (w + 200) - 100, by = y * .42 + (i % 2) * 18 + Math.sin(time + i) * 4;
                    const flap = Math.sin(time * 5 + i) * 4;
                    g.beginPath();
                    g.moveTo(bx - 8, by - flap);
                    g.quadraticCurveTo(bx - 3, by - 3, bx, by);
                    g.quadraticCurveTo(bx + 3, by - 3, bx + 8, by - flap);
                    g.stroke();
                }
            },
            land(f, w, y) {
                ridge(f, w, y, y * .07, '#5a2b4e', 9, 2.6);
                ridge(f, w * .34, y, y * .11, '#2b1433', 4, 0);
                f.save();
                f.translate(w, 0);
                f.scale(-1, 1);
                ridge(f, w * .3, y, y * .09, '#2b1433', 4, .4);
                f.restore();
            }
        });
    }

    function wishingNight(w, h, dpr) {
        const r = seeded(91);
        const [sprite, s] = layer(64, 80, dpr); // one paper lantern, lit from below
        const glowing = s.createRadialGradient(32, 40, 2, 32, 40, 32);
        glowing.addColorStop(0, '#ffb45a55');
        glowing.addColorStop(1, '#ffb45a00');
        s.fillStyle = glowing;
        s.fillRect(0, 0, 64, 80);
        const paper = s.createLinearGradient(0, 18, 0, 60);
        paper.addColorStop(0, '#d9623c');
        paper.addColorStop(.6, '#ffab4a');
        paper.addColorStop(1, '#fff0b0');
        s.fillStyle = paper;
        s.beginPath();
        s.moveTo(20, 22);
        s.quadraticCurveTo(32, 13, 44, 22);
        s.lineTo(39, 58);
        s.lineTo(25, 58);
        s.fill();
        const many = Math.round(Math.min(150, Math.max(70, w * h / 8000)));
        const lanterns = Array.from({ length: many }, (_, i) => {
            const near = i < 7 ? .7 + r() * .3 : r() ** 2.6 * .45;
            const x = near > .5 ? (i % 2 ? r() * .2 : .8 + r() * .2) : r(); // big ones stay clear of the middle
            return { x, start: r(), near, p: r() * 7 };
        }).sort((a, z) => a.near - z.near);
        const place = (l, time, y) => {
            const span = y * 1.15, up = (l.start * span + time * (3 + l.near * 12)) % span;
            const size = 12 + l.near * Math.min(100, w * .09);
            return { x: l.x * w + Math.sin(time * .3 + l.p) * (4 + l.near * 14), y: y - up, up, size, alpha: Math.min(1, up / 60) * (.55 + l.near * .45) };
        };

        return calmWater(w, h, dpr, {
            seed: 37, stars: 70, shine: .5, ripple: '#ffc27a', sky: ['#0a0b2b', '#4b2f6e'], sea: ['#2b1e52', '#080818'],
            behind(g, time, w, y, unit, halo) {
                halo(g, w / 2, y, unit * .55, '#ff9d5c30');
            },
            // a lamp-lit stone bridge between two quiet hillside villages
            mirror: true,
            land(f, w, y, unit, halo, r) {
                const u = Math.min(unit, w) / 100, ink = '#0f0b29';
                ridge(f, w, y, y * .14, '#2a1f59', 6, 2.2);
                ridge(f, w, y, y * .07, '#1b1442', 10, .6);
                [[0, 1], [w, -1]].forEach(([edge, side]) => {
                    for (let i = 0; i < 6; i++) { // houses stepping down to the water
                        const wide = (8 + r() * 4) * u, tall = (17 - i * 2.2 + r() * 3) * u;
                        const x = edge + side * i * 8 * u - (side < 0 ? wide : 0);
                        f.fillStyle = ink;
                        f.fillRect(x, y - tall, wide, tall);
                        f.beginPath();
                        f.moveTo(x - u, y - tall);
                        f.lineTo(x + wide / 2, y - tall - 5 * u);
                        f.lineTo(x + wide + u, y - tall);
                        f.fill();
                        f.fillStyle = '#ffc56b';
                        for (let k = 0; k < 2; k++)
                            if (r() > .35) f.fillRect(x + wide * (.22 + k * .42), y - tall + 3 * u, 1.6 * u, 2.4 * u);
                    }
                });
                // the bridge: a gentle curve standing on three arches
                const left = w * .18, span = w * .64, deck = x => y - 7 * u - Math.sin((x - left) / span * Math.PI) * 6 * u;
                f.fillStyle = ink;
                f.beginPath();
                f.moveTo(left, y);
                for (let k = 0; k <= 40; k++) f.lineTo(left + span * k / 40, deck(left + span * k / 40));
                f.lineTo(left + span, y);
                for (let a = 2; a >= 0; a--) {
                    const mid = left + span * (a + .5) / 3;
                    f.lineTo(mid + span * .13, y);
                    f.ellipse(mid, y, span * .13, (a === 1 ? 9 : 6.5) * u, 0, 0, Math.PI, true);
                }
                f.fill();
                for (let k = 1; k < 10; k++) { // little lamps along the rail
                    const x = left + span * k / 10, top = deck(x) - 3 * u;
                    f.fillStyle = ink;
                    f.fillRect(x - u * .2, top, u * .4, 3 * u);
                    halo(f, x, top, 4 * u, '#ffc56b88');
                    f.fillStyle = '#ffe2a0';
                    f.beginPath();
                    f.arc(x, top, u * .7, 0, 7);
                    f.fill();
                }
            },
            over(g, time, w, h, y, unit, halo) {
                lanterns.forEach(l => {
                    const p = place(l, time, y), mirror = y + p.up * .45;
                    if (mirror < h) { // reflection
                        g.globalAlpha = p.alpha * .25;
                        g.drawImage(sprite, p.x - p.size / 2 + Math.sin(time * 2 + mirror * .08) * 3, mirror, p.size, p.size * .8);
                    }
                    g.globalAlpha = p.alpha;
                    g.drawImage(sprite, p.x - p.size / 2, p.y - p.size * .62, p.size, p.size * 1.25);
                });
                g.globalAlpha = 1;
            }
        });
    }

    LOOKS.moonlight = { label: 'Moonlight', top: '#030617', low: '#1d3264', make: moonNight };
    LOOKS.dusk = { label: 'Last dusk', top: '#1b1238', low: '#e0795a', make: lastDusk };
    LOOKS.wishing = { label: 'Wishing night', top: '#0a0b2b', low: '#4b2f6e', make: wishingNight };

    // ----- plug into the existing sky system -----
    Object.entries(LOOKS).forEach(([key, look]) => {
        SCENES[key] = { label: look.label, top: look.top, low: look.low, art: '' };
    });
    BUTTON_COLORS.fireworks = ['#f3d1f4', '#c98bc4'];
    BUTTON_COLORS.harbor = ['#dcc4ff', '#a57be8'];
    BUTTON_COLORS.fiesta = ['#ffe08a', '#ff6f7d'];
    BUTTON_COLORS.northern = ['#d2ffe9', '#4fd6c0'];

    const paintPlain = paintSky;
    paintSky = key => {
        paintPlain(key);
        document.body.classList.toggle('sky-live', !!LOOKS[key]);
        if (LOOKS[key]) animate($('scene'), key);
    };

    // in case the saved sky was painted before this file arrived
    if (LOOKS[currentSky] && $('scene')) paintSky(currentSky);
})();

// ===== Music: top songs, recent picks, full song player =====
(() => {
    const RECENT = 'liwanag_recent';
    const recent = () => {
        try { return JSON.parse(localStorage.getItem(RECENT)) || []; } catch (e) { return []; }
    };
    // ----- Apple's Philippine top songs chart -----
    let chart;
    const topSongs = () => chart || (chart = fetch('https://itunes.apple.com/ph/rss/topsongs/limit=20/json')
        .then(r => r.json())
        .then(data => [].concat(data.feed.entry || []).map(e => {
            const links = [].concat(e.link || []).map(l => l.attributes || {});
            const sound = links.find(l => (l.type || '').startsWith('audio'));
            const page = links.find(l => l.rel === 'alternate');
            return [e['im:name'].label, e['im:artist'].label, {
                img: e['im:image'].at(-1).label.replace(/\/\d+x\d+bb/, '/200x200bb'),
                preview: sound?.href, link: page?.href, start: 0, len: 15
            }];
        }))
        .catch(() => { chart = null; return []; }));

    const row = (s, rank) => {
        const b = press('hit', '', () => setSong([s[0], s[1], { ...s[2], start: 0, len: 15 }]));
        const cover = el('span', 'track-cover vinyl');
        cover.style.backgroundImage = `url("${fromHost(s[2].img, 'mzstatic.com')}")`;
        const words = el('span', 'track-words');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        b.append(...(rank ? [el('em', 'rank', rank)] : []), cover, words);
        return b;
    };

    async function showPicks() {
        clearTimeout(typing);
        const mine = ++latest, mineSongs = recent();
        const part = (title, songs, ranked) => songs.length
            ? [el('p', 'picks', title), ...songs.map((s, i) => row(s, ranked ? i + 1 : 0))] : [];
        $('hits').replaceChildren(...part('Your recent picks', mineSongs), el('p', 'nohit', 'Loading top songs…'));
        const top = await topSongs();
        if (mine !== latest) return; // they started typing or picked a song
        $('hits').replaceChildren(...part('Your recent picks', mineSongs),
            ...(top.length ? part('Top songs in the Philippines on Apple', top, true)
                : [el('p', 'nohit', 'Top songs didn’t load. Type to search instead.')]));
    }

    const search = $('q').oninput;
    $('q').oninput = () => $('q').value.trim() ? search() : showPicks();
    $('q').onfocus = $('q').onclick = () => { if (!$('q').value.trim() && !$('hits').children.length) showPicks(); };
    document.addEventListener('pointerdown', e => {
        if (!e.target.closest('.songbox')) { latest++; $('hits').replaceChildren(); }
    });

    const choose = setSong;
    setSong = s => {
        latest++;
        if (s?.[2]?.preview) {
            const others = recent().filter(x => x[0] !== s[0] || x[1] !== s[1]);
            try { localStorage.setItem(RECENT, JSON.stringify([s, ...others].slice(0, 4))); } catch (e) {}
        }
        choose(s);
    };

    // ----- the official player for the whole song -----
    function playerFor(link) {
        const safe = songLink(link);
        if (!safe) return null;
        const u = new URL(safe);
        if (u.hostname === 'open.spotify.com') {
            const id = u.pathname.match(/\/track\/([a-z0-9]+)/i);
            return id && { src: 'https://open.spotify.com/embed/track/' + id[1], height: 152, name: 'Spotify' };
        }
        u.hostname = 'embed.music.apple.com';
        u.searchParams.delete('uo');
        return { src: u.href, height: 175, name: 'Apple Music' };
    }

    // ----- full song button on the song card -----
    const plainTrack = card;
    card = (s, remove) => {
        const box = plainTrack(s, remove), info = s[2];
        if (!info) return box;

        const full = playerFor(info.link);
        if (full) {
            const button = press('full-song', '♫ Full song on ' + full.name, () => {
                const open = box.querySelector('iframe');
                if (open) {
                    open.remove();
                    button.textContent = '♫ Full song on ' + full.name;
                    return;
                }
                stopSong();
                const frame = el('iframe', 'full');
                frame.src = full.src;
                frame.height = full.height;
                frame.title = s[0] + ' on ' + full.name;
                frame.allow = 'autoplay; encrypted-media';
                button.textContent = 'Close full song';
                button.after(frame, el('small', 'full-note', `Log in to ${full.name} to hear the whole song. Otherwise it may play a short preview.`));
            });
            button.addEventListener('click', () => {
                if (!box.querySelector('iframe')) box.querySelector('.full-note')?.remove();
            });
            const after = box.querySelector('.track-remove');
            after ? after.before(button) : box.append(button);
        }
        return box;
    };

    // closing a window stops the full song too
    ['make', 'read'].forEach(id => $(id).addEventListener('close', () =>
        $(id).querySelectorAll('iframe.full').forEach(f => f.remove())));
})();

// ===== Song picker: search, then choose your favorite part =====
(() => {
    const clamp = (n, low, high) => Math.max(low, Math.min(high, Number(n) || 0));
    const time = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
    const CLIP = 30; // Apple previews are 30 seconds long

    const cover = info => fromHost(info?.img, 'mzstatic.com');
    const clipUrl = info => fromHost(info?.preview, 'apple.com');
    const youtubeId = text => String(text || '').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?(?:[^\s#]*&)?v=|shorts\/|embed\/|live\/))([\w-]{11})(?![\w-])/i)?.[1] || '';
    const FULL_SONGS = false; // true brings back pasted YouTube and Spotify links
    const savedYouTube = info => FULL_SONGS && /^[\w-]{11}$/.test(info?.yt || '') ? info.yt : '';

    const spotifyId = text => String(text || '').match(/(?:open\.spotify\.com\/(?:intl-[a-z-]+\/)?track\/|^spotify:track:)([A-Za-z0-9]{22})(?![A-Za-z0-9])/)?.[1] || '';
    const savedSpotify = info => FULL_SONGS && /^[A-Za-z0-9]{22}$/.test(info?.sp || '') ? info.sp : '';

    let spotifyApi;
    const loadSpotify = () => spotifyApi || (spotifyApi = new Promise(done => {
        const fail = () => { spotifyApi = null; script.remove(); done(null); };
        const timer = setTimeout(fail, 8000);
        const script = document.createElement('script');
        window.onSpotifyIframeApiReady = api => { clearTimeout(timer); done(api); };
        script.src = 'https://open.spotify.com/embed/iframe-api/v1';
        script.onerror = () => { clearTimeout(timer); fail(); };
        document.head.append(script);
    }));

    // Spotify's player, with a button that plays just the favorite part
    function spotifyBox(id, title, info) {
        const box = el('div', 'st-sp');
        const slot = el('div'), holder = el('div');
        holder.append(slot);
        const note = el('small', 'st-note');
        let controller, from = 0, playing = false;
        const label = () => playing ? '❚❚ Pause'
            : info.ytStart ? '▶ Play my part (' + time(info.ytStart) + ')' : '▶ Play my part';
        const button = press('st-watch', 'Loading Spotify…', () => {
            if (!controller) return;
            if (playing) return controller.pause();
            stopSong();
            from = info.ytStart || 0;
            controller.loadUri('spotify:track:' + id, false, from);
            controller.play();
            note.textContent = 'If nothing plays, press play on the Spotify player above.';
        });
        button.disabled = true;
        const open = el('a', 'st-open-sp', 'Open in Spotify ↗');
        open.href = 'https://open.spotify.com/track/' + id;
        open.target = '_blank';
        open.rel = 'noopener';
        box.append(holder, button, note, open);

        loadSpotify().then(api => {
            if (!api) {
                button.hidden = true;
                note.textContent = 'The Spotify player didn’t load. Use Open in Spotify.';
                return;
            }
            api.createController(slot, { uri: 'spotify:track:' + id, height: 80, width: '100%' }, made => {
                controller = made;
                button.disabled = false;
                button.textContent = label();
                made.addListener('playback_update', ({ data }) => {
                    if (!box.isConnected || !box.offsetParent) { if (!data.isPaused) made.pause(); return; }
                    playing = !data.isPaused;
                    button.textContent = label();
                    if (!playing) return;
                    // Spotify plays only a short sample to people it won't give the full song
                    if (data.duration && data.duration <= 31000) {
                        note.textContent = 'Spotify is only playing a short sample here, not your part. Log in to Spotify in this browser, or use a YouTube link.';
                        return;
                    }
                    note.textContent = '';
                    if (data.position / 1000 >= from + info.len) made.pause();
                });
            });
        });
        return box;
    }

    // keeps old or unusual saved values inside safe limits
    function tidy(info) {
        info.len = clamp(info.len || 15, 5, CLIP);
        info.start = clamp(info.start, 0, CLIP - info.len);
        info.ytStart = Math.floor(clamp(info.ytStart, 0, 36000));
        return info;
    }

    function vinyl(info) {
        const disc = el('span', 'st-vinyl');
        disc.setAttribute('aria-hidden', 'true');
        const label = el('i');
        if (cover(info)) label.style.backgroundImage = `url("${cover(info)}")`;
        disc.append(label);
        return disc;
    }

    // title, artist and the album the song came from
    function songWords(s) {
        const words = el('span', 'st-words');
        words.append(el('b', '', s[0]), el('small', '', s[1]));
        if (s[2]?.album) words.append(el('em', 'st-album', s[2].album));
        return words;
    }

    // the moving time, e.g. 0:07 counting up to 0:22, then starting again
    function follow(box, info, paint) {
        let seen = false;
        const step = () => {
            if (box.isConnected) seen = true;
            else if (seen) return;
            const on = playing?.info === info;
            const now = on ? clamp(player.currentTime, info.start, info.start + info.len) : info.start;
            paint(now, on);
            requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    }

    function playButton(box, info, title) {
        const button = press('st-play', '▶', () => {
            if (playing?.button === button) return stopSong();
            box.querySelector('.st-spot')?.replaceChildren(); // never two songs at once
            playSong(box, button, info);
        });
        button.setAttribute('aria-label', 'Play or pause ' + title);
        return button;
    }

    // ----- YouTube's official player: whole songs, starting at any second -----
    let youtubeApi;
    const loadYouTube = () => youtubeApi || (youtubeApi = new Promise(done => {
        if (window.YT?.Player) return done(window.YT);
        const script = document.createElement('script');
        const fail = () => { youtubeApi = null; script.remove(); done(null); };
        const timer = setTimeout(fail, 8000);
        window.onYouTubeIframeAPIReady = () => { clearTimeout(timer); done(window.YT); };
        script.src = 'https://www.youtube.com/iframe_api';
        script.onerror = () => { clearTimeout(timer); fail(); };
        document.head.append(script);
    }));

    // when an upload refuses to play here, stay on the site and offer Apple's preview
    const blockedVideo = (title, artist) => {
        const box = el('div', 'st-blocked');
        const text = el('p', '', 'This YouTube upload can’t play inside other websites. Looking for a preview…');
        box.append(text);
        const same = (a, b) => a.toLowerCase().includes(b.trim().toLowerCase());
        askApple(`${title} ${artist}`.trim(), 'PH').then(list => {
            const match = title && list?.find(r => r.previewUrl && same(r.trackName, title) && (!artist || same(r.artistName, artist)));
            if (!match) {
                text.textContent = 'This YouTube upload can’t play inside other websites. Try another upload of the song.';
                return;
            }
            text.textContent = 'This YouTube upload can’t play here, so this is the song’s short preview.';
            const info = { preview: match.previewUrl, start: 0, len: 30 };
            const button = press('st-preview', '▶ Play preview', () => {
                if (playing?.button === button) {
                    stopSong();
                    button.textContent = '▶ Play preview';
                    return;
                }
                playSong(box, button, info);
                button.textContent = '❚❚ Pause';
                player.addEventListener('pause', () => button.textContent = '▶ Play preview', { once: true });
            });
            box.append(button);
        });
        return box;
    };

    // fills "holder" with the player, playing from "start" (to "end" if given)
    async function youtubePlayer(holder, id, { start = 0, end, autoplay, onTime, onEnd, onFail }) {
        const slot = el('div');
        holder.replaceChildren(slot);
        const api = await loadYouTube();
        if (!slot.isConnected) return;
        const playerVars = { start, playsinline: 1, rel: 0, ...(end ? { end } : {}), ...(autoplay ? { autoplay } : {}) };
        if (!api) {
            const frame = el('iframe', 'st-frame');
            frame.src = `https://www.youtube.com/embed/${id}?${new URLSearchParams(playerVars)}`;
            frame.height = 200;
            frame.allow = 'autoplay; encrypted-media';
            frame.title = 'YouTube player';
            return slot.replaceWith(frame);
        }
        let timer;
        new api.Player(slot, {
            videoId: id, width: '100%', height: 200, playerVars,
            events: {
                onReady: ({ target }) => {
                    if (!onTime) return;
                    timer = setInterval(() => {
                        if (!target.getIframe()?.isConnected) return clearInterval(timer);
                        onTime(target.getCurrentTime() || 0);
                    }, 250);
                },
                onStateChange: ({ data }) => { if (data === 1) stopSong(); if (data === 0) onEnd?.(); }, // one sound at a time
                onError: () => onFail?.()
            }
        });
    }

    // ----- the song card inside a letter, and the small ticket in the maker -----
    const oldCard = card;
    card = (s, remove) => {
        const info = s?.[2];
        const id = info && savedYouTube(info), sp = info && !id && savedSpotify(info);
        const clip = info && !id && !sp && clipUrl(info);
        if (!info || (!clip && !id && !sp)) return oldCard(s, remove); // songs sent before, or Apple links
        tidy(info);

        const box = el('div', remove ? 'st-ticket' : 'st-card');
        const words = songWords(s);
        const disc = el('span', 'st-discwrap');
        const top = el('div', 'st-row');
        disc.append(vinyl(info));
        top.append(disc, words);
        box.append(top);

        // the play button sits on the disc itself
        const onDisc = button => {
            button.className = 'st-ondisc';
            button.setAttribute('aria-label', 'Play or pause ' + s[0]);
            disc.append(button);
        };

        if (clip) {
            onDisc(playButton(box, info, s[0]));
            const clock = el('output', 'st-clock');
            const line = el('span', 'st-line');
            line.append(clock, el('small', 'st-range', `${time(info.start)} – ${time(info.start + info.len)}`));
            words.append(line);
            follow(box, info, now => clock.textContent = time(now));
        }
        if (id) {
            const spot = el('div', 'st-spot small');
            const note = el('small', 'st-note');
            const stop = () => {
                spot.replaceChildren();
                button.textContent = '▶';
                box.classList.remove('on');
            };
            const button = press('', '▶', () => {
                if (spot.children.length) return stop();
                stopSong();
                note.textContent = '';
                button.textContent = '❚❚';
                box.classList.add('on');
                youtubePlayer(spot, id, {
                    start: info.ytStart, end: info.ytStart + info.len, autoplay: 1,
                    onEnd: stop,
                    onFail: () => {
                        spot.replaceChildren(blockedVideo(s[0], s[1]));
                        button.textContent = '▶';
                        box.classList.remove('on');
                    }
                }).then(() => spot.scrollIntoView({ behavior: 'smooth', block: 'nearest' }));
            });
            // closing the window empties the video, so reset the button too
            new MutationObserver(() => { if (!spot.children.length) { button.textContent = '▶'; box.classList.remove('on'); } })
                .observe(spot, { childList: true });
            onDisc(button);
            box.append(spot, note);
        }
        if (sp) {
            const player = spotifyBox(sp, s[0], info);
            const inner = player.querySelector('.st-watch');
            const button = press('', '▶', () => {
                if (inner.disabled) return;
                player.classList.add('live');
                inner.click();
            });
            new MutationObserver(() => {
                const on = inner.textContent.startsWith('❚❚');
                button.textContent = on ? '❚❚' : '▶';
                box.classList.toggle('on', on);
                if (!on && !inner.disabled && inner.textContent.startsWith('▶') && button.dataset.was) player.classList.remove('live');
                button.dataset.was = on ? '1' : '';
            }).observe(inner, { childList: true });
            onDisc(button);
            box.append(player);
        }
        if (remove) {
            const actions = el('div', 'st-actions');
            actions.append(
                press('st-link', 'Edit my part', () => openStudio(s)),
                press('st-link', 'Remove', () => { stopSong(); remove(); }));
            box.append(actions);
        }
        return box;
    };

    // ----- the small card for choosing the part -----
    const studio = el('dialog');
    studio.id = 'studio';
    studio.setAttribute('aria-labelledby', 'stTitle');
    studio.innerHTML = `<div class="st-head">
            <h2 id="stTitle">Choose your part</h2>
            <button type="button" class="st-close" aria-label="Close">✕</button>
        </div>
        <div class="st-deck"></div>`;
    document.body.append(studio);

    // ----- the search bar, right on the message screen -----
    const finder = el('div', 'st-find');
    finder.innerHTML = `<p class="st-prompt" id="stPrompt">A song that reminds me of you</p>
        <div class="st-drop" hidden>
            <p class="st-status" aria-live="polite"></p>
            <div class="st-list"></div>
        </div>
        <div class="st-search" role="search">
            <span class="st-disc" aria-hidden="true"></span>
            <input type="search" aria-labelledby="stPrompt" placeholder="Search a song or artist" autocomplete="off" enterkeyhint="search">
            <button type="button" class="st-seek" aria-label="Search">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="M20 20l-4.5-4.5"/></svg>
            </button>
        </div>`;
    document.querySelector('.songbox').prepend(finder);

    const find = q => studio.querySelector(q);
    const look = q => finder.querySelector(q);
    const input = look('input'), deck = find('.st-deck'), list = look('.st-list'), status = look('.st-status'), drop = look('.st-drop');
    let asked = 0, wait;

    const hideList = () => {
        clearTimeout(wait);
        asked++;
        drop.hidden = true;
        finder.classList.remove('busy');
    };
    const shut = () => { stopSong(); deck.replaceChildren(); studio.close(); };
    find('.st-close').onclick = shut;
    studio.oncancel = e => { e.preventDefault(); shut(); };

    function results(songs, title) {
        status.textContent = title;
        finder.classList.remove('busy');
        list.scrollTop = 0;
        const shown = songs.filter(s => FULL_SONGS || clipUrl(s[2]));
        const first = cover(shown[0]?.[2]);
        if (first) look('.st-disc').style.setProperty('--cover', `url("${first}")`);
        list.replaceChildren(...shown.map(s => {
            const b = press('st-item', '', () => load(s));
            b.append(vinyl(s[2]), songWords(s));
            return b;
        }));
        if (FULL_SONGS) list.append(press('st-item st-missing', 'Can’t find your song? Add a YouTube or Spotify link', () => load(custom())));
    }
    const custom = (info = {}) => ['', '', info];

    const fromApple = r => [r.trackName, r.artistName, {
        img: String(r.artworkUrl100 || '').replace('100x100', '600x600'),
        album: r.collectionName,
        preview: r.previewUrl, link: r.trackViewUrl, start: 0, len: 15
    }];

    async function search(term) {
        const mine = ++asked;
        status.textContent = 'Searching…';
        finder.classList.add('busy');
        list.replaceChildren();
        let found = await askApple(term, 'PH');
        if (found && !found.length) found = await askApple(term, 'US');
        if (mine !== asked) return;
        if (!found) return results([], 'The search didn’t load. Please try again.');
        results(found.map(fromApple), found.length ? 'Results' : 'Nothing found. Try another word.');
    }

    async function chart() {
        const mine = ++asked;
        let recent = [];
        try { recent = JSON.parse(localStorage.getItem('liwanag_recent')) || []; } catch (e) {}
        if (recent.length) results(recent, 'Your recent picks');
        else { list.replaceChildren(); status.textContent = 'Loading top songs…'; }
        try {
            const data = await (await fetch('https://itunes.apple.com/ph/rss/topsongs/limit=12/json')).json();
            if (mine !== asked || recent.length) return;
            results([].concat(data.feed.entry || []).map(e => {
                const links = [].concat(e.link || []).map(l => l.attributes || {});
                return [e['im:name'].label, e['im:artist'].label, {
                    img: e['im:image'].at(-1).label.replace(/\/\d+x\d+bb/, '/600x600bb'),
                    album: e['im:collection']?.['im:name']?.label,
                    preview: links.find(l => (l.type || '').startsWith('audio'))?.href,
                    link: links.find(l => l.rel === 'alternate')?.href, start: 0, len: 15
                }];
            }), 'Top songs in the Philippines');
        } catch (e) {
            if (mine === asked && !recent.length) status.textContent = 'Search a song to begin.';
        }
    }

    // a YouTube link pasted into the search bar
    function loadLink(info) {
        load(custom(info));
    }

    function typed() {
        clearTimeout(wait);
        finder.classList.remove('busy');
        drop.hidden = false;
        const term = input.value.trim();
        if (!FULL_SONGS && /^(https?:|spotify:)/i.test(term)) return results([], 'Type the song title or artist instead.');
        const id = youtubeId(term);
        if (id) { input.value = ''; return loadLink({ yt: id }); }
        const sp = spotifyId(term);
        if (sp) { input.value = ''; return loadLink({ sp }); }
        if (/^(https?:|spotify:)/i.test(term)) return results([], 'Paste a YouTube link, or a Spotify song link.');
        if (term.length < 2) return chart();
        wait = setTimeout(search, 450, term);
    }
    input.oninput = typed;
    input.onfocus = input.onclick = () => { if (drop.hidden) typed(); };
    look('.st-seek').onclick = () => { input.focus(); typed(); };
    input.onkeydown = e => {
        if (e.key === 'Enter') { e.preventDefault(); typed(); }
        if (e.key === 'Escape' && !drop.hidden) { e.preventDefault(); hideList(); }
    };
    // on click, not press, so the buttons below don't jump away from the finger
    document.addEventListener('click', e => { if (!e.target.closest('.st-find')) hideList(); });
    input.addEventListener('focus', () => setTimeout(() => finder.scrollIntoView({ behavior: 'smooth', block: 'nearest' }), 350));
    $('make').addEventListener('close', () => { hideList(); input.value = ''; });

    // ----- the chosen song: pick the favorite part -----
    function load(s) {
        stopSong();
        const info = tidy({ ...s[2] });
        const clip = clipUrl(info);
        const isCustom = !clip;
        // a song chosen from the preview reopens on the preview; everything else starts on the full song
        let mode = clip && (!FULL_SONGS || s[2].used === 'preview') ? 'preview' : 'full';
        const panel = el('div', 'st-chosen');

        const art = el('span', 'st-art');
        art.append(vinyl(info));
        const words = isCustom ? el('span', 'st-words') : songWords(s);
        let title, artist;
        if (isCustom) { // the person names a song we could not find
            [title, artist] = ['Song title', 'Artist'].map((label, i) => {
                const field = el('input', 'st-name');
                field.placeholder = label;
                field.maxLength = 80;
                field.value = s[i];
                field.setAttribute('aria-label', label);
                return field;
            });
            words.append(title, artist);
        }
        const name = () => isCustom
            ? [title.value.trim() || 'A song for you', artist.value.trim() || 'My pick']
            : [s[0], s[1]];
        const song = el('div', 'st-row');
        song.append(art, words);
        panel.append(song);
        deck.replaceChildren(panel);
        hideList();
        input.blur();
        if (!studio.open) studio.showModal();

        const full = el('div', 'st-full'), preview = el('div', 'st-preview');
        const tabs = el('div', 'st-tabs'), lengths = el('div', 'st-lengths');
        const use = press('st-use', '', () => {
            stopSong();
            const chosen = { ...info, used: mode };
            if (mode === 'preview') { delete chosen.yt; delete chosen.sp; }
            setSong([...name(), chosen]);
            input.value = '';
            shut();
        });
        const ready = () => {
            const linked = savedYouTube(info) || savedSpotify(info);
            use.disabled = mode === 'full' && !linked;
            use.textContent = use.disabled ? 'Paste a link to continue'
                : mode === 'preview' ? (FULL_SONGS ? 'Use this preview part' : 'Use this song')
                : info.ytStart ? 'Use this song · starts ' + time(info.ytStart) : 'Use this song';
        };
        const show = next => {
            mode = next;
            stopSong();
            full.hidden = mode !== 'full';
            preview.hidden = mode !== 'preview';
            panel.classList.toggle('full-mode', mode === 'full');
            [...tabs.children].forEach(b => b.setAttribute('aria-pressed', b.dataset.mode === mode));
            if (mode === 'preview') full.querySelector('.st-spot').replaceChildren();
            full.dispatchEvent(new Event('shown'));
            ready();
        };

        if (clip && FULL_SONGS) {
            [['full', 'Full song'], ['preview', '30s preview']].forEach(([key, label]) => {
                const b = press('st-tab', label, () => show(key));
                b.dataset.mode = key;
                tabs.append(b);
            });
            panel.append(tabs);
        }
        panel.append(full, preview);
        fullPicker(full, info, name, ready, () => mode);
        const repaint = clip ? clipPicker(panel, preview, lengths, info, s[0], () => mode) : null;
        if (!repaint) {
            [5, 10, 15, 20, 25, 30].forEach(n => lengths.append(press('st-length', n + 's', () => {
                info.len = n;
                [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === n + 's'));
                full.dispatchEvent(new Event('shown'));
            })));
            [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === info.len + 's'));
        }
        panel.append(el('small', 'st-note', 'How long your part plays'), lengths, use);
        show(mode);
        studio.scrollTop = 0;
    }

    function clipPicker(panel, pane, lengths, info, title, mode) {
        const clock = el('output', 'st-clock');
        const range = el('span', 'st-range');
        const button = playButton(panel, info, title);
        panel.querySelector('.st-art').append(button); // play sits on the cover
        const times = el('div', 'st-times');
        times.append(clock, range);

        const wave = el('div', 'st-wave');
        wave.tabIndex = 0;
        wave.setAttribute('role', 'slider');
        wave.setAttribute('aria-label', 'Where your part starts');
        wave.setAttribute('aria-valuemin', 0);
        for (let i = 0; i < 60; i++) {
            const bar = el('i');
            bar.style.height = 25 + Math.abs(Math.sin(i * 1.7) * Math.cos(i * .45)) * 70 + '%';
            wave.append(bar);
        }
        const windowBox = el('span', 'st-window'), needle = el('span', 'st-needle');
        wave.append(windowBox, needle);

        const paint = () => {
            windowBox.style.left = info.start / CLIP * 100 + '%';
            windowBox.style.width = info.len / CLIP * 100 + '%';
            range.textContent = `${time(info.start)} – ${time(info.start + info.len)}`;
            wave.setAttribute('aria-valuemax', CLIP - info.len);
            wave.setAttribute('aria-valuenow', info.start);
            [...lengths.children].forEach(b => b.setAttribute('aria-pressed', b.textContent === info.len + 's'));
        };
        const play = () => { if (mode() === 'preview') playSong(panel, button, info); };
        let touched = false;
        const move = start => {
            touched = true;
            info.start = clamp(Math.round(start), 0, CLIP - info.len);
            paint();
        };
        [5, 10, 15, 20, 25, 30].forEach(n => lengths.append(press('st-length', n + 's', () => {
            info.len = n;
            move(info.start);
            play();
            pane.parentElement.querySelector('.st-full').dispatchEvent(new Event('shown'));
        })));

        let dragging = false;
        const drag = e => {
            const area = wave.getBoundingClientRect();
            move((e.clientX - area.left) / area.width * CLIP - info.len / 2);
        };
        wave.onpointerdown = e => { dragging = true; wave.setPointerCapture(e.pointerId); drag(e); };
        wave.onpointermove = e => { if (dragging) drag(e); };
        wave.onpointerup = () => { if (dragging) { dragging = false; play(); } };
        wave.onpointercancel = () => dragging = false;
        wave.onkeydown = e => {
            const step = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
            if (!step) return;
            e.preventDefault();
            move(info.start + step);
            play();
        };

        wave.title = 'Drag to the part you love';
        pane.append(wave, times);
        paint();
        follow(panel, info, (now, on) => {
            clock.textContent = time(now);
            needle.style.left = now / CLIP * 100 + '%';
            needle.hidden = !on;
        });
        study(info.preview).then(result => {
            if (!result || !panel.isConnected) return;
            const bars = wave.querySelectorAll('i');
            bars.forEach((bar, i) => bar.style.height = result.heights[Math.floor(i * 1.5)] + '%');
            if (!touched && result.dots.length) { // suggest a lively part, likely the chorus
                info.start = clamp(Math.round(result.dots[0]), 0, CLIP - info.len);
                paint();
                if (playing?.info === info) player.currentTime = info.start;
            }
        });
        return paint;
    }

    function fullPicker(box, info, name, changed, mode) {
        const finds = el('div', 'st-finds');
        [['Find on YouTube ↗', q => 'https://www.youtube.com/results?search_query=' + q],
         ['Find on Spotify ↗', q => 'https://open.spotify.com/search/' + q]].forEach(([label, url]) => {
            const a = el('a', 'st-yt', label);
            a.target = '_blank';
            a.rel = 'noopener';
            a.href = url('');
            a.onclick = () => a.href = url(encodeURIComponent(name().join(' ').replace('A song for you My pick', '')));
            finds.append(a);
        });
        const link = el('input', 'st-url');
        link.type = 'url';
        link.placeholder = 'Paste a YouTube or Spotify link';
        link.setAttribute('aria-label', 'YouTube or Spotify link');

        const spot = el('div', 'st-spot');
        const help = el('small', 'st-note');
        const chosen = el('input');
        chosen.inputMode = 'numeric';
        chosen.placeholder = '1:05';
        chosen.setAttribute('aria-label', 'Your part starts at, minutes and seconds');
        chosen.value = info.ytStart ? time(info.ytStart) : '';
        chosen.oninput = () => {
            const [a, b] = chosen.value.split(':');
            info.ytStart = Math.floor(clamp(b === undefined ? a : Number(a) * 60 + Number(b), 0, 36000));
            changed();
        };
        chosen.onchange = () => { if (savedYouTube(info)) { spot.replaceChildren(); show(); } };
        let at = 0;
        const here = press('st-here', 'Start my part here', () => {
            info.ytStart = Math.floor(at);
            chosen.value = time(info.ytStart);
            help.textContent = `Saved ✓ Your part starts at ${chosen.value}.`;
            changed();
        });
        const label = el('label', '', 'Starts at ');
        label.append(chosen);
        const row = el('div', 'st-mark');
        row.append(here, label);

        let loaded = '';
        const show = () => {
            const yt = savedYouTube(info), sp = !yt && savedSpotify(info);
            row.hidden = !yt && !sp;
            here.hidden = !yt;
            row.classList.toggle('typed', !yt);
            help.textContent = yt
                ? `Play the video, then tap the button when your favorite part starts. It plays for ${info.len}s.`
                : sp ? 'Type when your part starts (like 1:05), then tap Play my part to check it.'
                : 'In the YouTube or Spotify app: Share, then Copy link.';
            const want = yt || sp || '';
            if (mode() !== 'full' || !want || (loaded === want && spot.children.length)) return;
            loaded = want;
            if (sp) return spot.replaceChildren(spotifyBox(sp, name()[0], info));
            here.disabled = true;
            youtubePlayer(spot, yt, {
                start: info.ytStart,
                onTime: now => {
                    at = now;
                    here.disabled = now < 1;
                    here.textContent = now < 1 ? 'Start my part here' : 'Start my part at ' + time(now);
                },
                onFail: () => spot.replaceChildren(blockedVideo(...name()))
            });
        };
        link.oninput = () => {
            const text = link.value.trim();
            const yt = youtubeId(text), sp = spotifyId(text);
            delete info.yt;
            delete info.sp;
            if (yt) info.yt = yt;
            if (sp) info.sp = sp;
            spot.replaceChildren();
            show();
            if (text && !yt && !sp) help.textContent = 'That isn’t a YouTube or Spotify song link yet. Use the full link.';
            changed();
        };
        if (savedYouTube(info)) link.value = 'https://youtu.be/' + info.yt;
        else if (savedSpotify(info)) link.value = 'https://open.spotify.com/track/' + info.sp;
        box.addEventListener('shown', show);
        box.append(finds, link, help, spot, row);
    }

    function openStudio(current) {
        load(current);
    }

    // closing a window stops the video too
    ['make', 'read'].forEach(id => $(id).addEventListener('close', () =>
        $(id).querySelectorAll('.st-spot').forEach(spot => spot.replaceChildren())));
})();

// ===== Album pictures glow when pressed (works with touch and mouse) =====
document.addEventListener('pointerdown', event => {
    const disc = event.target.closest('.st-vinyl, .st-disc, .st-chosen .st-art');
    if (!disc) return;
    disc.classList.add('glow');
    setTimeout(() => disc.classList.remove('glow'), 700);
});

// ===== Share picture: a showpiece lantern matched to your own sky =====
(() => {
    if (friendSlug) return;

    const font = document.createElement('link');
    font.rel = 'stylesheet';
    font.href = 'https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@1,500;1,600&display=swap';
    document.head.append(font);

    // each sky has its own hand-picked lanterns: name, shape, paper, candle, tassel color, pattern
    const set = (name, shape, color, candle, tc, pattern) => ({ name, shape, color, candle, tc, pattern, tassel: 'both' });
    const MATCHES = {
        fiesta: ['Under a night full of fiesta lights',
            set('Fiesta Heart', 'heart', '#ff3d6e', '#ffc23d', '#2ee6c8', 'sparkles'),
            set('Mango Parol', 'diamond', '#ffb000', '#ff5a36', '#ff3d9a', 'stars'),
            set('Sampaguita Flame', 'tulip', '#fff0d6', '#ff8a1f', '#e8363a', 'flowers')],
        moonlight: ['Beneath a quiet, watchful moon',
            set('Moonpearl', 'round', '#cfd8ff', '#7fa2ff', '#f4eacb', 'moons'),
            set('Midnight Bloom', 'tulip', '#8f7bff', '#ffd98a', '#9fd8ff', 'sparkles'),
            set('Silver Wish', 'bell', '#a9c8ff', '#ffe2a6', '#c9b6ff', 'stars')],
        northern: ['Where the northern lights dance',
            set('Aurora Jade', 'diamond', '#4fe0b0', '#8affd8', '#b58cff', 'sparkles'),
            set('Glacier Glow', 'hexagon', '#8fe8ff', '#5dffb0', '#ff9ad5', 'snow'),
            set('Polar Violet', 'oval', '#b58cff', '#4ff0d0', '#d8fff2', 'stars')],
        fireworks: ['Under a lavender dusk',
            set('Lavender Heart', 'heart', '#d6a8ff', '#ff8fc8', '#ffd98a', 'hearts'),
            set('Twilight Orchid', 'tulip', '#ff9ed2', '#b48cff', '#8fd8ff', 'flowers'),
            set('Violet Moonrise', 'sky', '#b892ff', '#ffb36b', '#ff86c3', 'moons')],
        harbor: ['Where little lights meet the water',
            set('Harbor Blossom', 'tulip', '#ff8fc0', '#ffc46b', '#c9a2ff', 'flowers'),
            set('Sapphire Tide', 'drum', '#7f9cff', '#ff7ac0', '#7ff0e0', 'sparkles'),
            set('Plum Lighthouse', 'sky', '#c98bff', '#ffae6a', '#ff86b5', 'stars')],
        dusk: ['As the last sun of 2026 goes down',
            set('Golden Goodbye', 'sky', '#ffb24a', '#ff5d5d', '#ffe29a', 'suns'),
            set('Coral Promise', 'heart', '#ff7f6e', '#ffd166', '#b98cff', 'hearts'),
            set('Sunset Silk', 'paper', '#ffd18a', '#ff6a3d', '#e8709c', 'flowers')],
        lanterns: ['In a sea of a thousand wishes',
            set('Ember Crown', 'sky', '#ff9a3c', '#ffd166', '#ff4d5e', 'sparkles'),
            set('Amber Star', 'hexagon', '#ffc14d', '#ff6a2e', '#fff0c4', 'stars'),
            set('Ruby Glow', 'garlic', '#ff5b4d', '#ffc14d', '#ffd98a', 'suns')],
        wishing: ['On a night made for wishing',
            set('Rose Wish', 'round', '#ff9ec4', '#ffd98a', '#b58cff', 'hearts'),
            set('Starlit Plum', 'diamond', '#c88bff', '#ff9a7a', '#ffe29a', 'stars'),
            set('Dreaming Peach', 'bell', '#ffc0a0', '#ff7fb0', '#9fd8ff', 'sparkles')]
    };
    let turn = Math.floor(Math.random() * 3); // each new picture shows the next one

    const picture = src => new Promise(done => {
        const img = new Image();
        img.onload = () => done(img);
        img.onerror = () => done(null);
        img.src = src;
    });
    const svgPicture = (markup, w, h) => picture('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(
        markup.replace('<svg ', `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" `)));
    // wide enough that the glow is never cut off
    const lanternImage = d => svgPicture(art(d).replace('class="aura"', 'class="aura" opacity=".6"').replace('viewBox="0 0 100 130"', 'viewBox="-20 -15 140 160"'), 875, 1000);

    // the sky you picked, exactly as it looks on your page
    async function paintBackground(g, W, H) {
        const sky = SCENES[currentSky] || SCENES.moonlight;
        const fill = g.createLinearGradient(0, 0, 0, H);
        fill.addColorStop(.2, sky.top);
        fill.addColorStop(1, sky.low);
        g.fillStyle = fill;
        g.fillRect(0, 0, W, H);

        const svg = $('scene')?.querySelector('svg');
        if (svg?.childElementCount) {
            const copy = svg.cloneNode(true);
            ['xmlns', 'width', 'height'].forEach(name => copy.removeAttribute(name));
            const img = await svgPicture(copy.outerHTML.replace(' xmlns="http://www.w3.org/2000/svg"', ''), W, H);
            if (img) g.drawImage(img, 0, 0, W, H);
        }
        $('scene')?.querySelectorAll('canvas').forEach(live => {
            if (!live.width || !live.height) return;
            const scale = Math.max(W / live.width, H / live.height);
            g.drawImage(live, (W - live.width * scale) / 2, H - live.height * scale, live.width * scale, live.height * scale);
        });
    }

    const halo = (g, x, y, r, color, strength) => {
        const f = g.createRadialGradient(x, y, 0, x, y, r);
        f.addColorStop(0, color + strength);
        f.addColorStop(1, color + '00');
        g.fillStyle = f;
        g.fillRect(x - r, y - r, r * 2, r * 2);
    };

    // soft beams of light fanning out behind the big lantern
    function rays(g, x, y, r, color) {
        const f = g.createRadialGradient(x, y, r * .15, x, y, r);
        f.addColorStop(0, color + '26');
        f.addColorStop(1, color + '00');
        g.fillStyle = f;
        for (let i = 0; i < 18; i++) {
            const at = i / 18 * Math.PI * 2, wide = i % 2 ? .045 : .09;
            g.beginPath();
            g.moveTo(x, y);
            g.arc(x, y, r * (i % 2 ? .8 : 1), at - wide, at + wide);
            g.fill();
        }
    }

    // four-point sparkles and rising embers around it
    function sparkles(g, x, y, r, colors) {
        for (let i = 0; i < 70; i++) {
            const at = i * 2.39996, far = r * (.55 + (i * 37 % 100) / 100 * .65);
            const px = x + Math.cos(at) * far, py = y + Math.sin(at) * far * 1.1;
            const s = i % 7 ? 2 + i % 3 : 11 + i % 3 * 5;
            g.fillStyle = i % 3 ? '#fff6dc' : colors[i % 2];
            g.globalAlpha = .35 + (i % 5) / 8;
            g.beginPath();
            if (i % 7) g.arc(px, py, s, 0, 7);
            else {
                g.moveTo(px, py - s);
                [[s, 0], [0, s], [-s, 0], [0, -s]].forEach(([dx, dy]) => g.quadraticCurveTo(px, py, px + dx, py + dy));
            }
            g.fill();
        }
        g.globalAlpha = 1;
    }

    async function poster(tall, same, sharp = 1) {
        const W = tall ? 1080 : 1200, H = tall ? 1920 : 900;
        const canvas = document.createElement('canvas');
        canvas.width = W * sharp;
        canvas.height = H * sharp;
        const g = canvas.getContext('2d');
        g.scale(sharp, sharp); // same layout, more pixels
        await paintBackground(g, W, H);

        const [tagline, ...choices] = MATCHES[currentSky] || MATCHES.moonlight;
        const d = choices[(same ? turn - 1 : turn++) % choices.length]; // same: reuse the one just shown

        // shade so the words stay readable on any sky
        g.fillStyle = '#05031030';
        g.fillRect(0, 0, W, H);
        const shade = tall ? g.createLinearGradient(0, H, 0, H * .52) : g.createLinearGradient(0, 0, W * .66, 0);
        shade.addColorStop(0, '#050310d0');
        shade.addColorStop(.6, '#05031090');
        shade.addColorStop(1, '#05031000');
        g.fillStyle = shade;
        g.fillRect(0, 0, W, H);

        const x = tall ? W / 2 : W * .73, y = tall ? H * .345 : H * .47;
        const wide = tall ? 900 : 640, reach = tall ? 640 : 460;
        g.globalCompositeOperation = 'lighter'; // light adds to light
        halo(g, x, y, reach, d.candle, '43');
        halo(g, x, y, reach * .55, d.color, '30');
        rays(g, x, y, reach * 1.15, d.candle);
        g.globalCompositeOperation = 'source-over';

        // smaller lanterns in matching colors, some near and some far
        const friends = await Promise.all(choices.map(c => lanternImage(c)));
        const places = tall
            ? [[135, 400, 210, -.16, .9], [950, 330, 160, .14, .75], [960, 950, 250, .1, .95], [115, 1000, 140, -.08, .65], [855, 160, 100, .1, .5], [235, 190, 90, -.1, .45]]
            : [[1110, 150, 140, .14, .8], [640, 130, 100, -.12, .6], [1120, 700, 180, .1, .9], [625, 690, 120, -.14, .65], [520, 90, 70, .1, .45]];
        places.forEach(([px, py, size, tilt, alpha], i) => {
            const img = friends[i % friends.length];
            if (!img) return;
            g.save();
            g.globalAlpha = alpha;
            g.translate(px, py);
            g.rotate(tilt);
            g.drawImage(img, -size / 2, -size * .57, size, size * 1000 / 875);
            g.restore();
        });

        sparkles(g, x, y, tall ? 450 : 300, [d.candle, d.tc]);
        const hero = await lanternImage(d);
        if (hero) g.drawImage(hero, x - wide / 2, y - wide * 80 / 140, wide, wide * 1000 / 875);

        try {
            await Promise.all(['italic 600 100px "Cormorant Garamond"', 'italic 500 40px "Cormorant Garamond"', '500 30px Quicksand', '700 30px Quicksand']
                .map(f => document.fonts.load(f)));
        } catch (e) {}

        const serif = (px, weight = 600) => `italic ${weight} ${px}px "Cormorant Garamond", Georgia, serif`;
        const sans = (px, weight = 500) => `${weight} ${px}px Quicksand, sans-serif`;
        const write = (text, atX, atY, style, color, max, align = 'center') => {
            g.textAlign = align;
            g.font = style;
            g.fillStyle = color;
            g.fillText(text, atX, atY, max);
        };
        const left = tall ? W / 2 : 80, align = tall ? 'center' : 'left', room = tall ? W - 140 : 520;
        const line = (text, atY, style, color) => write(text, left, atY, style, color, room, align);
        const pill = (text, atY, size) => {
            g.font = sans(size, 700);
            const w = Math.min(g.measureText(text).width + size * 2.2, room), h = size * 2.3;
            const from = tall ? (W - w) / 2 : left;
            g.beginPath();
            if (g.roundRect) g.roundRect(from, atY - h / 2, w, h, h / 2);
            else g.rect(from, atY - h / 2, w, h);
            g.fillStyle = '#00000055';
            g.fill();
            g.strokeStyle = d.candle;
            g.lineWidth = 2;
            g.stroke();
            write(text, from + w / 2, atY + size * .35, sans(size, 700), '#fff8e8', w - size);
        };

        g.shadowColor = '#000000b0';
        g.shadowBlur = 18;
        line('L I W A N A G  ·  N E W  Y E A R  2 0 2 7', tall ? 130 : 90, sans(tall ? 28 : 19, 700), '#ffd166');
        line(owner + '’s', tall ? 1285 : 235, serif(tall ? 140 : 118), '#fff8e8');
        line('lantern sky', tall ? 1410 : 342, serif(tall ? 140 : 118), '#fff8e8');
        line(tagline, tall ? 1485 : 410, serif(tall ? 46 : 34, 500), '#e9dcff');
        g.fillStyle = d.candle;
        g.fillRect(tall ? W / 2 - 45 : left, tall ? 1520 : 445, 90, 3);
        line('Send me a little light', tall ? 1595 : 520, sans(tall ? 48 : 36, 700), '#fff8e8');
        line('A memory, a message, or a wish for 2027', tall ? 1648 : 566, sans(tall ? 32 : 23), '#ded6f2');
        pill('Opens at midnight · January 1, 2027', tall ? 1730 : 650, tall ? 28 : 21);
        line(shareLink().replace(/^https?:\/\//, ''), H - (tall ? 90 : 55), sans(tall ? 30 : 22), '#ffffffc0');
        return toPicture(canvas);
    }

    // save this picture so chat apps can show it beside your link
    async function publishCard() {
        if (!slug || !pass) return;
        const wide = await createImageBitmap(await poster(false, true, 2));
        const card = document.createElement('canvas');
        card.width = 1800;
        card.height = 945; // the shape link previews use, so nothing gets cut off
        const g = card.getContext('2d');
        g.scale(1.5, 1.5); // saved at 1800 x 945
        g.imageSmoothingQuality = 'high';
        g.filter = 'blur(24px) brightness(.6)';
        g.drawImage(wide, 0, -135, 1200, 900);
        g.filter = 'none';
        g.drawImage(wide, 180, 0, 840, 630);
        const { data, error } = await db.rpc('set_card', { p_slug: slug, p_key: pass, p_image: card.toDataURL('image/jpeg', .92).split(',')[1] });
        if (error || !data) console.error('Link preview not saved', error);
    }
    storyImage = async () => {
        const picture = await poster(onPhone());
        publishCard().catch(console.error);
        return picture;
    };
})();

// ===== Lifelike lanterns: soft candle glow, warm paper and a small shadow =====
(() => {
    const flat = art;
    let made = 0;
    art = d => {
        const hex = (v, set, fallback) => /^#[0-9a-f]{6}$/i.test(v) ? v : set[v] || fallback;
        const chosen = hex(d.candle, F, F.orange), paper = hex(d.color, C, C.orange), id = 'glow' + made++;
        // the glow keeps the candle's hue at full strength, so a deep color still shows at night
        const parts = [1, 3, 5].map(i => parseInt(chosen.slice(i, i + 2), 16)), top = Math.max(...parts);
        const candle = top < 40 ? paper : '#' + parts.map(v => Math.round(v * 255 / top).toString(16).padStart(2, '0')).join('');
        const fade = (name, stops, attrs = '') => `<radialGradient id="${id}${name}" ${attrs}>${stops.map(([at, color, alpha]) =>
            `<stop offset="${at}" stop-color="${color}" stop-opacity="${alpha}"/>`).join('')}</radialGradient>`;
        const svg = flat({ ...d, candle }); // the flame uses the brightened color too
        const body = svg.match(/<clipPath id="[^"]+"><path d="([^"]+)"/)?.[1];
        if (!body) return svg;
        const defs = `<defs>${fade('a', [[0, candle, 1], [.45, candle, .8], [.68, candle, .38], [.85, candle, .13], [1, candle, 0]])}
            ${fade('h', [[0, '#fffbe6', .95], [.35, candle, .6], [1, candle, 0]])}
            ${fade('s', [[0, candle, .7], [1, candle, 0]])}
            <linearGradient id="${id}p" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1c0524" stop-opacity=".38"/><stop offset=".42" stop-color="#1c0524" stop-opacity="0"/><stop offset=".7" stop-color="${candle}" stop-opacity=".12"/><stop offset="1" stop-color="#fff1c4" stop-opacity=".55"/></linearGradient></defs>`;
        return svg
            // the hard disc behind becomes light that fades away, with a soft shadow below
            .replace(/<circle cx="50" cy="62" r="60"[^>]*\/>/, `<circle class="aura" cx="50" cy="60" r="70" fill="url(#${id}a)"/>${defs}<ellipse cx="50" cy="106" rx="34" ry="13" fill="url(#${id}s)"/>`)
            .replace(/<circle class="halo"[^>]*\/>/, `<circle class="halo" cy="15" r="27" fill="url(#${id}h)"/>`)
            // darker at the top, lit from the flame below
            .replace(/<path d="[^"]+" fill="none" stroke="#ffe7a8"/, m => `<path d="${body}" fill="url(#${id}p)"/>${m}`);
    };
    // redraw any lanterns that arrived before this style did
    if (friendSlug) { $('crowd')?.lastChild.replaceChildren(); showCrowd(); }
    if ($('start')) welcomePage(); // the front page was drawn early too
})();

// ===== Sent lanterns: each in its own spot, all on screen, gently floating =====
(() => {
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    const traits = []; // one per lantern, so a redraw never changes it
    const salt = Math.random() * 1000; // a new arrangement on every visit
    const noise = n => { const v = Math.sin((n + salt) * 91.7) * 43758.5453; return v - Math.floor(v); };

    const traitsFor = i => traits[i] || (traits[i] = (() => {
        const kind = Math.random();
        return {
            size: kind < .3 ? 48 + Math.random() * 10 : kind < .75 ? 62 + Math.random() * 14 : 86 + Math.random() * 24,
            phase: Math.random() * 7
        };
    })());

    // the open part of the screen, below the words and above the buttons
    function room(w, h) {
        const lowest = ids => Math.max(0, ...ids.map(q => document.querySelector(q)?.getBoundingClientRect().bottom || 0).filter(y => y < h * .6));
        const top = lowest(['#top', '#note', '#crowd > p', '#bar']) + 8;
        const bar = $('bar').getBoundingClientRect();
        const bottom = bar.height && bar.top > h * .6 ? bar.top - 6 : h - 16;
        return { left: 8, top, width: w - 16, height: Math.max(160, bottom - top) };
    }

    function place() {
        const lanterns = [...document.querySelectorAll('#sky > .l, #crowd .l')], n = lanterns.length;
        if (!n) return;
        const w = document.documentElement.clientWidth, area = room(w, innerHeight);
        const t = still.matches ? 0 : performance.now() / 1000;
        // a loose grid with spare cells, so it looks scattered but nothing hides
        const cols = Math.max(2, Math.ceil(Math.sqrt(n * 1.35 * area.width / area.height)));
        const rows = Math.max(1, Math.ceil(n * 1.35 / cols));
        const cw = area.width / cols, ch = area.height / rows;
        const cells = Array.from({ length: cols * rows }, (_, i) => i).sort((a, b) => noise(a) - noise(b));
        lanterns.forEach((lantern, i) => {
            const p = traitsFor(i), cell = cells[i];
            const size = Math.min(p.size * (w <= 600 ? .9 : 1), cw * .88, ch / 1.5);
            const x = area.left + (cell % cols) * cw + (cw - size) * (.15 + noise(i + 50) * .7) + Math.sin(t * .6 + p.phase) * 3;
            const y = area.top + Math.floor(cell / cols) * ch + Math.max(0, ch - size * 1.4) * noise(i + 90) + Math.sin(t * .9 + p.phase) * 5;
            // glide to a new spot when the sky changes
            const at = lantern.at || (lantern.at = p.at || { x, y });
            at.x += (x - at.x) * .12;
            at.y += (y - at.y) * .12;
            p.at = at;
            lantern.classList.add('drifter');
            lantern.style.width = size + 'px';
            lantern.style.scale = '1';
            lantern.style.translate = `${at.x}px ${at.y}px`;
            lantern.style.rotate = Math.sin(t * .7 + p.phase) * 3 + 'deg';
        });
    }

    // place new ones at once, then keep them bobbing
    new MutationObserver(place).observe(document.querySelector('main'), { childList: true, subtree: true });
    addEventListener('resize', place);
    (function frame() {
        place();
        requestAnimationFrame(frame);
    })();
})();


// a letter that is itself a paper lantern: ribbed paper, candle glow, gold caps and a tassel
let letterCount = 0;
function letterLantern(value, paper, candle) {
    const ok = (v, other) => /^#[0-9a-f]{6}$/i.test(v) ? v : other;
    const c = ok(paper, '#f58a2e'), f = ok(candle, '#ffd23f'), id = 'abc' + letterCount++;
    const ch = ([...String(value)][0] || '').replace(/&/g, '&amp;').replace(/</g, '&lt;');
    const text = 'x="50" y="90" text-anchor="middle" font-family="Quicksand, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="100"';
    const ribs = [28, 39, 50, 61, 72, 83].map(y => `M0 ${y}Q50 ${y + 6} 100 ${y}`).join('');
    return `<svg viewBox="0 0 100 130" aria-hidden="true">
<defs><clipPath id="${id}c"><text ${text}>${ch}</text></clipPath>
<radialGradient id="${id}g" cx=".5" cy=".62" r=".55"><stop offset="0" stop-color="#fffbe0"/><stop offset=".45" stop-color="${f}" stop-opacity=".85"/><stop offset="1" stop-color="${f}" stop-opacity="0"/></radialGradient></defs>
<circle cx="50" cy="56" r="56" fill="${f}" opacity=".16"/>
<path d="M50 0V22" stroke="#e8b64c" stroke-width="1.5"/>
<text ${text} fill="${c}" stroke="#ffe7a8" stroke-width="7" stroke-linejoin="round" paint-order="stroke">${ch}</text>
<g clip-path="url(#${id}c)"><rect width="100" height="110" fill="url(#${id}g)"/><path d="${ribs}" fill="none" stroke="#5a1c00" stroke-opacity=".35" stroke-width="1.2"/></g>
<rect x="38" y="14" width="24" height="7" rx="2" fill="#c8922f"/><rect x="36" y="93" width="28" height="7" rx="2" fill="#c8922f"/>
<g class="tas"><path d="M50 100V108" stroke="#e8b64c" stroke-width="1.5"/><circle cx="50" cy="110" r="3.5" fill="#e8b64c"/><path d="M47 112H53L57 129H43Z" fill="${c}"/></g></svg>`;
}

// sticker shapes, used by the owner's page and the friend's view
const STICKERS = {
    heart: ['#ff8fab', 'M12 21C5 16 2 12 3 8c1-5 7-5 9-1 2-4 8-4 9 1 1 4-2 8-9 13z'],
    star: ['#ffd166', 'M12 2l3 7 7 .6-5.3 4.7L18.3 22 12 18l-6.3 4 1.6-7.7L2 9.6 9 9z'],
    moon: ['#fff1c1', 'M15 2a10 10 0 1 0 7 14A8 8 0 0 1 15 2z'],
    flower: ['#d7a8ff', 'M12 2a4 4 0 0 1 3 7 4 4 0 1 1 1 7 4 4 0 1 1-8 0 4 4 0 1 1 1-7 4 4 0 0 1 3-7z'],
    sparkle: ['#bfe8ff', 'M12 1c1 7 4 10 11 11-7 1-10 4-11 11-1-7-4-10-11-11C8 11 11 8 12 1z']
};

// ===== Settings: gear, one sky change, preview, and decorating =====
if (!friendSlug && $('menu')) {
    const menu = $('menu');
    const make = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        if (tag === 'button') node.type = 'button';
        return node;
    };
    const read = (key, fallback) => {
        try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch (e) { return fallback; }
    };
    const write = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} };

    $('dots').innerHTML = '<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="3.2"/><path d="M10.3 3h3.4l.5 2.4 1.7 1 2.3-.8 1.7 3-1.8 1.6v3.6l1.8 1.6-1.7 3-2.3-.8-1.7 1-.5 2.4h-3.4l-.5-2.4-1.7-1-2.300.8-1.7-3 1.800-1.600v-3.600L4.100 8.600l1.7-3 2.300.8 1.700-1z"/></svg>';
    $('dots').setAttribute('aria-label', 'Settings');

    // ----- the sky can be changed one more time only -----
    const changed = 'liwanag_sky_changed_' + slug;
    const openPicker = pickSky;
    pickSky = (name, current, done, label) => {
        if (label !== 'Save sky') return openPicker(name, current, done, label);
        if (read(changed, false)) return;
        openPicker(name, current, chosen => {
            if (chosen === current) return $('welcome').remove();
            if (document.querySelector('.card-pop')) return;
            const box = popup(`<h2>Are you sure you want to change it?</h2>
                <p>This is your last change. After this, your sky stays for good.</p>
                <button class="keep">Yes, change my sky</button>
                <button class="quiet">Not yet</button>`);
            box.querySelector('.quiet').onclick = () => box.close();
            box.querySelector('.keep').onclick = async () => {
                box.close();
                await done(chosen);
                if (!$('welcome')) write(changed, true);
            };
        }, label);
    };
    $('dots').addEventListener('click', () => {
        const button = [...menu.querySelectorAll('button')].find(b => /^(Change sky|Sky already changed)/.test(b.textContent));
        if (button && read(changed, false)) {
            button.textContent = 'Sky already changed';
            button.disabled = true;
        }
    });

    // ----- preview: just the sky, your decorations, music and settings -----
    const preview = make('button', '', 'Preview');
    preview.onclick = () => {
        const on = document.body.classList.toggle('previewing');
        preview.textContent = on ? 'End preview' : 'Preview';
        menu.hidden = true;
    };

    // ----- decorate with alphabet lanterns and stickers -----
    const key = 'liwanag_deco_' + slug;
    let items = read(key, []), picked = null, part = 'c', tab = 'add';
    const sticker = (name, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${fill || STICKERS[name][0]}" d="${STICKERS[name][1]}"/></svg>`;
    const button = (text, action, cls) => { const b = make('button', cls, text); b.onclick = action; return b; };
    const box = (cls, ...nodes) => { const d = make('div', cls); d.append(...nodes); return d; };

    const layer = make('div');
    layer.id = 'decor';
    const tray = make('div', 'deco-tray');
    tray.hidden = true;
    document.body.append(layer, tray);

    const draw = (node, item) => {
        node.style.left = item.x + '%';
        node.style.top = item.y + '%';
        node.style.scale = item.z || 1;
        if (item.k === 'letter') {
            node.innerHTML = letterLantern(item.v, item.c, item.f);
            if (STICKERS[item.s]) node.insertAdjacentHTML('beforeend', `<span class="badge">${sticker(item.s)}</span>`);
        } else if (STICKERS[item.v]) node.innerHTML = sticker(item.v, item.c);
    };
    function paintDecor() {
        layer.replaceChildren(...items.map((item, i) => {
            const node = make('div', 'deco-item ' + item.k + (i === picked ? ' picked' : ''));
            node.style.animationDelay = -i * .4 + 's';
            draw(node, item);
            node.onpointerdown = event => drag(event, i);
            return node;
        }));
    }
    // redraw just the chosen one, so sliders and color boxes stay under the finger
    const update = () => { draw(layer.children[picked], items[picked]); write(key, items); };

    function drag(event, i) {
        if (!document.body.classList.contains('decorating')) return;
        event.preventDefault();
        picked = i;
        tab = 'edit';
        paintDecor();
        paintTray();
        const node = layer.children[i];
        const move = e => {
            items[i].x = Math.min(96, Math.max(4, e.clientX / innerWidth * 100));
            items[i].y = Math.min(90, Math.max(6, e.clientY / innerHeight * 100));
            node.style.left = items[i].x + '%';
            node.style.top = items[i].y + '%';
        };
        const stop = () => {
            ['pointermove', 'pointerup', 'pointercancel'].forEach((type, n) => removeEventListener(type, n ? stop : move));
            write(key, items);
        };
        addEventListener('pointermove', move);
        addEventListener('pointerup', stop);
        addEventListener('pointercancel', stop);
    }
    const add = list => {
        if (items.length >= 30) return;
        items = items.concat(list).slice(0, 30);
        picked = items.length - 1;
        write(key, items);
        paintDecor();
    };

    const label = text => make('small', 'deco-label', text);
    const stickerRow = (action, chosen, none) => box('deco-row', ...(none ? [button('None', () => action(''), 'deco-pick wide')] : []),
        ...Object.keys(STICKERS).map(name => {
            const b = button('', () => action(name), 'deco-pick');
            b.innerHTML = sticker(name);
            b.setAttribute('aria-label', name);
            b.setAttribute('aria-pressed', chosen === name);
            return b;
        }));

    function addPage() {
        const word = make('input');
        word.maxLength = 12;
        word.placeholder = 'Type a name or word';
        word.setAttribute('aria-label', 'Letters for your lanterns');
        const hang = () => {
            const letters = [...word.value.replace(/\s/g, '').toUpperCase()];
            if (!letters.length) return word.focus();
            const step = Math.min(11, 84 / letters.length);
            add(letters.map((v, i) => ({ k: 'letter', v, c: '#f58a2e', f: '#ffd23f', x: 50 + (i - (letters.length - 1) / 2) * step, y: 36 + (i % 2) * 5 })));
            word.value = '';
        };
        word.onkeydown = e => { if (e.key === 'Enter') hang(); };
        return [box('deco-col', label('Alphabet lanterns'), box('deco-row', word, button('Hang', hang))),
            box('deco-col', label('Stickers'), stickerRow(name => add([{ k: 'sticker', v: name, x: 30 + Math.random() * 40, y: 22 + Math.random() * 28 }]))),
            make('p', 'deco-hint', 'Hanging lanterns are your decorations. Friends see them too. Tap one to edit, drag to move.')];
    }

    function editPage() {
        const item = items[picked];
        if (!item) return [make('p', 'deco-hint', 'Tap a lantern or sticker on your sky first.')];
        const letter = item.k === 'letter';
        const target = () => (letter ? part : 'c');
        const current = () => item[target()] || (target() === 'f' ? '#ffd23f' : STICKERS[item.v]?.[0] || '#f58a2e');

        const size = make('input');
        Object.assign(size, { type: 'range', min: .6, max: 2.4, step: .1, value: item.z || 1 });
        size.setAttribute('aria-label', 'Size');
        size.oninput = () => { item.z = Number(size.value); update(); };
        const top = [label('Size'), size];
        if (letter) {
            const char = make('input', 'deco-char');
            char.maxLength = 2;
            char.value = item.v;
            char.setAttribute('aria-label', 'Letter');
            char.oninput = () => {
                const v = [...char.value.trim().toUpperCase()].pop();
                if (v) { item.v = char.value = v; update(); }
            };
            top.push(label('Letter'), char);
        }

        // color: our own picker with a shade square, hue bar, HEX, RGB and its name
        const pad = make('div', 'deco-pad'), dot = make('i'), hue = make('input', 'deco-hue'), chip = make('span', 'deco-chip');
        pad.append(dot);
        Object.assign(hue, { type: 'range', min: 0, max: 359 });
        hue.setAttribute('aria-label', 'Hue');
        const hex = make('input'), name = make('b', 'deco-name');
        hex.maxLength = 7;
        hex.setAttribute('aria-label', 'HEX code');
        const rgbs = ['R', 'G', 'B'].map(text => {
            const i = make('input');
            Object.assign(i, { type: 'number', min: 0, max: 255 });
            i.setAttribute('aria-label', text);
            return i;
        });
        let h = 0, s = 0, v = 0;
        const read3 = code => {
            const [r, g, b] = rgb(code.slice(1)).map(n => n / 255), max = Math.max(r, g, b), d = max - Math.min(r, g, b);
            h = !d ? h : 60 * (max === r ? ((g - b) / d + 6) % 6 : max === g ? (b - r) / d + 2 : (r - g) / d + 4);
            s = max ? d / max : 0;
            v = max;
        };
        const show = typing => {
            const code = current();
            if (typing !== pad && typing !== hue) read3(code);
            if (typing !== hue) hue.value = h;
            pad.style.background = `linear-gradient(transparent, #000), linear-gradient(90deg, #fff, hsl(${h} 100% 50%))`;
            dot.style.left = s * 100 + '%';
            dot.style.top = (1 - v) * 100 + '%';
            chip.style.background = code;
            if (typing !== hex) hex.value = code.toUpperCase();
            if (!rgbs.includes(typing)) rgb(code.slice(1)).forEach((n, i) => rgbs[i].value = n);
            name.textContent = colorName(code).replace(/ \(.*/, '');
        };
        const set = (code, typing) => { item[target()] = code.toLowerCase(); update(); show(typing); };
        const touch = e => {
            const r = pad.getBoundingClientRect(), clamp = n => Math.min(1, Math.max(0, n));
            s = clamp((e.clientX - r.left) / r.width);
            v = 1 - clamp((e.clientY - r.top) / r.height);
            set(toHex(h, s, v), pad);
        };
        pad.onpointerdown = e => { pad.setPointerCapture(e.pointerId); touch(e); };
        pad.onpointermove = e => { if (pad.hasPointerCapture(e.pointerId)) touch(e); };
        hue.oninput = () => { h = Number(hue.value); set(toHex(h, s, v), hue); };
        hex.oninput = () => {
            const code = '#' + hex.value.replace('#', '');
            if (/^#[0-9a-f]{6}$/i.test(code)) set(code, hex);
        };
        rgbs.forEach(input => input.oninput = () => set('#' + rgbs.map(i => Math.min(255, Math.max(0, i.value | 0)).toString(16).padStart(2, '0')).join(''), input));
        const field = (text, input) => { const f = make('label', 'deco-field'); f.append(input, make('small', '', text)); return f; };
        const swatches = ['#f58a2e', '#e8607f', '#d9362b', '#8b6ad6', '#3f86d9', '#2fa58c', '#d9a21f', '#fff1c1'].map(c => {
            const b = button('', () => set(c), 'deco-color');
            b.style.background = c;
            b.setAttribute('aria-label', colorName(c));
            return b;
        });
        show();

        const switcher = box('deco-seg', ...[['c', 'Lantern color'], ['f', 'Candle color']].map(([id, text]) => {
            const b = button(text, () => { part = id; paintTray(); });
            b.setAttribute('aria-pressed', part === id);
            return b;
        }));
        const remove = button('Delete this', () => {
            items.splice(picked, 1);
            picked = null;
            tab = 'add';
            write(key, items);
            paintDecor();
            paintTray();
        }, 'quiet');
        return [box('deco-col', ...top, remove),
            box('deco-col', letter ? switcher : label('Color'), pad, box('deco-row', chip, hue)),
            box('deco-col', box('deco-row deco-codes', field('HEX', hex), ...rgbs.map((input, i) => field('RGB'[i], input))), name,
                box('deco-row wrap', ...swatches),
                ...(letter ? [label('Sticker on this lantern'), stickerRow(s => { item.s = s; update(); paintTray(); }, item.s, true)] : []))];
    }

    function paintTray() {
        const tabs = box('deco-seg', ...[['add', 'Add'], ['edit', 'Edit']].map(([id, text]) => {
            const b = button(text, () => { tab = id; paintTray(); });
            b.setAttribute('aria-pressed', tab === id);
            return b;
        }));
        const hide = button(tray.classList.contains('small') ? 'Show' : 'Hide', () => { tray.classList.toggle('small'); paintTray(); }, 'quiet');
        tray.dataset.tab = tab;
        tray.replaceChildren(box('deco-head', tabs, box('deco-actions', hide, button('Done', () => decorate(false)))),
            box('deco-body', ...(tab === 'add' ? addPage() : editPage())));
    }
    function decorate(on) {
        document.body.classList.toggle('decorating', on);
        tray.hidden = !on;
        picked = null;
        tab = 'add';
        tray.classList.remove('small');
        paintDecor();
        if (on) paintTray();
        menu.hidden = true;
        if (!on) publish();
    }
    async function publish() {
        const { data, error } = await db.rpc('set_decor', { p_slug: slug, p_key: pass, p_decor: items });
        if (error || !data) {
            console.error(error);
            $('note').textContent = 'Decorations are saved here, but friends can’t see them yet.';
        }
    }
    // share what is already hanging, or bring it over to a new device
    if (items.length) publish();
    else db.rpc('get_decor', { p_slug: slug }).then(({ data }) => {
        if (Array.isArray(data) && data.length && !items.length) {
            items = data;
            write(key, items);
            paintDecor();
        }
    });

    menu.append(button('Decorate my sky', () => {
        if (document.body.classList.contains('previewing')) preview.onclick();
        decorate(true);
    }), preview);
    // picture and short line for each menu choice (drawn by the stylesheet)
    $('dots').addEventListener('click', () => menu.querySelectorAll('button').forEach(b => {
        const kind = [['sky', /sky (already|changed)|^(Change sky|Sky already)/i], ['key', /backup/i], ['deco', /^Decorate/], ['eye', /preview/i]]
            .find(([, test]) => test.test(b.textContent));
        if (kind) b.dataset.i = kind[0];
    }));
    paintDecor();
}

// ===== Friend page: see the owner's decorations, clearly labelled =====
if (friendSlug) (async () => {
    const { data } = await db.rpc('get_decor', { p_slug: friendSlug });
    if (!Array.isArray(data) || !data.length) return;
    // this comes from the server, so only known shapes, colors and single letters are drawn
    const hex = (v, other) => /^#[0-9a-f]{6}$/i.test(v) ? v : other;
    const within = (v, low, high) => Math.min(high, Math.max(low, Number(v) || low));
    const shape = (name, fill) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="${hex(fill, STICKERS[name][0])}" d="${STICKERS[name][1]}"/></svg>`;
    const known = name => Object.prototype.hasOwnProperty.call(STICKERS, name);

    const layer = document.createElement('div');
    layer.id = 'decor';
    layer.className = 'visiting';
    data.slice(0, 30).forEach(item => {
        const letter = item?.k === 'letter';
        if (!letter && !(item?.k === 'sticker' && known(item.v))) return;
        const node = document.createElement('div');
        node.className = 'deco-item ' + item.k;
        node.style.left = within(item.x, 4, 96) + '%';
        node.style.top = within(item.y, 6, 90) + '%';
        node.style.scale = within(item.z || 1, .6, 2.4) * .8;
        if (letter) {
            const c = hex(item.c, '#f58a2e');
            node.innerHTML = letterLantern(item.v, c, item.f);
            if (known(item.s)) node.insertAdjacentHTML('beforeend', `<span class="badge">${shape(item.s)}</span>`);
        } else node.innerHTML = shape(item.v, item.c);
        layer.append(node);
    });
    const caption = document.createElement('p');
    caption.className = 'deco-caption';
    const sky = await db.rpc('sky_info', { p_slug: friendSlug });
    caption.textContent = 'The hanging ones are ' + (sky.data?.[0]?.owner_name || 'the owner') + '’s decorations';
    document.body.append(layer);
    document.querySelector('main').append(caption);
})();

// ===== Opening a letter: lantern rises, song plays once, then the next one unlocks =====
(() => {
    if (friendSlug) return;
    const read = $('read'), letter = $('letter'), more = $('more'), shut = $('shut');
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const PRACTICE = /^A (practice|sample) memory/i; // made-up letters only, never a friend's
    let title = null, now = null, unlocked = false, passing = false;

    // phones only allow sound after a tap, so the first tap wakes the player up
    const SILENCE = 'data:audio/wav;base64,UklGRiYAAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQIAAACAgA==';
    document.addEventListener('click', () => {
        if (unlocked || playing) return;
        player.src = SILENCE;
        player.play().then(() => unlocked = true).catch(() => {});
    }, true);

    // real songs for practice letters, fetched early so they're ready
    let samples;
    const sampleSong = () => samples || (samples = (async () => {
        for (const [name, artist] of SONGS.slice().sort(() => Math.random() - .5).slice(0, 4)) {
            const found = await askApple(name + ' ' + artist, 'PH');
            const r = found?.find(x => x.previewUrl);
            if (r) return [r.trackName, r.artistName, {
                img: String(r.artworkUrl100 || '').replace('100x100', '600x600'),
                album: r.collectionName, preview: r.previewUrl, start: 0, len: 15
            }];
        }
        samples = null; // try again next time
        return null;
    })());
    setTimeout(sampleSong, 2500);

    const say = text => { if (now?.status) now.status.textContent = text; };

    function lock(waiting) {
        more.disabled = waiting;
        more.textContent = waiting ? 'Next lantern after the song' : 'Next lantern';
        more.classList.toggle('lg-wait', waiting);
        more.style.setProperty('--p', '0%');
    }

    function finish(text) {
        if (!now || now.done) return;
        now.done = true;
        clearTimeout(now.watch);
        lock(false);
        more.classList.add('lg-ready');
        say(text || 'The song is done. Your next lantern is ready.');
    }

    // if the song is stuck loading, nobody should be stuck with it
    function watch() {
        const mine = now;
        if (!mine || !playing?.box.closest('#letter')) return;
        mine.src = new URL(playing.info.preview, location.href).href;
        mine.moved = false;
        say('');
        clearTimeout(mine.watch);
        mine.watch = setTimeout(() => {
            if (mine === now && playing && !mine.moved) finish('The song is taking too long, so you can go on.');
        }, 12000);
    }

    const inLetter = () => playing?.box.closest('#letter');
    const loop = player.ontimeupdate, again = player.onended;
    player.ontimeupdate = event => {
        if (!inLetter()) return loop(event);
        const { start = 0, len = 30 } = playing.info;
        const end = Math.min(start + len, player.duration || start + len);
        const at = player.currentTime;
        if (now && at > start) now.moved = true;
        if (at >= end - .3 && now?.moved) { stopSong(); return finish(); }
        if (now && !now.done) more.style.setProperty('--p', Math.max(0, Math.min(100, (at - start) / (end - start) * 100)) + '%');
        loop(event);
    };
    player.onended = event => {
        if (!inLetter()) return again(event);
        stopSong();
        finish();
    };
    player.addEventListener('error', () => {
        if (now && player.src === now.src) finish('This song can’t play right now, so you can go on.');
    });

    // tapping the record starts or replays the song
    letter.addEventListener('click', event => { if (event.target.closest('.st-ondisc')) watch(); });

    // once the words are showing, start the song
    function autoplay(mine) {
        if (mine !== now || !read.open) return;
        if (letter.hidden) return setTimeout(autoplay, 200, mine);
        const button = letter.querySelector('.st-card .st-ondisc');
        if (!button || playing?.box.closest('#letter')) return;
        button.click(); // watch() runs through the click listener above
        shut.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'nearest' });
        setTimeout(() => {
            if (mine === now && !mine.done && !playing) say('Tap the record to play your song.');
        }, 700);
    }

    async function arrive() {
        const heading = letter.querySelector('h2');
        if (!heading || heading === title) return;
        title = heading;
        clearTimeout(now?.watch);
        stopSong();
        const mine = now = { done: false };

        read.removeAttribute('data-lg');
        void read.offsetWidth; // start the animation again
        read.setAttribute('data-lg', 'in');
        more.classList.remove('lg-ready');
        lock(false);

        const practice = PRACTICE.test(letter.querySelector('.txt')?.textContent || '');
        if (practice) {
            lock(true);
            const song = await sampleSong();
            if (mine !== now) return;
            letter.querySelectorAll('.st-card, :scope > div[style]').forEach(n => n.remove());
            if (song) {
                const box = card(song);
                box.append(el('small', 'lg-practice', 'Practice song. Real lanterns play your friend’s choice.'));
                letter.append(box);
            }
        }
        // letters without a playable preview never lock the button
        if (!letter.querySelector('.st-card .st-ondisc')) return lock(false);
        lock(true);
        mine.status = el('p', 'lg-status');
        mine.status.setAttribute('aria-live', 'polite');
        letter.append(mine.status);
        setTimeout(autoplay, 500, mine);
    }
    new MutationObserver(arrive).observe(letter, { childList: true });

    // play the leaving animation first, then let the button do its usual job
    read.addEventListener('click', event => {
        const button = event.target.closest('#more, #shut');
        if (!button || passing || calm || button.disabled) return;
        event.stopPropagation();
        if (read.dataset.lg === 'next' || read.dataset.lg === 'out') return;
        stopSong();
        read.setAttribute('data-lg', button === more ? 'next' : 'out');
        setTimeout(() => {
            passing = true;
            button.click();
            passing = false;
        }, 600);
    }, true);
    read.addEventListener('cancel', event => { event.preventDefault(); shut.click(); });
    read.addEventListener('close', () => {
        clearTimeout(now?.watch);
        title = now = null;
        read.removeAttribute('data-lg');
        lock(false);
    });
})();
