/* ===================================================================
   HOME:  the chip. Each pin shows one line of my bio.
   ABOUT: words in the bio that open a small picture.
   =================================================================== */
(() => {
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    /* ---------- Home: the chip ---------- */
    const hero = document.getElementById('hero');
    const heroChip = document.getElementById('hero-chip');
    const chipBody = document.getElementById('chip-body');
    const chipPins = [...heroChip.querySelectorAll('.chip-pin')];
    const AUTO_TIME = 7000; // ms per pin while nobody has touched the chip
    let typing = 0;
    let current = 0;

    // Types the line. The part not typed yet is there but invisible, so nothing on the page moves.
    function typeLine(p) {
        clearInterval(typing);
        const full = p.textContent;
        if (still) return;
        const done = document.createElement('span');
        const rest = document.createElement('span');
        rest.className = 'untyped';
        p.replaceChildren(done, rest);
        let n = 0;
        const show = () => { done.textContent = full.slice(0, n); rest.textContent = full.slice(n); };
        show();
        typing = setInterval(() => {
            n += 2;
            show();
            if (n >= full.length) clearInterval(typing);
        }, 28);
    }

    function selectPin(index) {
        current = index;
        const name = chipPins[index].dataset.pin;
        chipPins.forEach((pin, i) => pin.setAttribute('aria-pressed', String(i === index)));
        heroChip.querySelectorAll('.chip-line').forEach(line => {
            line.classList.toggle('on', line.dataset.line === name);
            if (line.dataset.line === name) typeLine(line.querySelector('p'));
        });
        const colour = [...chipPins[index].classList].find(c => c.startsWith('pin-'));
        chipBody.className = `chip-body ${colour}`;
        void chipBody.offsetWidth; // starts the scan again
        chipBody.classList.add('reading');
    }

    const auto = still ? 0 : setInterval(() => {
        if (hero.classList.contains('active-page') && !document.hidden) selectPin((current + 1) % chipPins.length);
    }, AUTO_TIME);
    const stopAuto = () => clearInterval(auto);

    chipPins.forEach((pin, i) => pin.addEventListener('click', () => selectPin(i)));
    chipBody.addEventListener('click', () => selectPin((current + 1) % chipPins.length));
    ['pointerenter', 'pointerdown', 'focusin'].forEach(type => heroChip.addEventListener(type, stopAuto));

    // The chip leans towards the mouse
    if (!still && window.matchMedia('(hover: hover)').matches) {
        hero.addEventListener('pointermove', (e) => {
            const box = heroChip.getBoundingClientRect();
            const lean = (pos, start, size) => Math.max(-1, Math.min(1, (pos - start - size / 2) / size));
            chipBody.style.setProperty('--ry', `${lean(e.clientX, box.left, box.width) * 16}deg`);
            chipBody.style.setProperty('--rx', `${lean(e.clientY, box.top, box.height) * -14}deg`);
        });
        hero.addEventListener('pointerleave', () => {
            chipBody.style.removeProperty('--rx');
            chipBody.style.removeProperty('--ry');
        });
    }

    /* ---------- About: pictures for the words in the bio ---------- */
    const svg = (height, label, body) => `<svg class="iv-svg" viewBox="0 0 360 ${height}" role="img" aria-label="${label}">${body}</svg>`;
    const text = (x, y, s, cls = '') => `<text x="${x}" y="${y}" text-anchor="middle" class="${cls}">${s}</text>`;

    const drift = () => {
        const row = (y, cls) => `<g class="drift-${cls}">${[-1, 0, 1, 2, 3, 4, 5, 6].map(i => `<circle cx="${i * 48}" cy="${y}" r="6" class="${cls}"/>`).join('')}</g>`;
        return svg(150, 'Holes drift along the electric field and electrons drift against it',
            `<rect x="34" y="40" width="292" height="78" rx="8" class="box"/>${text(20, 84, '+', 'b')}${text(340, 84, '−', 'b')}` +
            text(180, 26, 'electric field E  ➔', 's') + `<svg x="36" y="42" width="288" height="74">${row(20, 'hole')}${row(54, 'electron')}</svg>` +
            text(100, 138, '○ holes ➔', 's') + text(260, 138, '⬅ ● electrons', 's'));
    };

    const verilog = () => svg(150, 'The Verilog line assign y equals not a, with its waveform',
        '<rect x="70" y="8" width="220" height="34" rx="6" class="box"/>' + text(180, 30, 'assign y = ~a;', 'b') +
        text(32, 80, 'a', 'b') + text(32, 126, 'y', 'b') +
        '<path class="curve c0" pathLength="100" d="M50 86H110V64H190V86H250V64H330"/>' +
        '<path class="curve c2" pathLength="100" d="M50 110H110V132H190V110H250V132H330"/>');

    const litho = () => svg(176, 'Light passes through a mask onto positive photoresist, and the exposed part washes away',
        [150, 165, 180, 195, 210].map(x => `<path class="light" d="M${x} 24V104"/>`).join('') +
        [60, 80, 100, 120, 240, 260, 280, 300].map(x => `<path class="light" d="M${x} 24V50"/>`).join('') +
        '<rect x="40" y="52" width="100" height="10" class="mask"/><rect x="220" y="52" width="100" height="10" class="mask"/>' +
        '<rect x="40" y="106" width="100" height="16" class="resist"/><rect x="220" y="106" width="100" height="16" class="resist"/>' +
        '<rect x="140" y="106" width="80" height="16" class="washed"/><rect x="40" y="122" width="280" height="26" class="wafer"/>' +
        text(180, 16, 'light', 's') + text(90, 78, 'mask', 's') + text(90, 118, 'photoresist', 's') + text(180, 139, 'silicon wafer', 's') + text(180, 168, 'the exposed part washes away', 's'));

    // The visitor can break this inverter: the switch forces its output to 0
    const test = () => {
        const wrap = document.createElement('div');
        const draw = (broken) => {
            const rows = [0, 1].map((a, i) => {
                const y = broken ? 0 : 1 - a, ok = y === 1 - a;
                return text(52, 64 + i * 32, a, 'b') + text(180, 64 + i * 32, 1 - a, 'b') + text(244, 64 + i * 32, y, 'b') +
                    text(316, 64 + i * 32, ok ? '✓ same' : '✗ differs', ok ? 's' : 'hot-t');
            }).join('');
            wrap.innerHTML = svg(150, `Test of an inverter: ${broken ? 'fail' : 'pass'}`,
                text(52, 34, 'input', 's') + text(180, 34, 'expected', 's') + text(244, 34, 'output', 's') +
                '<path class="gate" d="M96 62l34 14l-34 14z"/><circle class="gate" cx="134" cy="76" r="4"/><path class="line" d="M20 42H344"/>' + rows +
                `<rect x="130" y="114" width="100" height="28" rx="6" class="box ${broken ? 'hot' : 'on'}"/>` + text(180, 133, broken ? 'FAIL' : 'PASS', 'b'));
            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'chip-pin pin-magenta bio-switch';
            button.setAttribute('aria-pressed', String(broken));
            button.textContent = broken ? 'REPAIR THE CHIP' : 'BREAK IT: OUTPUT STUCK AT 0';
            button.onclick = () => { draw(!broken); wrap.querySelector('button').focus(); };
            wrap.append(button);
        };
        draw(false);
        return wrap;
    };

    const federated = () => {
        let body = '';
        for (let i = 0; i < 8; i++) {
            const angle = (i + 0.5) * Math.PI / 4;
            const x = Math.round(180 + 140 * Math.cos(angle)), y = Math.round(104 + 82 * Math.sin(angle));
            body += `<path class="line" d="M${x} ${y}L180 104"/>` + (still ? '' :
                `<circle r="5" class="mover"><animateMotion dur="4s" repeatCount="indefinite" keyPoints="0;1;1;0;0" keyTimes="0;0.4;0.5;0.9;1" calcMode="linear" path="M${x} ${y}L180 104"/></circle>`) +
                `<rect x="${x - 26}" y="${y - 13}" width="52" height="26" rx="5" class="box"/>` + text(x, y + 4, `source ${i + 1}`, 's');
        }
        return svg(208, 'Eight sources send their models to a server and get a combined model back', body + '<rect x="138" y="86" width="84" height="36" rx="8" class="box on"/>' + text(180, 108, 'one model', 'b'));
    };

    const ready = name => () => INTERVIEW_PICS[name](); // pictures from js/interview-pics.js
    const BIO_PICS = {
        electrons: ['ELECTRONS AND HOLES', drift, 'Holes move along the electric field. Electrons move against it.'],
        mosfet: ['MOSFET', ready('mosfet'), 'The gate voltage opens and closes the channel between source and drain.'],
        cmos: ['CMOS INVERTER', ready('inverter'), 'Input 0 gives output 1. Input 1 gives output 0.'],
        verilog: ['VERILOG', verilog, 'One line of Verilog describes the inverter: y is always the opposite of a.'],
        litho: ['PHOTOLITHOGRAPHY', litho, 'Light copies the pattern of the mask onto the wafer.'],
        test: ['CHIP TEST', test, 'A test sends known inputs and compares the output with the expected value.'],
        pipeline: ['FIVE-STAGE PIPELINE', ready('pipeline'), 'A new instruction starts every clock cycle, before the older ones finish.'],
        fifo: ['SYNCHRONOUS FIFO', ready('fifo'), ''],
        federated: ['FEDERATED LEARNING', federated, 'Every source trains on its own images. Only the models travel, not the images.'],
        systolic: ['NEURAL NETWORKS ON FPGA', ready('systolic'), 'Each MAC cell multiplies, adds and passes its numbers to the next cell.']
    };

    const bioText = document.getElementById('bio-text');
    bioText.addEventListener('click', (e) => {
        const word = e.target.closest('.bio-word');
        if (!word) return;
        const wasOpen = word.getAttribute('aria-expanded') === 'true';
        bioText.querySelectorAll('.bio-show').forEach(el => el.remove());
        bioText.querySelectorAll('.bio-word').forEach(el => el.setAttribute('aria-expanded', 'false'));
        if (wasOpen) return;

        const [title, draw, line] = BIO_PICS[word.dataset.show];
        const panel = document.createElement('div');
        panel.className = 'bio-show';
        panel.setAttribute('role', 'status');
        panel.innerHTML = `<h3>${title}</h3>`;
        const picture = draw();
        if (typeof picture === 'string') panel.insertAdjacentHTML('beforeend', picture);
        else panel.append(picture);
        if (line) panel.insertAdjacentHTML('beforeend', `<p>${line}</p>`);
        word.closest('p').after(panel);
        word.setAttribute('aria-expanded', 'true');
        panel.scrollIntoView({ block: 'nearest', behavior: still ? 'instant' : 'smooth' });
    });
})();
