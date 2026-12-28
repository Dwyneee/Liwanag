// ===== Background music: a soft instrumental "Auld Lang Syne" (traditional tune) =====
(() => {
    // Traditional tunes. Each: [note:beats] melody, one chord per bar, pace, pickup, beats per bar, instrument
    const song = (notes, chords, beat, pickup, bar, wave) => ({
        tune: notes.split(' ').map(x => x.split(':').map(Number)), chords: chords.split(' '), beat, pickup, bar, wave
    });
    const deck = '79:1.5 77:.5 76:1 74:1 72:1 74:1 76:1 72:1 74:.5 76:.5 77:.5 74:.5 76:1.5 74:.5 72:1 71:1 72:2';
    const merry = '72:1 72:.5 74:.5 72:.5 71:.5 69:1 69:1 69:1 74:1 74:.5 76:.5 74:.5 72:.5 71:1 67:1 67:1 76:1 76:.5 77:.5 76:.5 74:.5 72:1 69:1 67:.5 67:.5 69:1 74:1 71:1 72:2';
    const joy = '76:1 76:1 77:1 79:1 79:1 77:1 76:1 74:1 72:1 72:1 74:1 76:1';
    const jingle = '76:1 76:1 76:2 76:1 76:1 76:2 76:1 79:1 72:1.5 74:.5 76:4 77:1 77:1 77:1.5 77:.5 77:1 76:1 76:1 76:.5 76:.5';
    const named = (name, piece) => ({ ...piece, name });
    const SONGS_LIST = [
        // Auld Lang Syne
        named('Auld Lang Syne', song('67:1 72:1.5 72:.5 72:1 76:1 74:1.5 72:.5 74:1 76:1 72:1.5 72:.5 76:1 79:1 81:3 81:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 76:1 72:1.5 69:.5 69:1 67:1 72:3 81:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 81:1 79:1.5 76:.5 76:1 79:1 81:3 84:1 79:1.5 76:.5 76:1 72:1 74:1.5 72:.5 74:1 76:1 72:1.5 69:.5 69:1 67:1 72:4',
            'C G C F C G F C C G C F C G F C', .78, 1, 4, 'sine')),
        // We Wish You a Merry Christmas (and a happy New Year)
        named('We Wish You a Merry Christmas', song(`67:1 ${merry} 67:1 ${merry}`, 'C F D G Am F G C C F D G Am F G C', .66, 1, 3, 'triangle')),
        // Ode to Joy
        named('Ode to Joy', song(`${joy} 76:1.5 74:.5 74:2 ${joy} 74:1.5 72:.5 72:2`, 'C G C G C G C C', .72, 0, 4, 'triangle'))
    ];
    const shapes = { C: [48, 55, 64], F: [53, 57, 60], G: [55, 59, 62], Am: [57, 60, 64], D: [50, 54, 57],
        Cmaj7: [48, 55, 59, 64], Am7: [45, 55, 60, 64], Fmaj7: [41, 52, 57, 60], G6: [43, 50, 59, 64], Dm7: [50, 53, 57, 60], Em7: [52, 55, 59, 62] };
    const VOLUME = .6;
    // the random pieces use a saved seed, so they sound the same when resumed
    let seed = 1;
    const chance = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const pickOne = list => list[Math.floor(chance() * list.length)];

    // an original chill piece, different every time: soft chords and a wandering melody
    function chill() {
        const paths = ['Cmaj7 Am7 Fmaj7 G6', 'Fmaj7 Em7 Dm7 Cmaj7', 'Am7 Fmaj7 Cmaj7 G6'];
        const chords = `${pickOne(paths)} ${pickOne(paths)}`.split(' ');
        const scale = [67, 69, 72, 74, 76, 79, 81]; // notes that always sound good together
        const tune = [];
        let at = 3;
        for (let left = 32; left > 0;) {
            const beats = Math.min(left, pickOne([1, 1, 1.5, 2, 3]));
            at = Math.max(0, Math.min(scale.length - 1, at + pickOne([-2, -1, -1, 1, 1, 2])));
            tune.push([chance() < .25 ? 0 : scale[at], beats]); // 0 is a rest
            left -= beats;
        }
        return { name: 'Lantern Drift', tune, chords, beat: .8, pickup: 0, bar: 4, wave: 'sine' };
    }

    // another original: slow, sparse piano-like notes with room to breathe
    function quietStars() {
        const chords = 'Fmaj7 Cmaj7 Dm7 Am7 Fmaj7 Cmaj7 G6 Cmaj7'.split(' ');
        const tune = [];
        chords.forEach(() => tune.push([pickOne([76, 79, 81]), 1.5], [pickOne([72, 74, 76]), .5], [pickOne([67, 69, 72]), 2], [0, pickOne([0, 0, 1])]));
        return { name: 'Quiet Stars', tune: tune.filter(n => n[1]), chords, beat: .95, pickup: 0, bar: 4, wave: 'triangle' };
    }
    // original piece for this site: slow, spacious piano over a gentle broken chord
    function lanternTide() {
        const bars = [[50, 57, 61, 66], [47, 54, 57, 62], [43, 50, 54, 59], [45, 52, 57, 61]];
        const phrases = [[[1, 78]], [[.5, 74], [2.5, 73]], [[1.5, 71], [3, 74]], [[2, 76]],
            [[.5, 81], [2, 78]], [[1.5, 74]], [[.5, 79], [1.5, 78], [3, 74]], [[1, 73]]];
        const extra = [];
        for (let i = 0; i < 16; i++) {
            const [low, mid, high, top] = bars[i % 4], at = i * 4;
            [[0, low], [.75, mid], [1.5, high], [2.5, top]].forEach(([beat, note]) => extra.push([note, at + beat, 2.5, .12]));
            if (i < 2) continue; // the chords open alone
            phrases[i % 8].forEach(([beat, note]) => {
                extra.push([note, at + beat, 2, .3]);
                extra.push([note, at + beat + .75, 1.5, .08]); // soft echo
            });
        }
        return { name: 'Lantern Tide', tune: [[0, 68]], chords: [], extra, beat: .85, pickup: 0, bar: 4, wave: 'sine' };
    }
    // another original: a slow, airy piano piece with long pauses
    function sleepyComet() {
        const bars = [[48, 55, 64], [52, 59, 67], [53, 60, 69], [50, 57, 65]];
        const lines = [[[1, 76], [2.5, 79]], [[.5, 83], [3, 79]], [[1.5, 81], [2.5, 76]], [[2, 74]],
            [[0, 84], [1.5, 83], [3, 79]], [[2, 76]], [[1, 72], [2, 76], [3, 81]], [[1.5, 77]]];
        const extra = [];
        for (let i = 0; i < 16; i++) {
            const at = i * 4;
            bars[i % 4].forEach((note, n) => extra.push([note, at + n * .5, 4, .09]));
            if (i > 1) lines[i % 8].forEach(([beat, note]) => extra.push([note, at + beat, 2.5, .24]));
        }
        return { name: 'Sleepy Comet', tune: [[0, 66]], chords: [], extra, beat: .92, pickup: 0, bar: 4, wave: 'sine' };
    }

    // the midnight song: a brighter, festive arrangement of the traditional tune
    function newYearSong() {
        const base = SONGS_LIST[0], extra = [];
        let at = 0;
        base.tune.forEach(([note, beats]) => {
            extra.push([note + 12, at, beats, .14]); // bells an octave up
            at += beats;
        });
        base.chords.forEach((name, i) => {
            const start = base.pickup + i * base.bar, chord = shapes[name];
            [0, 2].forEach(beat => extra.push([chord[0] - 12, start + beat, .8, .3]));
            [1, 3].forEach(beat => chord.forEach(note => extra.push([note + 12, start + beat, .4, .08])));
        });
        return { ...base, name: 'Auld Lang Syne · Happy New Year 2027', wave: 'triangle', beat: .5, extra };
    }
    // the New Year song plays from midnight until 1:00 AM, Philippine time
    const newYearTime = () => open && Date.now() < Date.parse('2027-01-01T01:00:00+08:00');
    let midnight = newYearTime();

    // every piece plays once, in a shuffled order, before any of them comes back
    const PIECES = [lanternTide, () => SONGS_LIST[0], sleepyComet, () => SONGS_LIST[1], chill, () => SONGS_LIST[2], quietStars];
    const SPOT = 'liwanag_music_spot';
    const shuffle = avoid => {
        const order = PIECES.map((_, i) => i).sort(() => Math.random() - .5);
        if (order[0] === avoid) order.push(order.shift());
        return order;
    };
    const fresh = () => ({ order: shuffle(), at: 0, into: 0, seed: 1 + Math.floor(Math.random() * 1e6) });
    function lastSpot() {
        try {
            const saved = JSON.parse(localStorage.getItem(SPOT));
            if (saved && saved.order.length === PIECES.length && saved.order[saved.at] !== undefined) return saved;
        } catch (e) {}
        return fresh();
    }
    let next = lastSpot(), lined = [];
    function remember() {
        if (!ctx || midnight) return;
        const heard = lined.filter(p => p.from <= ctx.currentTime).pop();
        if (!heard) return;
        const { from, ...spot } = heard;
        try { localStorage.setItem(SPOT, JSON.stringify({ ...spot, into: ctx.currentTime - from })); } catch (e) {}
    }
    let on = true, ctx, master, nextAt = 0;
    function tone(note, at, length, loud, wave, attack = .06) {
        if (!note) return;
        [[1, loud], [2, loud * .18]].forEach(([times, level]) => { // a soft bell
            const osc = ctx.createOscillator(), gain = ctx.createGain();
            osc.type = wave;
            osc.frequency.value = 440 * 2 ** ((note - 69) / 12) * times;
            gain.gain.setValueAtTime(.0001, at);
            gain.gain.exponentialRampToValueAtTime(level, at + attack);
            gain.gain.exponentialRampToValueAtTime(.0001, at + length + .5);
            osc.connect(gain).connect(master);
            osc.start(at);
            osc.stop(at + length + .6);
        });
    }

    // one full round; the next is lined up by the audio clock, so pauses never overlap it
    function round() {
        const spot = next;
        seed = spot.seed;
        const { name, tune, chords, extra = [], beat, pickup, bar, wave } = midnight ? newYearSong() : PIECES[spot.order[spot.at]]();
        const start = Math.max(nextAt, ctx.currentTime + .1);
        if (midnight) spot.into = 0;
        const from = start - spot.into; // where this piece would have begun
        const play = (note, when, length, loud, sound, attack) => {
            if (when * beat >= spot.into) tone(note, from + when * beat, length * beat, loud, sound, attack);
        };
        let at = 0;
        tune.forEach(([note, beats]) => {
            play(note, at, beats, .5, wave);
            at += beats;
        });
        chords.forEach((chord, i) => shapes[chord].forEach(note => play(note, pickup + i * bar, bar, .1, 'sine', .5))); // chords swell in gently
        extra.forEach(([note, when, length, loud]) => play(note, when, length, loud, wave, .02));
        const end = Math.max(at, ...extra.map(e => e[1] + e[2]));
        queue.push({ at: start, name });
        lined.push({ ...spot, from });
        lined = lined.slice(-3);
        nextAt = from + end * beat + 1.5; // a short breath between songs
        const done = spot.at + 1 >= PIECES.length;
        next = { order: done ? shuffle(spot.order[spot.at]) : spot.order, at: done ? 0 : spot.at + 1, into: 0,
            seed: 1 + Math.floor(Math.random() * 1e6) };
    }

    // ----- "Now playing" pop-up -----
    let queue = [], title = '', hideCard, was = false;
    const now = document.createElement('div');
    now.className = 'now';
    now.setAttribute('role', 'status');
    now.popover = 'manual'; // sits above pop-up windows too
    now.innerHTML = '<span class="words"><small>Now playing</small><b></b></span><span class="eq" aria-hidden="true"><i></i><i></i><i></i><i></i></span>';
    document.body.append(now);
    function announce() {
        if (!title) return;
        now.querySelector('b').textContent = title;
        try { now.hidePopover(); now.showPopover(); } catch (e) {}
        now.offsetWidth; // lets the entrance animate
        now.classList.add('show');
        clearTimeout(hideCard);
        hideCard = setTimeout(() => now.classList.remove('show'), 5000);
    }

    // a little lantern whose light dances with the music
    const ICON = `<svg viewBox="0 0 32 36" aria-hidden="true"><path class="body" d="M10 6H22C29 9 29 25 22 29H10C3 25 3 9 10 6Z"/><path class="rim" d="M11 4H21M11 31H21M16 31V35"/><g class="bars"><rect x="10" y="13" width="3" height="9" rx="1.5"/><rect x="14.5" y="10" width="3" height="15" rx="1.5"/><rect x="19" y="13" width="3" height="9" rx="1.5"/></g><path class="slash" d="M4 4L28 32"/></svg>`;
    const buttons = [];
    // a letter or a chosen song has the stage
    const busy = () => !player.paused || !!$('opening')?.open || !!document.querySelector('iframe.full, .st-spot iframe');
    const active = () => on && !!ctx && (ctx.state === 'running' || busy()); // not muted by the person
    const playing = () => active() && !busy(); // what the button shows
    const FADE = .8;
    let fading = 0; // timer for the pause after a fade-out

    // pause (not just silence) while another song plays, so we carry on from the same spot
    function sync() {
        paint();
        if (!ctx || !on) return;
        const level = master.gain;
        if (busy()) {
            if (ctx.state !== 'running' || fading) return;
            level.cancelScheduledValues(ctx.currentTime);
            level.setValueAtTime(level.value, ctx.currentTime);
            level.linearRampToValueAtTime(0, ctx.currentTime + FADE); // fade out, then pause
            fading = setTimeout(() => { fading = 0; if (busy()) ctx?.suspend(); else sync(); }, FADE * 1000);
        } else if (ctx.state !== 'running' || fading || level.value === 0) {
            clearTimeout(fading);
            fading = 0;
            level.cancelScheduledValues(ctx.currentTime);
            level.setValueAtTime(level.value, ctx.currentTime);
            level.linearRampToValueAtTime(VOLUME, ctx.currentTime + FADE);
            ctx.resume();
        }
    }

    // hold the chosen song back until the background has faded, then start its part from the beginning
    let waiting;
    player.addEventListener('play', () => {
        clearTimeout(waiting);
        if (!on || ctx?.state !== 'running') return void (player.muted = false);
        const from = player.currentTime, source = player.src;
        player.muted = true; // muting (not delaying play) keeps phones happy
        waiting = setTimeout(() => {
            if (player.src === source) player.currentTime = from;
            player.muted = false;
        }, FADE * 1000);
    });
    const paint = () => {
        const is = playing();
        if (is && !was) announce(); // started, unmuted, or back after another song
        if (!is) now.classList.remove('show');
        was = is;
        buttons.forEach(b => {
        b.classList.toggle('playing', playing());
        b.setAttribute('aria-pressed', playing());
        b.title = playing() ? 'Mute background music' : 'Play background music';
        b.setAttribute('aria-label', b.title);
        });
    };

    function begin() {
        const Audio = window.AudioContext || window.webkitAudioContext;
        if (!ctx) {
            ctx = new Audio();
            master = ctx.createGain();
            master.gain.value = VOLUME;
            const warm = ctx.createBiquadFilter(); // takes the sharp edge off
            warm.type = 'lowpass';
            warm.frequency.value = 1800;
            master.connect(warm).connect(ctx.destination);
            nextAt = 0;
            next = lastSpot(); // carry on from the last visit
            lined = [];
            queue = [];
            ctx.onstatechange = paint;
            round();
        }
        if (!busy()) ctx.resume();
        sync();
    }
    // pause keeps our place in the song, so playing again carries on from there
    function end() {
        ctx?.suspend();
    }
    function toggle(event) {
        event.stopPropagation();
        // if the browser is still holding it back, this tap starts it
        on = !active();
        on ? begin() : end();
        try { localStorage.setItem('liwanag_music', on ? '1' : '0'); } catch (e) {}
        paint();
    }
    const create = (cls, parent) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.className = 'sound ' + cls;
        b.innerHTML = ICON;
        b.onclick = toggle;
        buttons.push(b);
        parent?.append(b);
        return b;
    };

    // beside the ⋯ menu for owners; in the corner for friends and the welcome page
    if ($('dots')) {
        const pair = document.createElement('div');
        pair.className = 'top-pair';
        $('dots').before(pair);
        pair.append(create('in-header'), $('dots'));
        create('on-welcome', document.body);
    } else create('floating', document.body);
    create('in-maker', $('make')); // while writing a lantern

    // play straight away unless they muted it before
    try { on = localStorage.getItem('liwanag_music') !== '0'; } catch (e) {}
    if (on) begin();
    paint();
    // most browsers hold sound until the first tap or key press
    ['pointerup', 'touchend', 'click', 'keydown'].forEach(type => document.addEventListener(type, event => {
        if (on && !event.target.closest?.('.sound')) begin();
    }, true));

    ['play', 'pause'].forEach(type => player.addEventListener(type, sync));
    setInterval(() => {
        // at midnight start the New Year song; at 1:00 AM go back to the usual music
        if (newYearTime() !== midnight) {
            midnight = !midnight;
            title = '';
            if (ctx) {
                ctx.onstatechange = null;
                ctx.close();
                ctx = null;
                if (on) begin();
            }
        }
        if (!ctx) return;
        if (ctx.state === 'running' && ctx.currentTime > nextAt - 5) round(); // early, as hidden tabs run timers slowly
        // a new piece has begun
        while (ctx.state === 'running' && queue[0] && ctx.currentTime >= queue[0].at) {
            title = queue.shift().name;
            if (playing()) announce();
        }
        sync();
        remember();
    }, 300);
    addEventListener('pagehide', remember);

    // browsers block sound until the first tap, so invite that tap
    if (on) setTimeout(() => {
        if (!ctx || ctx.state === 'running' || busy()) return;
        const hint = document.createElement('button');
        hint.type = 'button';
        hint.textContent = '♫ Tap anywhere for music';
        hint.style.cssText = 'position:fixed;left:50%;translate:-50% 0;bottom:calc(24px + env(safe-area-inset-bottom,0px));z-index:8;width:max-content;margin:0;padding:10px 18px;border:1px solid #ffd16666;border-radius:30px;background:#0d0f2ae6;color:#fff4dc;font:700 13px Quicksand,system-ui,sans-serif;cursor:pointer';
        document.body.append(hint);
        const gone = () => setTimeout(() => {
            if (on && ctx.state !== 'running') return; // that gesture didn't unlock sound
            hint.remove();
            ['pointerup', 'click', 'keydown'].forEach(type => document.removeEventListener(type, gone));
        }, 150);
        ['pointerup', 'click', 'keydown'].forEach(type => document.addEventListener(type, gone));
    }, 600);
})();
