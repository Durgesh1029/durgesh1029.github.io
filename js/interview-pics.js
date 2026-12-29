/* ===================================================================
   ABOUT PAGE - animated pictures for some words in the bio (BIO_PICS in home.js)
   Each entry of INTERVIEW_PICS is a function that returns a picture.
   The colours and animations are in css/interview.css.
   =================================================================== */
const INTERVIEW_PICS = (() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- building blocks ---------- */
    const arrowHead = '<defs><marker id="iv-arrow" viewBox="0 0 8 8" refX="6" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0L8 4L0 8z" class="tip"/></marker></defs>';
    const svg = (height, body, label) =>
        `<svg class="iv-svg" viewBox="0 0 360 ${height}" role="img" aria-label="${label}">${/class="line [^"]*arrow/.test(body) ? arrowHead : ''}${body}</svg>`;
    const text = (x, y, s, cls = '', anchor = 'middle') =>
        `<text x="${x}" y="${y}" text-anchor="${anchor}" class="${cls}">${s}</text>`;
    const box = (x, y, w, h, s = '', cls = '') =>
        `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="5" class="box ${cls}"/>` + (s !== '' ? text(x + w / 2, y + h / 2 + 4, s, 'b') : '');
    const wire = (d, moving) => `<path d="${d}" class="wire"/>` + (moving ? `<path d="${d}" class="flow" pathLength="100"/>` : '');
    const line = (d, cls = '') => `<path d="${d}" class="line ${cls}"/>`;
    const curve = (d, cls = '') => `<path d="${d}" class="curve ${cls}" pathLength="100"/>`;
    const dot = (x, y) => `<circle cx="${x}" cy="${y}" r="3" class="joint"/>`;
    const mover = (d, seconds = 4) => still ? '' :
        `<circle r="5" class="mover"><animateMotion dur="${seconds}s" repeatCount="indefinite" path="${d}"/></circle>`;
    const gnd = (x, y) => line(`M${x} ${y}v6M${x - 9} ${y + 6}h18M${x - 5} ${y + 10}h10M${x - 2} ${y + 14}h4`);
    const vdd = (x, y, s = 'VDD') => line(`M${x - 10} ${y}h20M${x} ${y}v8`) + text(x, y - 5, s, 's');
    // phase A and phase B are shown in turn
    const phaseA = s => `<g class="ph-a">${s}</g>`;
    const phaseB = s => `<g class="ph-b">${s}</g>`;

    // transistor: gate lead ends at (x, y); drain and source leave at (x+18, y-20) and (x+18, y+20)
    const mos = (x, y, p, cls = '') =>
        `<g class="mos ${cls}"><path d="M${x - 14} ${y}h${p ? 6 : 14}M${x} ${y - 10}v20M${x + 5} ${y - 12}v24M${x + 5} ${y - 8}h13v-12M${x + 5} ${y + 8}h13v12"/>${p ? `<circle cx="${x - 4}" cy="${y}" r="4"/>` : ''}</g>`;
    const cells = (list, label) => `<div class="iv-cells" role="img" aria-label="${label}">${list}</div>`;

    return {
        inverter: () => svg(172, vdd(178, 18) + mos(160, 46, 1) + mos(160, 118, 0) + line('M178 66V98M146 46H120V118H146') + wire('M60 82H120', 1) + wire('M178 82H290', 1) + dot(120, 82) + dot(178, 82) + gnd(178, 138) +
            phaseA(mos(160, 46, 1, 'on') + text(48, 87, '0', 'big') + text(304, 87, '1', 'big') + text(206, 42, 'PMOS ON', 'hot-t', 'start') + text(206, 122, 'off', 's', 'start')) +
            phaseB(mos(160, 118, 0, 'on') + text(48, 87, '1', 'big') + text(304, 87, '0', 'big') + text(206, 42, 'off', 's', 'start') + text(206, 122, 'NMOS ON', 'hot-t', 'start')), 'CMOS inverter switching between its two states'),
        mosfet: () => svg(130, '<rect x="40" y="56" width="280" height="62" class="psub"/><rect x="60" y="56" width="66" height="26" rx="4" class="nplus"/><rect x="234" y="56" width="66" height="26" rx="4" class="nplus"/><rect x="122" y="48" width="116" height="8" class="oxide"/><rect x="122" y="28" width="116" height="20" class="poly"/>' +
            text(180, 42, 'GATE', 's') + text(93, 73, 'SOURCE', 's') + text(267, 73, 'DRAIN', 's') + text(180, 108, 'p-type body', 's') +
            phaseA(text(180, 18, 'VGS > Vt: channel, current flows', 'hot-t') + '<rect x="126" y="56" width="108" height="5" class="channel"/>' + [0, 1, 2, 3].map(i => `<circle cx="128" cy="62" r="3.5" class="electron" style="animation-delay:${i * -0.4}s"/>`).join('')) +
            phaseB(text(180, 18, 'VGS < Vt: no channel', 's')), 'NMOS with and without a channel'),
        pipeline: () => {
            const stages = ['IF', 'ID', 'EX', 'ME', 'WB'];
            return svg(118, [0, 1, 2, 3].map(r => text(24, 32 + r * 24, 'I' + (r + 1), 's') + stages.map((s, c) =>
                `<g class="pop" style="animation-delay:${(r + c) * 0.35}s"><rect x="${40 + (r + c) * 39}" y="${18 + r * 24}" width="36" height="20" rx="4" class="p${c}"/>${text(58 + (r + c) * 39, 32 + r * 24, s, 'w')}</g>`).join('')).join('') +
                [1, 2, 3, 4, 5, 6, 7, 8].map(i => text(19 + i * 39, 12, i, 's')).join(''), 'Four instructions overlap in a five-stage pipeline');
        },
        fifo: () => cells([0, 1, 2, 3, 4, 5, 6, 7].map(i => `<span class="slot" style="--i:${i}">${i}</span>`).join(''), 'FIFO cells filling and emptying') + '<p class="iv-note">The write pointer fills the cells. The read pointer follows and empties them in the same order.</p>',
        systolic: () => svg(150, [0, 1, 2].map(r => [0, 1, 2].map(c => box(110 + c * 62, 24 + r * 42, 38, 28, 'MAC') + `<rect x="${110 + c * 62}" y="${24 + r * 42}" width="38" height="28" rx="5" class="blink" style="animation-delay:${(r + c) * 0.4}s"/>`).join('') + wire(`M50 ${38 + r * 42}H110M148 ${38 + r * 42}H172M210 ${38 + r * 42}H234`, 1)).join('') + [0, 1, 2].map(c => wire(`M${129 + c * 62} 4V24M${129 + c * 62} 52V66M${129 + c * 62} 94V108`)).join('') + text(26, 84, 'inputs', 's') + text(318, 18, 'weights ↓', 's'), 'Grid of multiply-add cells with data moving through')
    };
})();
