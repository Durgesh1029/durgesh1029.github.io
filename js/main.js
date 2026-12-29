/* ===================================================================
   DURGESH DONGRE — Hardware & Electrical Engineering Portfolio
   3D Book Page Turn Engine & Moving Digital Circuit Signals Background
   =================================================================== */

document.addEventListener('DOMContentLoaded', () => {
    // Current Year
    const yearEl = document.getElementById('current-year');
    if (yearEl) yearEl.textContent = new Date().getFullYear();

    /* ===================================================================
       1. MOVING DIGITAL SIGNALS & CIRCUITS BACKGROUND CANVAS
       =================================================================== */
    const canvas = document.getElementById('particles-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = (canvas.width = window.innerWidth);
        let height = (canvas.height = window.innerHeight);

        const numSignals = 14;
        const signals = [];
        const bits = [];
        const numBits = 28;

        const gateSymbols = ['D-FF', 'CLK', 'AND', 'OR', 'XOR', 'Q', "Q'", 'VCC', 'GND', '1', '0'];
        const brightColors = ['#0284c7', '#7c3aed', '#db2777', '#059669', '#d97706'];

        // Signal Bus Wire Tracks
        class DigitalSignalWire {
            constructor(yPos) {
                this.y = yPos;
                this.speed = Math.random() * 1.5 + 0.8;
                this.x = Math.random() * width;
                this.color = brightColors[Math.floor(Math.random() * brightColors.length)];
            }
            update() {
                this.x += this.speed;
                if (this.x > width + 250) {
                    this.x = -250;
                    this.y = Math.random() * height;
                }
            }
            draw() {
                ctx.beginPath();
                ctx.strokeStyle = this.color;
                ctx.lineWidth = 2.2;
                ctx.globalAlpha = 0.4;

                let startX = this.x;
                const highY = this.y - 12;
                const lowY = this.y + 12;

                ctx.moveTo(startX, lowY);
                for (let i = 0; i < 7; i++) {
                    ctx.lineTo(startX + 15, lowY);
                    ctx.lineTo(startX + 15, highY);
                    ctx.lineTo(startX + 35, highY);
                    ctx.lineTo(startX + 35, lowY);
                    startX += 35;
                }
                ctx.shadowBlur = 10;
                ctx.shadowColor = this.color;
                ctx.stroke();
                ctx.globalAlpha = 1.0;
            }
        }

        // Logic Bits (0 and 1) & Gate Symbols Moving along Circuit Lines
        class MovingBit {
            constructor() {
                this.reset();
            }
            reset() {
                this.x = Math.random() * width;
                this.y = Math.random() * height;
                this.vx = (Math.random() - 0.5) * 1.4;
                this.vy = (Math.random() - 0.5) * 1.4;
                this.val = Math.random() > 0.5 ? '1' : '0';
                this.symbol = Math.random() > 0.7 ? gateSymbols[Math.floor(Math.random() * gateSymbols.length)] : this.val;
                this.color = brightColors[Math.floor(Math.random() * brightColors.length)];
                this.alpha = Math.random() * 0.4 + 0.35;
                this.size = this.symbol.length > 1 ? 12 : 15;
            }
            update() {
                this.x += this.vx;
                this.y += this.vy;
                if (this.x < 0 || this.x > width || this.y < 0 || this.y > height) {
                    this.reset();
                }
            }
            draw() {
                ctx.font = `700 ${this.size}px "JetBrains Mono", monospace`;
                ctx.fillStyle = this.color;
                ctx.globalAlpha = this.alpha;
                ctx.shadowBlur = 8;
                ctx.shadowColor = this.color;
                ctx.fillText(this.symbol, this.x, this.y);
                ctx.globalAlpha = 1.0;
            }
        }

        for (let i = 0; i < numSignals; i++) {
            signals.push(new DigitalSignalWire((i + 1) * (height / (numSignals + 1))));
        }
        for (let i = 0; i < numBits; i++) {
            bits.push(new MovingBit());
        }

        function animateCanvas() {
            ctx.clearRect(0, 0, width, height);

            signals.forEach(sig => {
                sig.update();
                sig.draw();
            });

            bits.forEach(b => {
                b.update();
                b.draw();
            });

            requestAnimationFrame(animateCanvas);
        }

        animateCanvas();

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
        });
    }

    /* ===================================================================
       2. 3D BOOK PAGE TURN ENGINE
       Every .book-page section is one page, in the order it stands in
       index.html. The address decides which page is open: #projects opens
       Projects. Links, buttons, keys and the mouse wheel only change the
       address, and the page follows. This is also what makes the browser's
       Back button work.
       =================================================================== */
    const FLIP_TIME = 600; // ms, same as the page-turn animations in style.css

    const pages = Array.from(document.querySelectorAll('.book-page'));
    const navLinks = document.querySelectorAll('.nav-link, .mobile-link');
    const pageNumDisplay = document.getElementById('page-num-display');
    const pageTitleDisplay = document.getElementById('page-title-display');
    const prevBtn = document.getElementById('prev-page-btn');
    const nextBtn = document.getElementById('next-page-btn');

    let currentPage = 0; // position in the pages list, so Home is 0
    let isFlipping = false;

    // The element the address names: a page, or something inside a page (#certifications)
    const elementInAddress = () => document.getElementById(window.location.hash.slice(1));

    // Which page the address names. No name means Home, an unknown name gives -1.
    function pageInAddress() {
        if (!window.location.hash.slice(1)) return 0;
        const target = elementInAddress();
        return target ? pages.findIndex(page => page.contains(target)) : -1;
    }

    function goToPage(index) {
        if (isFlipping || !pages[index]) return;
        window.location.hash = pages[index].id;
    }

    function openPageInAddress() {
        const index = pageInAddress();
        if (isFlipping || index === -1 || index === currentPage) return;
        flipTo(index);
    }

    function showPageInfo(index) {
        const page = pages[index];
        if (pageNumDisplay) pageNumDisplay.textContent = `${index + 1} / ${pages.length}`;
        if (pageTitleDisplay) pageTitleDisplay.textContent = page.getAttribute('data-title') || '';
        navLinks.forEach(link => link.classList.toggle('active', link.hash === `#${page.id}`));
    }

    function flipTo(index) {
        const oldPage = pages[currentPage];
        const newPage = pages[index];
        const isNext = index > currentPage;

        isFlipping = true;
        closeModal();
        showPageInfo(index);

        // If the visitor has scrolled down, note what is in the middle of the screen
        const inView = window.scrollY > 0 && document
            .elementsFromPoint(window.innerWidth * 0.3, window.innerHeight / 2)
            .find(el => oldPage.contains(el));
        const inViewTop = inView ? inView.getBoundingClientRect().top : 0;

        oldPage.classList.add(isNext ? 'page-turn-out-left' : 'page-turn-out-right');
        newPage.classList.add(isNext ? 'page-turn-in-right' : 'page-turn-in-left', 'active-page');

        // The new page opens at its top. Move the old page up by the same distance,
        // so the part the visitor was reading is the part that turns away.
        window.scrollTo({ top: 0, behavior: 'instant' });
        if (inView) {
            const shift = Math.min(0, inViewTop - inView.getBoundingClientRect().top);
            oldPage.style.setProperty('--page-shift', `${shift}px`);
        }

        setTimeout(() => {
            oldPage.classList.remove('active-page', 'page-turn-out-left', 'page-turn-out-right');
            oldPage.style.removeProperty('--page-shift');
            newPage.classList.remove('page-turn-in-right', 'page-turn-in-left');
            currentPage = index;
            isFlipping = false;
            runStatCounters();
            const target = elementInAddress();
            if (target && target !== newPage && newPage.contains(target)) target.scrollIntoView({ behavior: 'instant' });
            openPageInAddress(); // the address may have changed again during the flip
        }, FLIP_TIME);
    }

    window.addEventListener('hashchange', openPageInAddress);

    if (prevBtn) prevBtn.addEventListener('click', () => goToPage(currentPage - 1));
    if (nextBtn) nextBtn.addEventListener('click', () => goToPage(currentPage + 1));

    function isViewerOpen() {
        const diagramModal = document.getElementById('diagram-modal');
        return Boolean(diagramModal && diagramModal.classList.contains('open'));
    }

    // direction 1: is the page scrolled to its bottom?  direction -1: is it at its top?
    function isAtEdge(direction) {
        return direction > 0
            ? window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
            : window.scrollY <= 2;
    }

    document.addEventListener('keydown', (e) => {
        if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return; // Alt + Left is the browser's Back
        if (isViewerOpen()) return;

        if (e.key === 'ArrowRight') {
            goToPage(currentPage + 1);
        } else if (e.key === 'ArrowLeft') {
            goToPage(currentPage - 1);
        } else if (e.key === 'PageDown' && !e.repeat && isAtEdge(1)) {
            goToPage(currentPage + 1);
        } else if (e.key === 'PageUp' && !e.repeat && isAtEdge(-1)) {
            goToPage(currentPage - 1);
        }
    });

    /* Mouse wheel / touchpad: the page scrolls normally. It flips only when a
       new scroll starts while the page is already at its bottom (or its top). */
    const NEW_SCROLL_PAUSE = 250; // ms without wheel events, then the next one is a new scroll
    const FLIP_DISTANCE = 40;     // px past the edge that turn the page (one mouse notch is about 100)
    const SETTLE_TIME = 1500;     // ms after a flip in which the rest of the same scroll is ignored
    let wheelScroll = { direction: 0, lastTime: 0, fromEdge: false, distance: 0, ignoreUntil: 0 };

    window.addEventListener('wheel', (e) => {
        if (isViewerOpen() || e.ctrlKey || e.target.closest('input, textarea, select')) return;
        const direction = Math.sign(e.deltaY);
        if (!direction || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

        const now = e.timeStamp; // when the wheel really moved, even if the page is busy
        if (direction !== wheelScroll.direction || now - wheelScroll.lastTime > NEW_SCROLL_PAUSE) {
            wheelScroll = { direction, lastTime: now, fromEdge: isAtEdge(direction), distance: 0, ignoreUntil: 0 };
        }
        wheelScroll.lastTime = now;

        // A touchpad keeps sending events after the page has turned. They must not move the new page.
        if (isFlipping || now < wheelScroll.ignoreUntil) {
            if (e.cancelable) e.preventDefault();
            return;
        }

        const nextPage = currentPage + direction;
        if (!wheelScroll.fromEdge || !pages[nextPage]) return; // normal scrolling

        if (e.cancelable) e.preventDefault();
        const pxPerUnit = [1, 16, window.innerHeight][e.deltaMode]; // the browser counts in px, lines or screens
        wheelScroll.distance += Math.abs(e.deltaY) * pxPerUnit;
        if (wheelScroll.distance >= FLIP_DISTANCE) {
            wheelScroll.fromEdge = false;
            wheelScroll.ignoreUntil = now + SETTLE_TIME;
            goToPage(nextPage);
        }
    }, { passive: false });

    /* Stat numbers count up the first time Home is open (projects, EDA tools, certificates) */
    let statsCounted = false;
    function runStatCounters() {
        if (statsCounted || pages[currentPage].id !== 'hero') return;
        statsCounted = true;

        const statElements = document.querySelectorAll('.stat-number');
        statElements.forEach(el => {
            const countTarget = document.querySelectorAll(el.dataset.count).length;
            if (!countTarget) return;

            let currentVal = 0;
            const step = Math.max(1, Math.ceil(countTarget / 20));
            const interval = setInterval(() => {
                currentVal += step;
                if (currentVal >= countTarget) {
                    currentVal = countTarget;
                    clearInterval(interval);
                }
                el.textContent = currentVal;
            }, 45);
        });
    }

    /* Open the first page. Every page opens at its top, also after Back and Reload. */
    window.history.scrollRestoration = 'manual';
    pages.forEach((page, i) => {
        const tag = page.querySelector('.section-tag');
        if (tag) tag.textContent = `// PAGE ${String(i + 1).padStart(2, '0')}`;
    });
    currentPage = Math.max(0, pageInAddress());
    pages.forEach((page, i) => page.classList.toggle('active-page', i === currentPage));
    showPageInfo(currentPage);
    runStatCounters();

    /* ===================================================================
       3. TYPEWRITER EFFECT IN HERO
       =================================================================== */
    const heroSubtitle = document.getElementById('hero-subtitle');
    if (heroSubtitle) {
        const phrases = [
            'DIGITAL VLSI @ IIT KANPUR',
            'RTL DESIGN, VERIFICATION & DFT',
            'FEDERATED CONTINUAL LEARNING FOR VISION',
            'EXPLORING: NEURAL NETWORKS ON FPGA',
            'EXPLORING: NEUROMORPHIC HARDWARE',
            'LEARNING: QUANTUM COMPUTING'
        ];
        let phraseIdx = 0;
        let charIdx = 0;
        let isDeleting = false;

        function typeLoop() {
            const currentPhrase = phrases[phraseIdx];
            if (isDeleting) {
                heroSubtitle.textContent = currentPhrase.substring(0, charIdx - 1);
                charIdx--;
            } else {
                heroSubtitle.textContent = currentPhrase.substring(0, charIdx + 1);
                charIdx++;
            }

            let typeSpeed = isDeleting ? 35 : 75;

            if (!isDeleting && charIdx === currentPhrase.length) {
                typeSpeed = 2200;
                isDeleting = true;
            } else if (isDeleting && charIdx === 0) {
                isDeleting = false;
                phraseIdx = (phraseIdx + 1) % phrases.length;
                typeSpeed = 400;
            }

            setTimeout(typeLoop, typeSpeed);
        }
        typeLoop();
    }

    /* ===================================================================
       4. INTERACTIVE DIAGRAM LIGHTBOX MODAL
       =================================================================== */
    const diagramModal = document.getElementById('diagram-modal');
    const modalImg = document.getElementById('modal-img');
    const modalTitle = document.getElementById('modal-title');
    const modalDesc = document.getElementById('modal-desc');
    const modalClose = document.getElementById('modal-close');
    const modalCloseBtn = document.getElementById('modal-close-btn');
    const modalBackdrop = document.getElementById('modal-backdrop');

    const modalThumbs = document.getElementById('modal-thumbs');

    // Several pictures for one project: a row of small pictures under the big one
    function showThumbs(gallery) {
        modalThumbs.replaceChildren();
        gallery.forEach(([src, caption], i) => {
            const thumb = document.createElement('button');
            thumb.type = 'button';
            thumb.className = 'modal-thumb';
            thumb.setAttribute('aria-label', caption);
            thumb.setAttribute('aria-pressed', String(i === 0));
            thumb.innerHTML = `<img src="${src}" alt="">`;
            thumb.addEventListener('click', () => {
                modalImg.src = src;
                modalImg.alt = caption;
                modalDesc.textContent = caption;
                [...modalThumbs.children].forEach(t => t.setAttribute('aria-pressed', String(t === thumb)));
            });
            modalThumbs.append(thumb);
        });
    }

    function openModal(imgSrc, titleText, descText, gallery = []) {
        if (!diagramModal) return;
        showThumbs(gallery);
        modalImg.alt = descText || 'Diagram Detail';
        modalImg.src = imgSrc;
        modalTitle.textContent = titleText || 'Architecture Schematic';
        modalDesc.textContent = descText || 'Detailed hardware implementation schematic and timing layout.';
        diagramModal.classList.add('open');
        diagramModal.setAttribute('aria-hidden', 'false');
    }

    function closeModal() {
        if (!diagramModal) return;
        diagramModal.classList.remove('open');
        diagramModal.setAttribute('aria-hidden', 'true');
    }

    document.querySelectorAll('.diagram-preview-box').forEach(box => {
        box.addEventListener('click', () => {
            const imgSrc = box.getAttribute('data-diagram');
            const titleText = box.getAttribute('data-title');
            const descText = box.getAttribute('data-desc');
            const gallery = (box.dataset.gallery || '').split(';').filter(Boolean).map(item => item.split('|'));
            if (imgSrc) openModal(imgSrc, titleText, descText, gallery);
        });
    });

    if (modalClose) modalClose.addEventListener('click', closeModal);
    if (modalCloseBtn) modalCloseBtn.addEventListener('click', closeModal);
    if (modalBackdrop) modalBackdrop.addEventListener('click', closeModal);

    /* ===================================================================
       5. PROJECT FILTER SYSTEM
       =================================================================== */
    const filterBtns = document.querySelectorAll('.filter-btn');
    const projectCards = document.querySelectorAll('.project-card');

    filterBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            filterBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');

            const filter = btn.getAttribute('data-filter');

            projectCards.forEach(card => {
                const categories = card.getAttribute('data-category');
                if (filter === 'all' || categories.includes(filter)) {
                    card.style.display = ''; // back to the card's own layout in style.css
                } else {
                    card.style.display = 'none';
                }
            });
        });
    });

    /* ===================================================================
       6. LIVE INTERACTIVE WIDGET SIMULATORS
       =================================================================== */
    let counterVal = 5;
    const bit2 = document.getElementById('c-bit2');
    const bit1 = document.getElementById('c-bit1');
    const bit0 = document.getElementById('c-bit0');
    const decVal = document.getElementById('c-dec');

    if (bit2 && bit1 && bit0 && decVal) {
        setInterval(() => {
            counterVal = (counterVal + 1) % 8;
            bit2.textContent = (counterVal >> 2) & 1;
            bit1.textContent = (counterVal >> 1) & 1;
            bit0.textContent = counterVal & 1;
            decVal.textContent = counterVal;
        }, 1500);
    }

    const vinVal = document.getElementById('vin-val');
    const voutVal = document.getElementById('vout-val');
    let vtcState = true;

    if (vinVal && voutVal) {
        setInterval(() => {
            vtcState = !vtcState;
            vinVal.textContent = vtcState ? '0.0V (LOW)' : '1.2V (HIGH)';
            voutVal.textContent = vtcState ? '1.2V (HIGH)' : '0.0V (LOW)';
        }, 2500);
    }



    /* ===================================================================
       8. MOBILE NAV TOGGLE
       =================================================================== */
    const navHamburger = document.getElementById('nav-hamburger');
    const mobileMenu = document.getElementById('mobile-menu');

    if (navHamburger && mobileMenu) {
        navHamburger.addEventListener('click', () => {
            mobileMenu.classList.toggle('open');
        });

        document.querySelectorAll('.mobile-link').forEach(link => {
            link.addEventListener('click', () => {
                mobileMenu.classList.remove('open');
            });
        });
    }
});
