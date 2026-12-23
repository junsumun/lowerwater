// Pages are swapped in place instead of reloaded, so everything is set up again
// for each page and its window-level listeners are dropped when it leaves.
let page = new AbortController();

document.addEventListener('astro:page-load', () => {
    page = new AbortController();
    const { signal } = page;
    setUpMenu(signal);
    setUpSectionLinks(signal);
    setUpLanguageToggle();
    setUpReveals(signal);
    document.querySelectorAll<HTMLElement>('.property-slider').forEach(setUpSlider);
});

document.addEventListener('astro:before-swap', () => page.abort());

// The entrance animations belong to the first page only. After that the
// page transition does the work, and content must be there from its first frame.
document.addEventListener('astro:after-swap', () => {
    document.documentElement.dataset.navigated = '';
});

const hasNavigated = () => 'navigated' in document.documentElement.dataset;
const scrollBehavior = (): ScrollBehavior =>
    matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth';

function setUpMenu(signal: AbortSignal) {
    const hamburger = document.querySelector<HTMLButtonElement>('.hamburger');
    const overlay = document.querySelector<HTMLElement>('.mobile-menu-overlay');
    if (!hamburger || !overlay) return;

    const setOpen = (open: boolean) => {
        hamburger.setAttribute('aria-expanded', String(open));
        hamburger.setAttribute('aria-label', open ? 'Close menu' : 'Toggle menu');
        overlay.classList.toggle('active', open);
        document.body.classList.toggle('menu-open', open);
    };

    hamburger.addEventListener('click', () => setOpen(hamburger.getAttribute('aria-expanded') !== 'true'));
    overlay.addEventListener('click', event => {
        const target = event.target as Element;
        if (target === overlay || target.closest('a[href^="#"]')) setOpen(false);
    });
    window.addEventListener('resize', () => {
        if (window.innerWidth > 768) setOpen(false);
    }, { signal });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') setOpen(false);
    }, { signal });
}

function setUpSectionLinks(signal: AbortSignal) {
    document.querySelectorAll<HTMLAnchorElement>('a[href^="#"]').forEach(link => {
        link.addEventListener('click', event => {
            const target = document.querySelector<HTMLElement>(link.hash);
            if (!target) return;
            event.preventDefault();
            const navbarHeight = document.querySelector('.navbar')?.getBoundingClientRect().height ?? 0;
            window.scrollTo({ top: Math.max(0, target.offsetTop - navbarHeight), behavior: scrollBehavior() });
        });
    });

    // Mark the menu link for the section being read
    const links = [...document.querySelectorAll<HTMLAnchorElement>('.nav-menu a[href^="#"], .mobile-nav-menu a[href^="#"]')];
    const sections = [...new Set(links.map(link => link.hash))]
        .map(hash => document.querySelector<HTMLElement>(hash))
        .filter(section => section !== null);
    if (!sections.length) return;

    let queued = false;
    const update = () => {
        queued = false;
        const readingLine = window.scrollY + window.innerHeight * 0.4;
        const atBottom = window.scrollY > 0 &&
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const current = atBottom
            ? sections.at(-1)
            : sections.filter(section => section.offsetTop <= readingLine).at(-1) ?? sections[0];

        links.forEach(link => {
            if (link.hash === `#${current?.id}`) link.setAttribute('aria-current', 'true');
            else link.removeAttribute('aria-current');
        });
    };
    const queueUpdate = () => {
        if (queued) return;
        queued = true;
        requestAnimationFrame(update);
    };

    window.addEventListener('scroll', queueUpdate, { passive: true, signal });
    window.addEventListener('resize', queueUpdate, { signal });
    update();
}

function setUpLanguageToggle() {
    const buttons = document.querySelectorAll<HTMLButtonElement>('.lang-btn');
    buttons.forEach(button => {
        button.addEventListener('click', () => {
            buttons.forEach(other => other.classList.toggle('active', other === button));
            document.querySelectorAll('.lang-content').forEach(content => {
                content.classList.toggle('active', content.classList.contains(`lang-${button.dataset.lang}`));
            });
        });
    });
}

// Each block rises in once, the first time it is seen.
// Blocks that arrive together (a row of cards) are staggered left to right.
function setUpReveals(signal: AbortSignal) {
    if (hasNavigated()) return;

    const targets = document.querySelectorAll<HTMLElement>(
        '.portfolio .section-title, .portfolio-property-link, .team .container, .contact .container, .property-facts, .property-tenant-section, .next-property',
    );
    const observer = new IntersectionObserver(entries => {
        entries
            .filter(entry => entry.isIntersecting)
            .forEach((entry, index) => {
                const target = entry.target as HTMLElement;
                target.style.setProperty('--reveal-delay', `${index * 0.08}s`);
                target.classList.add('is-visible');
                observer.unobserve(target);
            });
    }, { rootMargin: '0px 0px -10% 0px' });

    targets.forEach(target => target.classList.add('reveal'));

    // Let the hero lead: start on the first scroll, or once its lines are in place
    let started = false;
    const start = () => {
        if (started || signal.aborted) return;
        started = true;
        targets.forEach(target => observer.observe(target));
    };
    window.addEventListener('scroll', start, { once: true, passive: true, signal });
    setTimeout(start, 1600);
    signal.addEventListener('abort', () => observer.disconnect());
}

// Swipe (or scroll) between photos, with arrows, dots and arrow keys
function setUpSlider(slider: HTMLElement) {
    const track = slider.querySelector<HTMLElement>('.property-slides');
    const slides = [...slider.querySelectorAll<HTMLImageElement>('.property-slide-image')];
    const dots = [...slider.querySelectorAll<HTMLButtonElement>('.property-slider-dot')];
    const prev = slider.querySelector<HTMLButtonElement>('.property-slider-prev');
    const next = slider.querySelector<HTMLButtonElement>('.property-slider-next');
    if (!track || !prev || !next || slides.length < 2) return;

    let current = -1;
    const goTo = (index: number) => {
        const target = Math.min(Math.max(index, 0), slides.length - 1);
        track.scrollTo({ left: target * track.clientWidth, behavior: scrollBehavior() });
    };

    // The scroll position is the single source of truth, however the visitor moved
    const update = () => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index === current) return;
        current = index;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
            if (i === index) dot.setAttribute('aria-current', 'true');
            else dot.removeAttribute('aria-current');
        });
        prev.hidden = index === 0;
        next.hidden = index === slides.length - 1;

        // Load the neighbours ahead of time so a swipe never reveals a blank photo
        [slides[index - 1], slides[index + 1]].forEach(slide => {
            if (slide) slide.loading = 'eager';
        });
    };

    track.addEventListener('scroll', update, { passive: true });
    prev.addEventListener('click', () => goTo(current - 1));
    next.addEventListener('click', () => goTo(current + 1));
    dots.forEach((dot, index) => dot.addEventListener('click', () => goTo(index)));

    track.tabIndex = -1;
    slider.tabIndex = 0;
    slider.addEventListener('keydown', event => {
        if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
        event.preventDefault();
        goTo(current + (event.key === 'ArrowLeft' ? -1 : 1));
    });

    update();
}
