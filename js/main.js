/**
 * WoW 3.3.5a Guides - Main JavaScript
 * Handles navigation, mobile menu, and interactive elements
 */

(function() {
    'use strict';

    // DOM Elements
    const navToggle = document.querySelector('.nav-toggle');
    const navMenu = document.querySelector('.nav-menu');
    const dropdownParents = document.querySelectorAll('.has-dropdown');
    const header = document.querySelector('.site-header');

    // Mobile Navigation Toggle
    function initMobileNav() {
        if (!navToggle || !navMenu) return;

        navToggle.addEventListener('click', function() {
            const isExpanded = this.getAttribute('aria-expanded') === 'true';
            this.setAttribute('aria-expanded', !isExpanded);
            navMenu.classList.toggle('active');
            document.body.style.overflow = isExpanded ? '' : 'hidden';
        });

        // Close menu when clicking a link (mobile)
        navMenu.querySelectorAll('.nav-link:not(.has-dropdown > .nav-link)').forEach(link => {
            link.addEventListener('click', () => {
                navToggle.setAttribute('aria-expanded', 'false');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            });
        });

        // Close menu when clicking outside
        document.addEventListener('click', function(e) {
            if (!navToggle.contains(e.target) && !navMenu.contains(e.target)) {
                navToggle.setAttribute('aria-expanded', 'false');
                navMenu.classList.remove('active');
                document.body.style.overflow = '';
            }
        });

        // Handle dropdown toggles on mobile
        dropdownParents.forEach(parent => {
            const link = parent.querySelector('.nav-link');
            if (link) {
                link.addEventListener('click', function(e) {
                    if (window.innerWidth <= 768) {
                        e.preventDefault();
                        parent.classList.toggle('active');
                    }
                });
            }
        });
    }

    // Header scroll effect
    function initHeaderScroll() {
        if (!header) return;

        let lastScroll = 0;
        const scrollThreshold = 50;

        window.addEventListener('scroll', function() {
            const currentScroll = window.pageYOffset;

            if (currentScroll > scrollThreshold) {
                header.classList.add('scrolled');
            } else {
                header.classList.remove('scrolled');
            }

            // Hide/show header on scroll (optional)
            // if (currentScroll > lastScroll && currentScroll > 200) {
            //     header.style.transform = 'translateY(-100%)';
            // } else {
            //     header.style.transform = 'translateY(0)';
            // }

            lastScroll = currentScroll;
        }, { passive: true });
    }

    // Smooth scroll for anchor links
    function initSmoothScroll() {
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function(e) {
                const targetId = this.getAttribute('href');
                if (targetId === '#') return;

                const target = document.querySelector(targetId);
                if (target) {
                    e.preventDefault();
                    const headerHeight = header?.offsetHeight || 0;
                    const targetPosition = target.getBoundingClientRect().top + window.pageYOffset - headerHeight;

                    window.scrollTo({
                        top: targetPosition,
                        behavior: 'smooth'
                    });

                    // Update URL without scrolling
                    history.pushState(null, null, targetId);
                }
            });
        });
    }

    // Add active state to current page in navigation
    function initActiveNav() {
        const currentPath = window.location.pathname;
        const navLinks = document.querySelectorAll('.nav-link, .dropdown a');

        navLinks.forEach(link => {
            const href = link.getAttribute('href');
            if (href && currentPath.includes(href.replace('index.html', ''))) {
                link.classList.add('active');

                // Also mark parent dropdown
                const parentDropdown = link.closest('.has-dropdown');
                if (parentDropdown) {
                    const parentLink = parentDropdown.querySelector(':scope > .nav-link');
                    if (parentLink) parentLink.classList.add('active');
                }
            }
        });
    }

    // Intersection Observer for scroll animations
    function initScrollAnimations() {
        const animatedElements = document.querySelectorAll(
            '.feature-card, .quick-card, .patch-card, .hero-content > *'
        );

        if (!animatedElements.length) return;

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.style.opacity = '1';
                    entry.target.style.transform = 'translateY(0)';
                    observer.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        animatedElements.forEach(el => {
            el.style.opacity = '0';
            el.style.transform = 'translateY(20px)';
            el.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
            observer.observe(el);
        });
    }

    // Keyboard navigation for dropdowns
    function initKeyboardNav() {
        dropdownParents.forEach(parent => {
            const link = parent.querySelector('.nav-link');
            const dropdown = parent.querySelector('.dropdown');

            if (!link || !dropdown) return;

            // Enter/Space to open dropdown
            link.addEventListener('keydown', function(e) {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    parent.classList.toggle('active');
                    dropdown.querySelector('a')?.focus();
                }
            });

            // Escape to close dropdown
            dropdown.addEventListener('keydown', function(e) {
                if (e.key === 'Escape') {
                    parent.classList.remove('active');
                    link.focus();
                }

                // Tab navigation within dropdown
                if (e.key === 'Tab') {
                    const links = dropdown.querySelectorAll('a');
                    const firstLink = links[0];
                    const lastLink = links[links.length - 1];

                    if (e.shiftKey && document.activeElement === firstLink) {
                        e.preventDefault();
                        lastLink.focus();
                    } else if (!e.shiftKey && document.activeElement === lastLink) {
                        e.preventDefault();
                        firstLink.focus();
                    }
                }
            });
        });
    }

    // Copy to clipboard functionality (for macros/weakauras pages)
    function initCopyButtons() {
        document.querySelectorAll('[data-copy]').forEach(button => {
            button.addEventListener('click', async function() {
                const text = this.getAttribute('data-copy');
                if (!text) return;

                try {
                    await navigator.clipboard.writeText(text);
                    const originalText = this.textContent;
                    this.textContent = 'Copied!';
                    this.classList.add('copied');
                    setTimeout(() => {
                        this.textContent = originalText;
                        this.classList.remove('copied');
                    }, 2000);
                } catch (err) {
                    console.error('Copy failed:', err);
                }
            });
        });
    }

    // Lazy load images
    function initLazyLoading() {
        const images = document.querySelectorAll('img[loading="lazy"]');

        if (!images.length) return;

        const imageObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('data-src');
                    }
                    imageObserver.unobserve(img);
                }
            });
        });

        images.forEach(img => imageObserver.observe(img));
    }

    // Initialize all modules
    function init() {
        initMobileNav();
        initHeaderScroll();
        initSmoothScroll();
        initActiveNav();
        initScrollAnimations();
        initKeyboardNav();
        initCopyButtons();
        initLazyLoading();
    }

    // Run on DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // Export for use in other scripts
    window.WoWGuides = {
        initMobileNav,
        initHeaderScroll,
        initSmoothScroll,
        initActiveNav,
        initScrollAnimations,
        initKeyboardNav,
        initCopyButtons,
        initLazyLoading
    };
})();