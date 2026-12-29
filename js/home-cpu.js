/* ===================================================================
   HOME: a small 32-bit MIPS pipeline that really runs.
   The program and the two clocks are from my Verilog project:
   clk1 works on IF, EX and WB, clk2 works on ID and MEM.
   Nothing here is a recording: every number is calculated.
   =================================================================== */
(() => {
    const PHASE_TIME = 700; // ms per clock phase
    const END_TIME = 3500;  // ms the result stays before the program starts again
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const get = id => document.getElementById(id);
    const hero = get('hero');
    const stageBox = {};
    document.querySelectorAll('.cpu-stage').forEach(el => { stageBox[el.dataset.stage] = el; });

    const addi = (rd, rs, imm) => ({ op: 'ADDI', rd, rs, imm });
    const add = (rd, rs, rt) => ({ op: 'ADD', rd, rs, rt });
    const wait = { op: 'OR', rd: 15, rs: 7, rt: 7 }; // dummy instruction: gives the one before it time to finish
    const halt = { op: 'HLT' };
    const name = ins => ins ? ins.op + (ins.rd ? ` R${ins.rd}` : '') : '–';

    let numbers = [10, 20, 25]; // the numbers in my testbench
    let cpu, timer = 0, running = !still;

    function reset() {
        const [a, b, c] = numbers;
        cpu = {
            program: [addi(1, 0, a), addi(2, 0, b), addi(3, 0, c), wait, wait, add(4, 1, 2), wait, add(5, 4, 3), halt],
            reg: Array.from({ length: 32 }, (_, i) => i), // like the testbench: R0 = 0, R1 = 1, ...
            pc: 0, cycle: 0, second: false, halted: false,
            ifId: null, idEx: null, exMem: null, memWb: null // the registers between the stages
        };
    }

    // One clock phase. Returns which instruction each stage worked on, and the register that was written.
    function tick() {
        const c = cpu;
        if (!c.second) { // clk1
            c.cycle++;
            const wb = c.memWb, ex = c.idEx;
            let written = 0;
            if (wb && wb.ins.op === 'HLT') c.halted = true;
            else if (wb) { c.reg[wb.ins.rd] = wb.out; written = wb.ins.rd; }
            if (ex) {
                const second = ex.ins.op === 'ADDI' ? ex.ins.imm : ex.b;
                ex.out = ex.ins.op === 'OR' ? (ex.a | second) : (ex.a + second) | 0;
            }
            c.exMem = ex;
            const fetched = c.program[c.pc] || null;
            if (fetched) c.pc++;
            c.ifId = fetched && { ins: fetched };
            c.second = true;
            return { IF: fetched, EX: ex && ex.ins, WB: wb && wb.ins, written };
        }
        const id = c.ifId; // clk2
        if (id) { id.a = c.reg[id.ins.rs]; id.b = c.reg[id.ins.rt]; }
        c.idEx = id;
        c.memWb = c.exMem;
        c.second = false;
        return { ID: id && id.ins, MEM: c.exMem && c.exMem.ins, written: 0 };
    }

    function showRegisters(written) {
        document.querySelectorAll('.cpu-reg').forEach(el => {
            const r = Number(el.dataset.reg);
            el.querySelector('b').textContent = cpu.reg[r];
            el.classList.toggle('new', r === written);
        });
    }

    function light(id) {
        const el = get(id);
        el.classList.remove('go');
        void el.offsetWidth; // starts the animation again
        el.classList.add('go');
    }

    function showStart() {
        Object.values(stageBox).forEach(el => { el.className = 'cpu-stage'; el.lastElementChild.textContent = '–'; });
        get('cpu-status').textContent = `Program: ${numbers.join(' + ')} = ?`;
        showRegisters(0);
    }

    function step() {
        if (cpu.halted) { reset(); showStart(); return; }
        const isTwo = cpu.second;
        const done = tick();
        Object.entries(stageBox).forEach(([stage, el]) => {
            if (stage in done) el.lastElementChild.textContent = name(done[stage]);
            el.classList.toggle('one', !isTwo && Boolean(done[stage]));
            el.classList.toggle('two', isTwo && Boolean(done[stage]));
        });
        get('cpu-clock').textContent = isTwo ? 'clk2' : 'clk1';
        get('cpu-clock').classList.toggle('two', isTwo);
        get('cpu-status').textContent = cpu.halted
            ? `Done: ${numbers.join(' + ')} = ${cpu.reg[5]} in ${cpu.cycle} cycles`
            : `cycle ${cpu.cycle}: ${numbers.join(' + ')} = ?`;
        showRegisters(done.written);
        if (still) return;
        if (isTwo) {
            const core = get('die-core');
            core.style.setProperty('--x', `${25 + Math.random() * 50}%`);
            core.style.setProperty('--y', `${28 + Math.random() * 44}%`);
            light('die-core');
        } else light('die-wires');
    }

    function loop() {
        clearTimeout(timer);
        if (!running) return;
        timer = setTimeout(() => {
            if (hero.classList.contains('active-page') && !document.hidden) step();
            loop();
        }, cpu.halted ? END_TIME : PHASE_TIME);
    }

    function setRunning(on) {
        running = on;
        get('cpu-run').textContent = on ? 'PAUSE' : 'RUN';
        loop();
    }

    get('cpu-run').addEventListener('click', () => setRunning(!running));
    get('cpu-step').addEventListener('click', () => { setRunning(false); step(); });
    get('cpu-new').addEventListener('click', () => {
        numbers = numbers.map(() => 1 + Math.floor(Math.random() * 99));
        reset();
        showStart();
        loop();
    });

    reset();
    showStart();
    setRunning(running);
})();
