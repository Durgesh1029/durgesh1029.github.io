/* ===================================================================
   VISITOR COUNT in the footer.
   The number is kept by a free service (abacus.jasoncameron.dev), because
   this site has no database. Each browser is counted once: later visits
   only read the number. If the service is down, the line stays hidden.
   =================================================================== */
(() => {
    const LIVE_SITE = 'home.iitk.ac.in'; // copies on my own computer are not counted
    const SERVICE = 'https://abacus.jasoncameron.dev';
    const COUNTER = 'v68e401a76ea7b0363eb51874/visitors';
    const SEEN = 'visitor-counted';
    const line = document.getElementById('visitor-count');
    if (!line || window.location.hostname !== LIVE_SITE) return;

    let counted = true; // if the browser blocks storage, only read the number
    try { counted = localStorage.getItem(SEEN) === 'yes'; } catch (e) { /* storage is blocked */ }

    const ask = action => fetch(`${SERVICE}/${action}/${COUNTER}`, { referrerPolicy: 'no-referrer' })
        .then(answer => answer.ok ? answer.json() : Promise.reject(answer.status));

    ask(counted ? 'get' : 'hit').then(({ value }) => {
        if (!Number.isFinite(value)) return;
        if (!counted) try { localStorage.setItem(SEEN, 'yes'); } catch (e) { /* storage is blocked */ }
        line.querySelector('b').textContent = value.toLocaleString('en-IN');
        line.hidden = false;
    }).catch(() => { /* no number, no line */ });
})();
