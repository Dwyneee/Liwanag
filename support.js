// ===== Choose an app, then show its QR code =====
const $ = id => document.getElementById(id);

// name, picture file name (without .png), accent color
const APPS = [['GCash', 'gcash', '#3b8cff'], ['Maya', 'maya', '#35e08a'], ['GoTyme', 'gotyme', '#22d3e6']];

// looks for the picture, whichever common name or type it was saved with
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

const show = one => {
    $('one').hidden = !one;
    $('list').hidden = one;
};
$('back').onclick = () => show(false);

let chosen;
APPS.forEach(([name, file, color], i) => {
    const picture = find(name, file);
    const row = document.createElement('button');
    row.type = 'button';
    row.className = 'row';
    row.style.setProperty('--app', color);
    row.style.animationDelay = .25 + i * .1 + 's';
    row.innerHTML = `<i aria-hidden="true">${name[0]}</i><span>${name}<small>Show QR code</small></span><b aria-hidden="true">→</b>`;
    row.onclick = async () => {
        chosen = name;
        $('one').style.setProperty('--app', color);
        $('qr').hidden = $('save').hidden = true;
        $('missing').hidden = false;
        $('missing').textContent = 'Loading…';
        show(true);
        const url = await picture;
        if (chosen !== name) return;
        if (!url) {
            $('missing').textContent = `The ${name} QR isn’t here yet. Please try another app.`;
            return;
        }
        $('missing').hidden = true;
        $('qr').hidden = $('save').hidden = false;
        $('qr').src = $('save').href = url;
        $('qr').alt = name + ' QR code';
        $('save').download = 'liwanag-' + file + url.slice(url.lastIndexOf('.'));
        $('save').textContent = `Save ${name} QR`;
    };
    $('list').append(row);
});
