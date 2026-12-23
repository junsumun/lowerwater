// Mobile menu toggle
const hamburger = document.querySelector('.hamburger');
const mobileMenuOverlay = document.querySelector('.mobile-menu-overlay');
const mobileNavLinks = document.querySelectorAll('.mobile-nav-menu a');

function toggleMenu() {
    const isOpen = hamburger.getAttribute('aria-expanded') === 'true';
    hamburger.setAttribute('aria-expanded', !isOpen);
    hamburger.setAttribute('aria-label', isOpen ? 'Toggle menu' : 'Close menu');
    mobileMenuOverlay.classList.toggle('active');
    document.body.classList.toggle('menu-open');
}

function closeMenu() {
    hamburger.setAttribute('aria-expanded', 'false');
    hamburger.setAttribute('aria-label', 'Toggle menu');
    mobileMenuOverlay.classList.remove('active');
    document.body.classList.remove('menu-open');
}

if (hamburger) {
    hamburger.addEventListener('click', toggleMenu);
}

// Close menu when clicking on a link
mobileNavLinks.forEach(link => {
    link.addEventListener('click', () => {
        closeMenu();
    });
});

// Close menu when clicking outside (on overlay background)
mobileMenuOverlay.addEventListener('click', (e) => {
    if (e.target === mobileMenuOverlay) {
        closeMenu();
    }
});

// Close menu on window resize (if resizing to desktop)
window.addEventListener('resize', () => {
    if (window.innerWidth > 768) {
        closeMenu();
    }
});

// Close menu on escape key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && mobileMenuOverlay.classList.contains('active')) {
        closeMenu();
    }
});

// Smooth scrolling for navigation links
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            const navbarHeight = document.querySelector('.navbar')?.getBoundingClientRect().height ?? 0;
            const offsetTop = target.offsetTop - navbarHeight;
            window.scrollTo({
                top: Math.max(0, offsetTop),
                behavior: 'smooth'
            });
        }
    });
});

// Current section: mark the menu link for the section being read
const sectionLinks = [...document.querySelectorAll('.nav-menu a[href^="#"], .mobile-nav-menu a[href^="#"]')];

if (sectionLinks.length) {
    const sections = [...new Set(sectionLinks.map(link => link.getAttribute('href')))]
        .map(hash => document.querySelector(hash))
        .filter(Boolean);
    let updateQueued = false;

    const updateCurrentSection = () => {
        updateQueued = false;
        const readingLine = window.scrollY + window.innerHeight * 0.4;
        const atBottom = window.scrollY > 0 &&
            window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
        const current = atBottom
            ? sections[sections.length - 1]
            : sections.filter(section => section.offsetTop <= readingLine).pop() ?? sections[0];

        sectionLinks.forEach(link => {
            if (link.getAttribute('href') === `#${current.id}`) {
                link.setAttribute('aria-current', 'true');
            } else {
                link.removeAttribute('aria-current');
            }
        });
    };

    const queueUpdate = () => {
        if (updateQueued) return;
        updateQueued = true;
        requestAnimationFrame(updateCurrentSection);
    };

    window.addEventListener('scroll', queueUpdate, { passive: true });
    window.addEventListener('resize', queueUpdate);
    updateCurrentSection();
}

// Language toggle functionality
const langButtons = document.querySelectorAll('.lang-btn');
const langContents = document.querySelectorAll('.lang-content');

langButtons.forEach(button => {
    button.addEventListener('click', () => {
        const selectedLang = button.getAttribute('data-lang');
        
        // Update button states
        langButtons.forEach(btn => {
            btn.classList.remove('active');
        });
        button.classList.add('active');
        
        // Show/hide content based on selected language
        langContents.forEach(content => {
            content.classList.toggle('active', content.classList.contains(`lang-${selectedLang}`));
        });
    });
});

// Scroll reveal: each block rises in once, the first time it is seen.
// Blocks that arrive together (a row of cards) are staggered left to right.
if ('IntersectionObserver' in window) {
    const revealTargets = document.querySelectorAll(
        '.portfolio .section-title, .portfolio-property-link, .team .container, .contact .container, .property-facts, .property-tenant-section, .next-property'
    );

    const revealObserver = new IntersectionObserver((entries) => {
        entries
            .filter(entry => entry.isIntersecting)
            .forEach((entry, index) => {
                entry.target.style.setProperty('--reveal-delay', `${index * 0.08}s`);
                entry.target.classList.add('is-visible');
                revealObserver.unobserve(entry.target);
            });
    }, { rootMargin: '0px 0px -10% 0px' });

    revealTargets.forEach(target => target.classList.add('reveal'));

    // Let the hero lead: start on the first scroll, or once its lines are in place
    let revealStarted = false;
    const startReveals = () => {
        if (revealStarted) return;
        revealStarted = true;
        revealTargets.forEach(target => revealObserver.observe(target));
    };

    window.addEventListener('scroll', startReveals, { once: true, passive: true });
    setTimeout(startReveals, 1600);
}

// Tenant slider functionality
document.querySelectorAll('.tenant-slider').forEach(slider => {
    const slides = slider.querySelectorAll('.tenant-image');
    const prevBtn = slider.querySelector('.slider-prev');
    const nextBtn = slider.querySelector('.slider-next');
    
    if (slides.length <= 1) {
        // Hide buttons if only one image
        if (prevBtn) prevBtn.style.display = 'none';
        if (nextBtn) nextBtn.style.display = 'none';
        return;
    }
    
    let currentIndex = 0;
    
    function showSlide(index) {
        slides.forEach((slide, i) => {
            if (i === index) {
                slide.classList.add('active');
            } else {
                slide.classList.remove('active');
            }
        });
        
        // Update button states
        if (prevBtn) {
            prevBtn.disabled = index === 0;
        }
        if (nextBtn) {
            nextBtn.disabled = index === slides.length - 1;
        }
    }
    
    function nextSlide(e) {
        if (e) e.stopPropagation();
        if (currentIndex < slides.length - 1) {
            currentIndex++;
            showSlide(currentIndex);
        }
    }
    
    function prevSlide(e) {
        if (e) e.stopPropagation();
        if (currentIndex > 0) {
            currentIndex--;
            showSlide(currentIndex);
        }
    }
    
    if (nextBtn) {
        nextBtn.addEventListener('click', nextSlide);
    }
    
    if (prevBtn) {
        prevBtn.addEventListener('click', prevSlide);
    }
    
    // Keyboard navigation for slider
    slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            prevSlide();
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            nextSlide();
        }
    });
    
    // Initialize
    showSlide(0);
});

// Property slider: swipe (or scroll) between photos, with arrows, dots and arrow keys
document.querySelectorAll('.property-slider').forEach(slider => {
    const track = slider.querySelector('.property-slides');
    const slides = [...slider.querySelectorAll('.property-slide-image')];
    const prevBtn = slider.querySelector('.property-slider-prev');
    const nextBtn = slider.querySelector('.property-slider-next');
    const dotsContainer = slider.querySelector('.property-slider-dots');

    if (slides.length <= 1) {
        // A single photo needs no controls
        [prevBtn, nextBtn, dotsContainer].forEach(control => {
            if (control) control.style.display = 'none';
        });
        return;
    }

    let currentIndex = -1;

    const goTo = (index) => {
        const target = Math.min(Math.max(index, 0), slides.length - 1);
        const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        track.scrollTo({
            left: target * track.clientWidth,
            behavior: reduceMotion ? 'instant' : 'smooth'
        });
    };

    const dots = slides.map((_, index) => {
        const dot = document.createElement('button');
        dot.classList.add('property-slider-dot');
        dot.setAttribute('aria-label', `Go to photo ${index + 1} of ${slides.length}`);
        dot.addEventListener('click', () => goTo(index));
        dotsContainer?.appendChild(dot);
        return dot;
    });

    // The scroll position is the single source of truth, however the visitor moved
    const update = () => {
        const index = Math.round(track.scrollLeft / track.clientWidth);
        if (index === currentIndex) return;
        currentIndex = index;

        dots.forEach((dot, i) => {
            dot.classList.toggle('active', i === index);
            if (i === index) {
                dot.setAttribute('aria-current', 'true');
            } else {
                dot.removeAttribute('aria-current');
            }
        });
        if (prevBtn) prevBtn.style.display = index === 0 ? 'none' : 'flex';
        if (nextBtn) nextBtn.style.display = index === slides.length - 1 ? 'none' : 'flex';

        // Load the neighbours ahead of time so a swipe never reveals a blank photo
        [slides[index - 1], slides[index + 1]].forEach(slide => {
            if (slide) slide.loading = 'eager';
        });
    };

    track.addEventListener('scroll', update, { passive: true });
    prevBtn?.addEventListener('click', () => goTo(currentIndex - 1));
    nextBtn?.addEventListener('click', () => goTo(currentIndex + 1));

    track.setAttribute('tabindex', '-1');
    slider.setAttribute('tabindex', '0');
    slider.addEventListener('keydown', (e) => {
        if (e.key === 'ArrowLeft') {
            e.preventDefault();
            goTo(currentIndex - 1);
        } else if (e.key === 'ArrowRight') {
            e.preventDefault();
            goTo(currentIndex + 1);
        }
    });

    update();
});
