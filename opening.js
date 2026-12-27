// ===== New Year opening (owner page only) =====
(() => {
    if (friendSlug) return;

    // only on your own computer: visitors of the live site can't start a rehearsal
    const rehearsing = /^(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)$/.test(location.hostname)
        && new URLSearchParams(location.search).has('rehearse');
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
    // fill the button on every frame, so it glides instead of jumping
    function fill() {
        requestAnimationFrame(fill);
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
        actions.append(shut, nextButton);
        if (mustListen && clip) {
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
            render(m, firstTime);
        } else {
            stage.className = 'leaving';
            swap = setTimeout(render, 500, m, firstTime);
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
    stage.addEventListener('cancel', e => { e.preventDefault(); leave(false); });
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