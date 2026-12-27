// ===== How it works guide =====
(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // ----- How it works: two clear paths, step by step -----
    const PATHS = {
        'Get lanterns': [
            ['Create your sky', 'Tap “Create my lantern sky”, type your name and choose a background.'],
            ['Share your link', 'Send it to friends, or post your share card to your story.'],
            ['Watch them arrive', 'Lanterns float in your sky. Names and letters stay hidden.'],
            ['Open at midnight', 'From January 1, 2027 (Philippine time), open them one by one. Each song plays before the next one unlocks.']
        ],
        'Send a lantern': [
            ['Open their link', 'No account is needed.'],
            ['Design your lantern', 'Pick the shape, color, candle, pattern and tassel.'],
            ['Write your letter', 'Share a 2026 moment, your message and a resolution.'],
            ['Add a song', 'Search it and choose your favorite part of the preview.'],
            ['Release it', 'It floats into their sky and waits for midnight.']
        ],
        'Settings': [
            ['Decorate my sky', 'Hang alphabet lanterns and stickers. Friends can see them too.'],
            ['Preview', 'See just your sky and decorations. Tap “End preview” to go back.'],
            ['Change sky', 'Pick a new background. You only get one change, so choose well.'],
            ['Opened letters', 'Read any letter again after you’ve opened it.'],
            ['Copy backup key', 'Keep it private. It opens your sky on another device.']
        ]
    };
    help.onclick = () => {
        const box = popup(`<h2>How it works</h2>
            <div class="how-tabs">${Object.keys(PATHS).map(name => `<button type="button">${name}</button>`).join('')}</div>
            <ol class="how-steps"></ol>
            <p class="how-tip"></p>
            <details class="how-about">
                <summary>About this website</summary>
                <p>Liwanag was made by <b>Dwayne Anthony Panaguiton</b>, a BSIT student from USTP.</p>
                <p>It closes on January 2, 2027 (Philippine time) and returns as New Year 2028 gets near.</p>
            </details>
            <button type="button" class="how-done">Got it</button>`);
        box.classList.add('how');
        const tabs = [...box.querySelectorAll('.how-tabs button')];
        const show = name => {
            tabs.forEach(t => t.setAttribute('aria-pressed', t.textContent === name));
            box.querySelector('.how-steps').innerHTML = PATHS[name]
                .map(([title, text], i) => `<li style="animation-delay:${i * .07}s"><b>${title}</b>${text}</li>`).join('');
            box.querySelector('.how-tip').textContent = {
                'Get lanterns': 'Keep your key safe: tap the gear in your sky, then Copy backup key.',
                'Send a lantern': 'Changed your mind? Before midnight, tap your own lantern on this browser to delete it.',
                'Settings': 'Find these under the gear icon once your sky is created.'
            }[name];
        };
        tabs.forEach(t => t.onclick = () => show(t.textContent));
        box.querySelector('.how-done').onclick = () => box.close();
        show(friendSlug ? 'Send a lantern' : 'Get lanterns');
        box.scrollTop = 0;
    };

})();
