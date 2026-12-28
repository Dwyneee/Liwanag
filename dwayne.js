// ===== Dwayne's message: first page and closing page =====
(() => {
    // Edit these words so they sound like you
    const MESSAGE = [
        'Hi, I’m Dwayne, a BSIT Student from USTP – CDO.',
        'I made Liwanag so we can tell the people we love what they meant to our year, before a new one begins.',
        'If it made you smile, sharing it with a friend would mean a lot and encourage me to build more.',
        'Thank you, and Happy New Year! 🏮'
    ];
    // load the styles, so no page needs an extra line
    const css = document.createElement('link');
    css.rel = 'stylesheet';
    css.href = '/dwayne.css';
    document.head.append(css);

    const box = document.createElement('dialog');
    box.id = 'dw';
    MESSAGE.forEach((text, i) => {
        const p = document.createElement('p');
        p.textContent = text;
        p.style.animationDelay = .3 + i * .5 + 's';
        box.append(p);
    });
    box.insertAdjacentHTML('beforeend', '<a href="/support">💛 Support Liwanag</a><button type="button">Close</button>');
    document.body.append(box);

    const close = () => {
        box.classList.add('bye');
        setTimeout(() => { box.close(); box.classList.remove('bye'); }, 350);
    };
    box.querySelector('button').onclick = close;
    box.addEventListener('cancel', e => { e.preventDefault(); close(); });

    const make = () => {
        const button = document.createElement('button');
        button.id = 'dwayne-btn';
        button.type = 'button';
        button.textContent = '💌 Open Dwayne’s message';
        button.onclick = () => box.showModal();
        return button;
    };

    // the closing page has a fixed button; the welcome page is redrawn, so put it back
    if (document.getElementById('fx') && !document.getElementById('sky')) {
        const button = make();
        button.className = 'float';
        document.body.append(button);
        return;
    }
    const add = () => {
        const have = document.getElementById('have');
        if (!have || document.getElementById('dwayne-btn')) return;
        const button = make();
        button.className = 'plain';
        have.after(button);
    };
    new MutationObserver(add).observe(document.body, { childList: true, subtree: true });
    add();
})();
