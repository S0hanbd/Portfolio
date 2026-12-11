document.addEventListener('DOMContentLoaded', () => {
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // 1. Dynamically add 'reveal' class to all major cards and sections
    const elementsToReveal = document.querySelectorAll(`
        .bento-card, 
        .section-header-card, 
        .project-bento-card, 
        .exp-bento-card, 
        .edu-bento-card, 
        .award-card, 
        .contact-bento-card,
        .hero-subcard,
        .hero-accent-card,
        .hero-social-card,
        .skill-bento-card
    `);

    elementsToReveal.forEach((el, index) => {
        el.classList.add('reveal');
        // Add a slight stagger delay based on index if they are in the same row/grid
        // For simplicity, we just add the base class.
    });

    // 2. Set up IntersectionObserver
    const revealOptions = {
        threshold: 0, // tall sections never reach a percentage on small screens
        rootMargin: "0px 0px 80px 0px" // start just before the element scrolls into view
    };

    const revealObserver = new IntersectionObserver((entries, observer) => {
        entries.forEach(entry => {
            if (!entry.isIntersecting) {
                return;
            } else {
                entry.target.classList.add('active');
                observer.unobserve(entry.target);
            }
        });
    }, revealOptions);

    // 3. Observe all elements with the 'reveal' class
    const revealElements = document.querySelectorAll('.reveal');
    revealElements.forEach(el => {
        revealObserver.observe(el);
    });

    // 4. Light / Dark Theme Switcher with localStorage persistence
    const initThemeToggle = () => {
        const currentTheme = document.documentElement.getAttribute('data-theme') || 'dark';
        document.documentElement.setAttribute('data-theme', currentTheme);
        document.body.setAttribute('data-theme', currentTheme);

        const toggleBtns = document.querySelectorAll('#theme-toggle-btn, .theme-toggle-btn');
        toggleBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                const activeTheme = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
                document.documentElement.setAttribute('data-theme', activeTheme);
                document.body.setAttribute('data-theme', activeTheme);
                localStorage.setItem('theme', activeTheme);
            });
        });
    };
    initThemeToggle();

    // 4b. Mobile Navigation Drawer Controller
    const initMobileNav = () => {
        const menuBtn = document.getElementById('mobile-menu-btn');
        const drawer = document.getElementById('mobile-nav-drawer');
        if (!menuBtn || !drawer) return;

        const toggleDrawer = (open) => {
            const isOpen = open !== undefined ? open : !drawer.classList.contains('open');
            if (!isOpen && drawer.contains(document.activeElement)) menuBtn.focus();
            drawer.classList.toggle('open', isOpen);
            menuBtn.classList.toggle('active', isOpen);
            menuBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
            drawer.setAttribute('aria-hidden', isOpen ? 'false' : 'true');
            if (isOpen) {
                document.body.classList.add('nav-drawer-open');
            } else {
                document.body.classList.remove('nav-drawer-open');
            }
        };

        menuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            toggleDrawer();
        });

        // Close when clicking links
        const mobileLinks = drawer.querySelectorAll('.mobile-nav-link, .mobile-contact-btn');
        mobileLinks.forEach(link => {
            link.addEventListener('click', () => {
                toggleDrawer(false);
            });
        });

        // Close on click outside
        document.addEventListener('click', (e) => {
            if (drawer.classList.contains('open') && !drawer.contains(e.target) && !menuBtn.contains(e.target)) {
                toggleDrawer(false);
            }
        });

        // Close on Escape key
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape' && drawer.classList.contains('open')) {
                toggleDrawer(false);
            }
        });

        // Close on viewport resize to desktop
        window.addEventListener('resize', () => {
            if (window.innerWidth >= 860 && drawer.classList.contains('open')) {
                toggleDrawer(false);
            }
        });
    };
    initMobileNav();

    // 5. ClickSpark Canvas Port
    // Created on the first click, not at load: allocating a full-screen canvas is the page's first
    // GPU work, and on a cold GPU that blocks the main thread for up to ~2s before the page is usable.
    let canvas = null;
    let ctx = null;
    let sparks = [];

    const resizeCanvas = () => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    };

    const ensureCanvas = () => {
        if (canvas) return;
        canvas = document.createElement('canvas');
        canvas.id = 'click-spark-canvas';
        canvas.style.position = 'fixed';
        canvas.style.top = '0';
        canvas.style.left = '0';
        canvas.style.width = '100vw';
        canvas.style.height = '100vh';
        canvas.style.pointerEvents = 'none';
        canvas.style.zIndex = '9999';
        canvas.style.display = 'none'; // only composited while sparks are flying
        document.body.appendChild(canvas);
        ctx = canvas.getContext('2d');
        window.addEventListener('resize', resizeCanvas);
        resizeCanvas();
    };

    const getSparkColor = () => {
        const isLight = document.documentElement.getAttribute('data-theme') === 'light' || document.body.getAttribute('data-theme') === 'light';
        return isLight ? '#4f46e5' : '#ffffff';
    };

    const sparkSize = 14;
    const sparkRadius = 25;
    const sparkCount = 7;
    const duration = 500;
    const extraScale = 1.0;

    const easeOut = (t) => t * (2 - t);

    let animationId = null;

    const draw = (timestamp) => {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        const currentSparkColor = getSparkColor();

        sparks = sparks.filter(spark => {
            const elapsed = timestamp - spark.startTime;
            if (elapsed >= duration) {
                return false;
            }

            const progress = elapsed / duration;
            const eased = easeOut(progress);

            const distance = eased * sparkRadius * extraScale;
            const lineLength = sparkSize * (1 - eased);

            const x1 = spark.x + distance * Math.cos(spark.angle);
            const y1 = spark.y + distance * Math.sin(spark.angle);
            const x2 = spark.x + (distance + lineLength) * Math.cos(spark.angle);
            const y2 = spark.y + (distance + lineLength) * Math.sin(spark.angle);

            ctx.strokeStyle = currentSparkColor;
            ctx.lineWidth = 2;
            ctx.beginPath();
            ctx.moveTo(x1, y1);
            ctx.lineTo(x2, y2);
            ctx.stroke();

            return true;
        });

        if (sparks.length > 0) {
            animationId = requestAnimationFrame(draw);
        } else {
            animationId = null;
            canvas.style.display = 'none';
        }
    };

    document.addEventListener('click', (e) => {
        // keyboard-triggered clicks report detail 0 and have no pointer position
        if (reduceMotion || e.detail === 0) return;
        ensureCanvas();
        const x = e.clientX;
        const y = e.clientY;
        const now = performance.now();

        const newSparks = Array.from({ length: sparkCount }, (_, i) => ({
            x,
            y,
            angle: (2 * Math.PI * i) / sparkCount,
            startTime: now
        }));

        sparks.push(...newSparks);

        if (!animationId) {
            canvas.style.display = 'block';
            animationId = requestAnimationFrame(draw);
        }
    });

    // 6. GSAP Masonry Layout for Creative Showcase Photos
    function initMasonryGalleries() {
        const galleries = document.querySelectorAll('.gallery-grid');
        if (!galleries.length) return;

        galleries.forEach(gallery => {
            gallery.classList.add('masonry-active');
            const items = Array.from(gallery.querySelectorAll('.gallery-card'));
            if (!items.length) return;

            // Add color overlay to each card if missing
            items.forEach(item => {
                const imgWrapper = item.querySelector('.gallery-img-wrapper');
                if (imgWrapper && !imgWrapper.querySelector('.color-overlay')) {
                    const overlay = document.createElement('div');
                    overlay.className = 'color-overlay';
                    imgWrapper.appendChild(overlay);
                }
            });

            let hasMounted = false;

            const layout = () => {
                const width = gallery.getBoundingClientRect().width;
                if (!width) return;

                // Responsive columns matching Masonry hook: 1500px -> 5, 1000px -> 4, 600px -> 3, 400px -> 2, else 1
                let columns = 1;
                if (width >= 1500) columns = 5;
                else if (width >= 1000) columns = 4;
                else if (width >= 600) columns = 3;
                else if (width >= 400) columns = 2;
                else columns = 1;

                const columnWidth = width / columns;
                const colHeights = new Array(columns).fill(0);

                items.forEach((item, index) => {
                    const col = colHeights.indexOf(Math.min(...colHeights));
                    const x = columnWidth * col;
                    const y = colHeights[col];

                    const img = item.querySelector('img');
                    let itemHeight = columnWidth * 0.85; // default fallback
                    if (img && img.getAttribute('width')) {
                        itemHeight = (img.getAttribute('height') / img.getAttribute('width')) * columnWidth;
                    }

                    colHeights[col] += itemHeight;

                    const animationProps = {
                        x: x,
                        y: y,
                        width: columnWidth,
                        height: itemHeight
                    };

                    if (typeof gsap !== 'undefined' && !reduceMotion) {
                        if (!hasMounted) {
                            gsap.set(item, { ...animationProps, opacity: 1 });
                        } else {
                            gsap.to(item, {
                                ...animationProps,
                                duration: 0.6,
                                ease: 'power3.out',
                                overwrite: 'auto'
                            });
                        }
                    } else {
                        item.style.transform = `translate(${x}px, ${y}px)`;
                        item.style.width = `${columnWidth}px`;
                        item.style.height = `${itemHeight}px`;
                        item.style.opacity = '1';
                    }

                    // Hover interactions matching React props: scaleOnHover=true, hoverScale=0.95
                    if (!reduceMotion && !item.dataset.hasHoverEvents) {
                        item.dataset.hasHoverEvents = 'true';
                        item.addEventListener('mouseenter', () => {
                            if (typeof gsap !== 'undefined') {
                                gsap.to(item, {
                                    scale: 0.95,
                                    duration: 0.3,
                                    ease: 'power2.out'
                                });
                            }
                        });
                        item.addEventListener('mouseleave', () => {
                            if (typeof gsap !== 'undefined') {
                                gsap.to(item, {
                                    scale: 1.0,
                                    duration: 0.3,
                                    ease: 'power2.out'
                                });
                            }
                        });
                    }
                });

                const maxHeight = Math.max(...colHeights);
                gallery.style.height = `${maxHeight}px`;
                hasMounted = true;
            };

            layout();

            if (typeof gsap !== 'undefined' && !reduceMotion) {
                const flyIn = new IntersectionObserver(([entry]) => {
                    if (!entry.isIntersecting) return;
                    flyIn.disconnect();
                    gsap.from(items, { opacity: 0, y: '+=80', duration: 0.5, ease: 'power3.out', stagger: 0.03 });
                }, { rootMargin: '0px 0px 60px 0px' });
                flyIn.observe(gallery);
            }

            // Relayout only when the width changes: phones fire resize while scrolling
            let lastWidth = gallery.getBoundingClientRect().width;
            window.addEventListener('resize', () => {
                const width = gallery.getBoundingClientRect().width;
                if (width === lastWidth) return;
                lastWidth = width;
                layout();
            });
        });
    }

    initMasonryGalleries();
    // GSAP is not used with reduced motion, so stop its frame ticker
    if (reduceMotion && typeof gsap !== 'undefined') gsap.ticker.sleep();

    // 7. Lightbox Modal Controller (Consolidated for Certificate & Gallery Previews)
    const modal = document.getElementById('lightbox');
    if (modal) {
        const modalImg = document.getElementById('lightbox-img');
        const captionText = document.getElementById('lightbox-caption');
        const closeBtn = modal.querySelector('.lightbox-close');
        let opener = null;

        const open = (trigger) => {
            const img = trigger.querySelector('img');
            const caption = trigger.dataset.caption || img.alt;
            opener = trigger;
            modalImg.src = img.currentSrc || img.src;
            modalImg.alt = caption;
            captionText.textContent = caption;
            modal.classList.add('active');
            document.body.style.overflow = 'hidden';
            closeBtn.focus();
        };

        const close = () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            if (opener) opener.focus({ preventScroll: true });
        };

        document.querySelectorAll('.lightbox-trigger').forEach(trigger => {
            trigger.addEventListener('click', () => open(trigger));
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal || e.target === closeBtn) close();
        });

        document.addEventListener('keydown', (e) => {
            if (!modal.classList.contains('active')) return;
            if (e.key === 'Escape') close();
            // the close button is the only control, so Tab stays on it
            if (e.key === 'Tab') {
                e.preventDefault();
                closeBtn.focus();
            }
        });
    }

    // 8. Copy email button
    const copyBtn = document.getElementById('copy-email');
    if (copyBtn) {
        const status = document.getElementById('copy-status');
        let timer = null;
        copyBtn.addEventListener('click', async () => {
            const email = copyBtn.dataset.email;
            clearTimeout(timer);
            try {
                await navigator.clipboard.writeText(email);
                status.textContent = 'Copied';
                timer = setTimeout(() => { status.textContent = ''; }, 3000);
            } catch {
                status.textContent = `Copy failed. The address is ${email}`;
            }
        });
    }
});


