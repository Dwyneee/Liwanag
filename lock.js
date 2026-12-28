// closes the site from January 2, 2027 (Philippine time), except for your browser
(() => {
    if (new URLSearchParams(location.search).get('owner') === 'my-secret-word') {
        localStorage.setItem('liwanag_pass', 'yes');
    }
    if (localStorage.getItem('liwanag_pass') === 'yes') return;
    const CLOSES = Date.parse('2027-01-02T00:00:00+08:00');
    const check = () => { if (Date.now() >= CLOSES) location.replace('/closed.html'); };
    check();
    setInterval(check, 30000);
})();
