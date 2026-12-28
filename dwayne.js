// ===== Dwayne's message: first page and closing page =====
(() => {
    // Edit these words so they sound like you
    const MESSAGE = [
        'Hi, I’m Dwayne, a BSIT Student from USTP – CDO.',
        'I made Liwanag so we can tell the people we love what they meant to our year, before a new one begins.',
        'If it made you smile, sharing it with a friend would mean a lot and encourage me to build more.',
        'Thank you, and Happy New Year! 🏮'
    ];
    const css = document.createElement('style');
    css.textContent = `
        #dw {
            width: min(420px, 92vw);
            max-height: 88vh;
            padding: 56px 24px 20px;
            border: 1px solid #ffd16655;
            border-radius: 26px;
            background: radial-gradient(circle at 82% 12%, #f4eacb 0 16px, #f4eacb22 17px 30px, transparent 31px), linear-gradient(#030617 35%, #1d3264);
            color: #fff4dc;
            font: 500 15px/1.65 Quicksand, system-ui, sans-serif;
            text-align: center;
            box-shadow: 0 24px 80px #000a;
        }

        #dw[open] {
            animation: dw-in .55s cubic-bezier(.2,.9,.3,1.25);
        }

        #dw.bye {
            animation: dw-out .35s ease-in forwards;
        }

        #dw::backdrop {
            background: #050613c0;
            backdrop-filter: blur(5px);
        }

        #dw p {
            margin: 0 0 12px;
            opacity: 0;
            animation: dw-text .8s forwards;
        }

        #dw a, #dw button {
            display: block;
            margin: 10px auto 0;
            padding: 11px 24px;
            border: 0;
            border-radius: 30px;
            font: 700 14px Quicksand, system-ui, sans-serif;
            text-decoration: none;
            cursor: pointer;
        }

        #dw a {
            background: #ffd166;
            color: #26215c;
        }

        #dw button {
            background: transparent;
            color: #c5cdea;
        }

        #dwayne-btn.float {
            position: fixed;
            top: 12px;
            right: 12px;
            z-index: 5;
            padding: 8px 14px;
            border: 1px solid #ffd16655;
            border-radius: 30px;
            background: #0d0f2acc;
            color: #fff4dc;
            font: 700 13px system-ui, sans-serif;
            cursor: pointer;
        }

        @keyframes dw-in {
            from {
                opacity: 0;
                transform: translateY(40px) scale(.85);
            }
        }

        @keyframes dw-out {
            to {
                opacity: 0;
                transform: translateY(30px) scale(.9);
            }
        }

        @keyframes dw-text {
            from {
                opacity: 0;
                filter: blur(6px);
                transform: translateY(10px);
            }
            to {
                opacity: 1;
                filter: none;
                transform: none;
            }
        }

        @media (prefers-reduced-motion: reduce) {
            #dw, #dw * {
                animation: none !important;
            }
            #dw p {
                opacity: 1;
            }
        }
    `;
    document.head.append(css);

    const box = document.createElement('dialog');
    box.id = 'dw';
    MESSAGE.forEach((text, i) => {
        const p = document.createElement('p');
        p.textContent = text;
        p.style.animationDelay = .3 + i * .5 + 's';
        box.append(p);
    });
    box.insertAdjacentHTML('beforeend', '<a href="/support.html">💛 Support Liwanag</a><button type="button">Close</button>');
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
