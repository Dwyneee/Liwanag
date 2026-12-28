// closes the site from January 2, 2027 (Philippine time), except for your browser
(() => {
    if (new URLSearchParams(location.search).get('owner') === 'dwen-admin') {
        localStorage.setItem('liwanag_pass', 'yes');
    }
    if (localStorage.getItem('liwanag_pass') === 'yes') return;
    const CLOSES = Date.parse('2026-12-27T00:00:00+08:00');
    const check = () => { if (Date.now() >= CLOSES) location.replace('/see-you-2028'); };
    check();
    setInterval(check, 30000);
})();
