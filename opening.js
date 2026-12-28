// ===== New Year opening (owner page only) =====
(() => {
    if (friendSlug) return;

    // practice mode: add ?rehearse to your sky's address. It uses made-up letters only.
    const rehearsing = new URLSearchParams(location.search).has('rehearse');
    const store = 'liwanag_opened_' + slug;
    let opened = new Set();
    try { opened = new Set(JSON.parse(localStorage.getItem(store)) || []); } catch (e) {}

    const make = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        return node;
    };

    const samples = [['Ana', 'paper', 'red', 'flowers', 'both'], ['Jay', 'sky', 'orange', 'stars', 'fringe'], ['Anonymous', 'garlic', 'violet', 'hearts', 'long']]
        .map(([n, shape, color, pattern, tassel], id) => ({
            id, n, d: { shape, color, pattern, tassel, candle: 'orange' },
            a: 'A practice memory from 2026.', b: 'A practice message. Happy New Year!', c: 'A practice resolution.'
        }));

    const sky = $('sky');
    sky.classList.add('look-only');
    const toast = make('div', 'op-toast');
    toast.setAttribute('role', 'status');
    document.body.append(toast);
    let hideToast;
    // before midnight a tap shows a reminder; after midnight it opens that lantern
    sky.addEventListener('click', e => {
        e.stopPropagation();
        const lantern = e.target.closest('.l');
        if (!lantern) return;
        if (open) return openLetter(lantern.letter);
        toast.textContent = 'This lantern can be opened on January 1 at midnight.';
        toast.classList.add('show');
        clearTimeout(hideToast);
        hideToast = setTimeout(() => toast.classList.remove('show'), 3000);
    }, true);

    let fetched = false;
    // memory photos, by lantern; the server only hands them out after midnight
    const photos = new Map();
    let askedPhotos = false;
    const baseDraw = draw;
    draw = () => {
        if (rehearsing) list = samples;
        else list.forEach(m => { if (opened.has(m.id)) m.seen = true; });
        baseDraw();
        sky.querySelectorAll(':scope > button.l').forEach((b, i) => {
            b.letter = list[i];
            b.tabIndex = open ? 0 : -1;
            const color = list[i]?.d?.color; // the name takes its lantern's color
            b.style.setProperty('--tag', C[color] || (/^#[0-9a-f]{6}$/i.test(color) ? color : C.orange));
        });
        if (open) $('next').textContent = !list.some(m => m.seen) ? 'Open your first lantern'
            : list.some(m => !m.seen) ? 'Open the next lantern' : 'Revisit a lantern';
        if (!open) return;
        if (!askedPhotos && !rehearsing) {
            askedPhotos = true;
            db.rpc('get_photos', { p_slug: slug, p_key: pass }).then(({ data }) =>
                (data || []).forEach(row => photos.set(String(row.lantern), row.photos)));
        }
        $('note').textContent = rehearsing ? 'Practice mode. These are sample letters.'
            : list.length && list.every(m => m.seen) ? 'Tap any lantern to read it again.' : 'Press the button to open a lantern.';
        if (!fetched && !rehearsing) {
            fetched = true;
            loadSky();
        }
    };

    const stage = make('dialog');
    stage.id = 'opening';
    stage.setAttribute('aria-label', 'Lantern letter');
    document.body.append(stage);

    // ----- song: plays once, then the next lantern unlocks -----
    const sound = new Audio();
    let clip = null, fade, stuck, playButton, nextButton, waiting = null, current;
    const hush = () => { clearInterval(fade); clearTimeout(stuck); sound.pause(); };
    const label = () => {
        if (!playButton) return;
        playButton.classList.toggle('playing', !sound.paused);
        playButton.setAttribute('aria-label', sound.paused ? 'Play song' : 'Pause song');
    };
    const nextText = () => list.some(x => !x.seen) ? 'Next lantern' : 'Finish';

    function unlock() {
        clearTimeout(stuck);
        if (waiting && waiting.id === current?.id) waiting = null;
        if (!nextButton) return;
        nextButton.disabled = false;
        nextButton.textContent = nextText();
        nextButton.classList.remove('op-wait');
        nextButton.classList.add('op-ready');
    }

    sound.onplay = sound.onpause = label;
    sound.ontimeupdate = () => {
        if (!clip) return;
        const done = (sound.currentTime - clip.start) / clip.len;
        if (done > 0) clearTimeout(stuck);
        if (done >= .98) { sound.pause(); unlock(); }
    };
    // soften the last three seconds of the song
    let fading = false;
    function fadeOut() {
        if (!clip || sound.paused) return;
        const end = Math.min(clip.start + clip.len, sound.duration || Infinity);
        const left = end - sound.currentTime;
        if (left < 3) {
            clearInterval(fade); // stop the fade-in if it is still running
            fading = true;
            sound.volume = Math.max(0, Math.min(1, left / 3));
        } else if (fading) { // replayed: full volume again
            fading = false;
            sound.volume = 1;
        }
    }
    // fill the button on every frame, so it glides instead of jumping
    function fill() {
        requestAnimationFrame(fill);
        fadeOut();
        if (!clip || !waiting || !nextButton) return;
        const done = Math.min(1, Math.max(0, (sound.currentTime - clip.start) / clip.len));
        nextButton.style.setProperty('--p', (done * 100).toFixed(2) + '%');
    }
    fill();
    sound.onended = unlock;
    sound.onerror = unlock; // a broken song never traps anyone

    // must run straight from the tap, or phones block the sound
    function startSong(m) {
        hush();
        stopSong();
        const info = m.song?.[2], url = info && fromHost(info.preview, 'apple.com');
        clip = url ? { start: Number(info.start) || 0, len: Number(info.len) || 30 } : null;
        if (!url) return;
        sound.src = url;
        sound.currentTime = clip.start;
        sound.volume = 0;
        fading = false;
        sound.play().catch(label);
        stuck = setTimeout(unlock, 15000);
        fade = setInterval(() => {
            sound.volume = Math.min(1, sound.volume + .05);
            if (sound.volume === 1) clearInterval(fade);
        }, 100);
    }

    function songRow(m) {
        if (!clip) return m.song ? card(m.song) : null;
        const row = make('div', 'op-song'), disc = make('span', 'op-disc'), words = make('span', 'op-words');
        const img = fromHost(m.song[2].img, 'mzstatic.com');
        if (img) disc.style.backgroundImage = `url("${img}")`;
        words.append(make('b', '', m.song[0]), make('small', '', m.song[1]));
        playButton = make('button', 'op-play');
        playButton.onclick = () => {
            if (!sound.paused) return sound.pause();
            if ((sound.currentTime - clip.start) / clip.len >= .98) sound.currentTime = clip.start;
            sound.play().catch(label);
        };
        label();
        row.append(disc, words, playButton);
        const spin = () => {
            if (!row.isConnected) return;
            row.classList.toggle('paused', sound.paused);
            requestAnimationFrame(spin);
        };
        requestAnimationFrame(spin);
        return row;
    }

    function render(m, mustListen) {
        const lantern = make('div', 'op-lantern');
        lantern.innerHTML = art(m.d);
        polishCaps(lantern.firstElementChild);
        const letter = make('div', 'op-letter');
        const head = make('h2', 'op-part');
        head.append(make('small', '', 'From'), ' ', make('span', '', m.n));
        const parts = [head, ...[['A 2026 moment I’ll always keep', m.a], ['Message', m.b], ['New Year resolution', m.c]]
            .map(([title, text]) => {
                const part = make('section', 'op-part');
                part.append(make('h3', '', title), make('p', '', text));
                return part;
            })];
        playButton = null;
        const music = songRow(m);
        if (music) {
            const part = make('div', 'op-part');
            part.append(make('h3', 'op-label', 'A song that reminds me of you'), music);
            parts.push(part);
        }
        parts.forEach((part, i) => part.style.animationDelay = .5 + i * .55 + 's');
        letter.append(...parts);
        letter.onclick = () => letter.classList.add('all');

        const actions = make('div', 'op-actions');
        nextButton = make('button', 'op-next', nextText());
        const shut = make('button', 'op-quiet', 'Close letter');
        nextButton.onclick = () => list.some(x => !x.seen) ? openRandom() : leave(true);
        shut.onclick = () => leave(false);
        actions.append(nextButton);
        if (list.every(x => x.seen)) actions.prepend(shut); // only once all are opened
        if (mustListen && clip && !sound.ended && (sound.currentTime - clip.start) / clip.len < .98) {
            waiting = m;
            nextButton.disabled = true;
            nextButton.classList.add('op-wait');
            nextButton.textContent = 'Listen to unlock';
        }

        const body = make('div', 'op-body');
        body.append(letter, actions);
        stage.className = '';
        stage.replaceChildren(lantern, body);
        letter.scrollTop = 0;
    }

    // ----- memories first: polaroids drop in one by one while the song plays -----
    function present(m, mustListen) {
        const pics = (photos.get(String(m.id)) || []).filter(p => /^data:image\/(jpeg|png);base64,/.test(p?.src)).slice(0, 10);
        if (!pics.length) return render(m, mustListen);
        const n = pics.length, wall = make('div', 'mem-wall');
        // columns, narrow-screen columns and largest photo width for each count
        wall.style.setProperty('--cols', [1, 2, 3, 2, 3, 3, 4, 4, 5, 5][n - 1]);
        wall.style.setProperty('--mcols', n === 1 ? 1 : n < 7 ? 2 : 3);
        wall.style.setProperty('--size', (n === 1 ? 290 : n === 2 ? 250 : n < 5 ? 200 : n < 7 ? 170 : 190) + 'px');
        const gap = Math.min(.5, 2.4 / n); // ten photos shouldn't take forever
        pics.forEach((p, i) => {
            const frame = make('figure', 'mem-shot'), img = make('img');
            img.src = p.src;
            img.alt = p.note || 'A memory from 2026';
            frame.style.animationDelay = .4 + i * gap + 's';
            frame.style.setProperty('--tilt', [-4, 3, -2, 2, -3][i % 5] + 'deg');
            frame.append(img);
            // the frame follows the photo's own shape (only extreme panoramas get trimmed)
            img.onload = () => frame.style.setProperty('--r', Math.min(1.9, Math.max(.6, img.naturalWidth / img.naturalHeight)));
            wall.append(frame);
        });
        const go = make('button', 'op-next', 'Read the letter');
        go.style.animationDelay = 1.6 + n * gap + 's';
        // one message under all the photos (older letters had one per photo)
        const message = make('p', 'mem-message', pics.map(p => p.note?.trim()).filter(Boolean).join('\n'));
        message.style.animationDelay = .9 + n * gap + 's';
        go.onclick = () => {
            stage.classList.add('leaving');
            swap = setTimeout(render, 500, m, mustListen);
        };
        const title = make('h2', 'mem-title');
        title.append(make('small', '', 'Memories of 2026'), ' ', make('span', '', 'From ' + m.n));
        stage.className = 'album';
        stage.replaceChildren(title, wall, ...(message.textContent ? [message] : []), go);
        stage.scrollTop = 0;
    }

    // rounded, shaded gold caps in place of the flat yellow bars
    function polishCaps(svg) {
        svg.insertAdjacentHTML('afterbegin', `<linearGradient id="op-gold" x1="0" x2="1">
            <stop offset="0" stop-color="#8a5a14"/><stop offset=".45" stop-color="#ffe7a8"/><stop offset="1" stop-color="#a8701d"/></linearGradient>`);
        svg.querySelectorAll('rect[fill="#c8922f"]:not(.tas rect)').forEach(cap => {
            cap.setAttribute('fill', 'url(#op-gold)');
            cap.setAttribute('height', 8);
            cap.setAttribute('y', cap.getAttribute('y') - 1);
            cap.setAttribute('rx', 4);
            cap.setAttribute('stroke-width', .4);
        });
    }

    let swap;
    function openLetter(m) {
        if (!m) return;
        if (!open) {
            $('note').textContent = 'This one is a surprise. It opens at midnight.';
            return;
        }
        if (!m.n) {
            $('note').textContent = 'The letters are still arriving. Try again in a moment.';
            loadSky();
            return;
        }
        clearTimeout(swap);
        const firstTime = !m.seen || waiting?.id === m.id;
        current = m;
        m.seen = true;
        if (!rehearsing) {
            opened.add(m.id);
            try { localStorage.setItem(store, JSON.stringify([...opened])); } catch (e) {}
        }
        nextButton = null;
        startSong(m);
        draw();
        if (!stage.open) {
            stage.showModal();
            present(m, firstTime);
        } else {
            stage.className = 'leaving';
            swap = setTimeout(present, 500, m, firstTime);
        }
    }

    // an unfinished song comes back first
    function openRandom() {
        if (!list.length) {
            $('note').textContent = 'No lanterns yet.';
            return;
        }
        const unread = list.filter(m => !m.seen);
        const back = waiting && list.find(m => m.id === waiting.id);
        openLetter(back || rnd(unread.length ? unread : list.filter(m => m !== current || list.length === 1)));
    }

    function leave(finished) {
        clearTimeout(swap);
        hush();
        stage.className = 'closing';
        swap = setTimeout(() => {
            stage.close();
            if (finished) {
                $('note').textContent = 'You’ve read them all. Tap any lantern to read it again.';
                fireworks();
            }
        }, 450);
    }
    stage.addEventListener('cancel', e => { e.preventDefault(); if (list.every(x => x.seen)) leave(false); });
    stage.addEventListener('close', () => { hush(); clearTimeout(swap); stage.replaceChildren(); });

    show = openLetter;

    // ----- opened letters: each one listed with its own lantern -----
    $('see').onclick = () => {
        const read = list.filter(m => m.seen);
        $('names').replaceChildren(...(read.length ? read.map((m, i) => {
            const row = make('button', 'op-row'), pic = make('span', 'op-mini'), words = make('span');
            pic.innerHTML = art(m.d);
            words.append(make('b', '', m.n), make('small', '', m.song ? '♫ ' + m.song[0] : 'Read again'));
            row.style.animationDelay = i * .08 + 's';
            row.append(pic, words);
            row.onclick = () => { $('all').close(); openLetter(m); };
            return row;
        }) : [make('p', '', 'No letters yet. Your opened lanterns will gather here.')]));
        $('all').showModal();
    };
    $('next').onclick = openRandom;

    if (rehearsing) {
        const scene = (top, low, sun) => {
            const c = document.createElement('canvas'), g = c.getContext('2d');
            c.width = 480;
            c.height = 400;
            const fill = g.createLinearGradient(0, 0, 0, 400);
            fill.addColorStop(0, top);
            fill.addColorStop(1, low);
            g.fillStyle = fill;
            g.fillRect(0, 0, 480, 400);
            g.fillStyle = sun;
            g.beginPath();
            g.arc(330, 170, 55, 0, 7);
            g.fill();
            g.fillStyle = '#17112f';
            g.beginPath();
            g.moveTo(0, 400);
            g.quadraticCurveTo(160, 220, 320, 320);
            g.quadraticCurveTo(410, 370, 480, 290);
            g.lineTo(480, 400);
            g.fill();
            return c.toDataURL('image/jpeg', .8);
        };
        const skies = [['#2b2a6b', '#f59a7a', '#ffe29a'], ['#0b1030', '#3f86d9', '#f4eacb'], ['#5a3a86', '#ffb45a', '#fff1c1'],
            ['#06302c', '#4fc3a1', '#eafff4'], ['#4a1230', '#ff7a8a', '#ffe0c2'], ['#10243f', '#8fd0ff', '#ffffff'],
            ['#3b2208', '#e8a13a', '#fff3b0'], ['#1b1035', '#a06be0', '#f6dcff'], ['#0d2a12', '#9acb5a', '#fbffd0'], ['#2a0f0f', '#e25b3c', '#ffd9a0']];
        const views = skies.map(colors => scene(...colors));
        const messages = ['That sunset walk, our late night talk. Until next year!', 'Ten little moments I never want to forget. Thank you for staying through every one of them, the loud days and the quiet ones. See you in 2027, always!', 'Just this one.'];
        // 3, 10 and 1 different photos, with short and long messages
        [3, 10, 1].forEach((count, id) => photos.set(String(id), views.slice(0, count)
            .map((src, i) => ({ src, note: i ? '' : messages[id].slice(0, 150) }))));
        // runs the real countdown: ?rehearse gives 10 seconds, ?rehearse=60 gives a minute
        const seconds = Number(new URLSearchParams(location.search).get('rehearse')) || 10;
        pass = ''; // real letters are never loaded or changed
        open = false;
        target = Date.now() + seconds * 1000;
        $('note').textContent = 'Practice countdown started.';
        draw();
        tick();
        // a different song for each sample
        ['Perfect Ed Sheeran', 'A Thousand Years Christina Perri', 'Count on Me Bruno Mars'].forEach((term, i) =>
            askApple(term, 'PH').then(found => {
                const r = found?.find(x => x.previewUrl);
                if (r) samples[i].song = [r.trackName, r.artistName,
                    { preview: r.previewUrl, img: r.artworkUrl100, start: 0, len: [15, 25, 30][i] }];
            }).catch(console.error));
    } else draw();
})();

// ===== Friend page: add up to ten memory photos (optional) =====
(() => {
    if (!friendSlug) return;
    const make = (tag, cls, text) => {
        const node = document.createElement(tag);
        if (cls) node.className = cls;
        if (text) node.textContent = text;
        if (tag === 'button') node.type = 'button';
        return node;
    };
    let shots = [], words = '';
    const section = make('div', 'mem-add'), row = make('div', 'mem-row'), picker = make('input');
    Object.assign(picker, { type: 'file', accept: 'image/*', multiple: true, hidden: true });
    const message = make('textarea', 'mem-words');
    Object.assign(message, { rows: 3, maxLength: 150, placeholder: 'Write something about these memories…' });
    message.setAttribute('aria-label', 'Message under your photos');
    message.oninput = () => words = message.value;
    const tally = make('span', 'mem-count'), heading = make('div', 'mem-head');
    heading.append(make('b', '', 'Memories of 2026'), tally);
    section.append(heading, make('small', '', 'Optional. Up to 10 photos, opened at midnight.'), row, message, picker);
    $('count').before(section);

    function paint() {
        message.hidden = !shots.length;
        tally.textContent = shots.length + ' / 10';
        row.replaceChildren(...shots.map((shot, i) => {
            const frame = make('div', 'mem-thumb'), img = make('img'), remove = make('button', '', '×');
            img.src = shot.src;
            img.alt = 'Photo ' + (i + 1);
            remove.setAttribute('aria-label', 'Remove photo ' + (i + 1));
            remove.onclick = () => { shots.splice(i, 1); paint(); };
            frame.append(img, remove);
            return frame;
        }));
        if (shots.length < 10) {
            const add = make('button', 'mem-plus', '+');
            add.setAttribute('aria-label', 'Add a photo');
            add.onclick = () => picker.click();
            row.append(add);
        }
    }
    // shrink each photo before it is saved
    picker.onchange = async () => {
        for (const file of [...picker.files].slice(0, 10 - shots.length)) {
            try {
                const image = await createImageBitmap(file), scale = Math.min(1, 640 / Math.max(image.width, image.height));
                const c = document.createElement('canvas');
                c.width = image.width * scale;
                c.height = image.height * scale;
                c.getContext('2d').drawImage(image, 0, 0, c.width, c.height);
                shots.push({ src: c.toDataURL('image/jpeg', .65) });
            } catch (e) {
                $('count').textContent = 'That photo couldn’t be read. Try a JPG or PNG.';
            }
        }
        picker.value = '';
        paint();
    };
    // once the lantern is sent, attach the photos to it
    const send = db.rpc;
    db.rpc = async (name, args) => {
        const result = await send(name, args);
        if (name === 'send_lantern' && !result.error && shots.length && result.data) {
            const saved = await db.rpc('set_photos', { p_slug: args.p_slug, p_lantern: String(result.data), p_photos: shots.map((shot, i) => ({ src: shot.src, note: i ? '' : words.trim() })) });
            if (saved.error || !saved.data) $('note').textContent = 'Your letter was sent, but the photos weren’t saved.';
            shots = [];
            words = message.value = '';
            paint();
        }
        return result;
    };
    paint();
})();
