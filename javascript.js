
/* ==================================================
   ROLDÁN PHOTOGRAPHY
   Global JavaScript
   Version: 1.0.0
   ================================================== */

'use strict';


/* ==================================================
   1. APPLICATION CONFIGURATION
   ================================================== */

const CONFIG = Object.freeze({

    appName: 'Roldán Photography',
    version: '1.0.0',
    environment: 'development',
    debug: true,

    business: Object.freeze({
        name: 'Roldán Photography',
        photographer: 'Carlos Roldán',
        phone: '+18065671048',
        location: 'Amarillo, Texas',
        slogan: 'Capturing all your most precious moments to last a lifetime.'
    }),

    breakpoints: Object.freeze({
        mobile: 768,
        tablet: 1024,
        desktop: 1440
    })

});


/* ==================================================
   2. APPLICATION STATE
   ================================================== */

const STATE = {

    initialized: false,
    mobileMenuOpen: false,
    activeGallery: null,
    activeModal: null,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    reducedMotion: false

};


/* ==================================================
   3. DOM REFERENCES
   ================================================== */

const DOM = {

    html: null,
    body: null,
    header: null,
    main: null,
    footer: null

};

function cacheDOM() {

    DOM.html = document.documentElement;
    DOM.body = document.body;
    DOM.header = document.getElementById('site-header');
    DOM.main = document.getElementById('main-content');
    DOM.footer = document.getElementById('site-footer');

}


/* ==================================================
   4. DEVELOPMENT LOGGER
   ================================================== */

const Logger = {

    info(message, ...data) {

        if (!CONFIG.debug) return;

        console.info(
            `[${CONFIG.appName}] ${message}`,
            ...data
        );

    },

    success(message, ...data) {

        if (!CONFIG.debug) return;

        console.log(
            `[${CONFIG.appName}] SUCCESS: ${message}`,
            ...data
        );

    },

    warn(message, ...data) {

        if (!CONFIG.debug) return;

        console.warn(
            `[${CONFIG.appName}] WARNING: ${message}`,
            ...data
        );

    },

    error(message, ...data) {

        console.error(
            `[${CONFIG.appName}] ERROR: ${message}`,
            ...data
        );

    }

};


/* ==================================================
   5. UTILITY FUNCTIONS
   ================================================== */

const Utils = {

    debounce(callback, delay = 150) {

        let timeout;

        return function (...args) {

            clearTimeout(timeout);

            timeout = setTimeout(() => {

                callback.apply(this, args);

            }, delay);

        };

    },

    getCurrentYear() {

        return new Date().getFullYear();

    },

    elementExists(element) {

        return element instanceof Element;

    },

    scrollToTop() {

        window.scrollTo({
            top: 0,
            behavior: STATE.reducedMotion ? 'instant' : 'smooth'
        });

    }

};


/* ==================================================
   6. RESPONSIVE DEVICE DETECTION
   ================================================== */

function updateDeviceState() {

    const width = window.innerWidth;

    STATE.isMobile = width <= CONFIG.breakpoints.mobile;

    STATE.isTablet =
        width > CONFIG.breakpoints.mobile &&
        width <= CONFIG.breakpoints.tablet;

    STATE.isDesktop = width > CONFIG.breakpoints.tablet;

    DOM.html.dataset.device = STATE.isMobile
        ? 'mobile'
        : STATE.isTablet
            ? 'tablet'
            : 'desktop';

}


/* ==================================================
   7. ACCESSIBILITY PREFERENCES
   ================================================== */

const motionPreference = window.matchMedia(
    '(prefers-reduced-motion: reduce)'
);

function updateAccessibilityState() {

    STATE.reducedMotion = motionPreference.matches;

    DOM.html.dataset.reducedMotion =
        String(STATE.reducedMotion);

}


/* ==================================================
   8. DYNAMIC COPYRIGHT YEAR
   ================================================== */

function updateCopyrightYear() {

    const yearElements = document.querySelectorAll(
        '[data-current-year]'
    );

    yearElements.forEach(element => {

        element.textContent = Utils.getCurrentYear();

    });

}


/* ==================================================
   9. FOUNDATION VALIDATION
   ================================================== */

function validateFoundation() {

    const requiredElements = [
        ['Header', DOM.header],
        ['Main content', DOM.main],
        ['Footer', DOM.footer]
    ];

    const missingElements = requiredElements
        .filter(([, element]) => !Utils.elementExists(element))
        .map(([name]) => name);

    if (missingElements.length > 0) {

        throw new Error(
            `Missing required elements: ${missingElements.join(', ')}`
        );

    }

    Logger.success('HTML foundation verified.');

}

/* ==================================================
   9.1 MOBILE NAVIGATION CONTROLLER
   ================================================== */

const MobileNavigation = {

    toggle: null,
    navigation: null,
    breakpoint: window.matchMedia('(max-width: 1024px)'),

    initialize() {

        this.toggle = document.getElementById(
            'mobile-menu-toggle'
        );

        this.navigation = document.getElementById(
            'primary-navigation'
        );

        if (!this.toggle || !this.navigation) {

            Logger.warn('Mobile navigation elements not found.');
            return;

        }

        this.close();

        this.registerEvents();

        Logger.success('Mobile navigation initialized.');

    },

    open() {

        if (!this.breakpoint.matches) return;

        STATE.mobileMenuOpen = true;

        this.navigation.classList.add('is-open');

        this.toggle.setAttribute('aria-expanded', 'true');

        this.toggle.setAttribute(
            'aria-label',
            'Close navigation menu'
        );

        Logger.info('Mobile navigation opened.');

    },

    close(restoreFocus = false) {

        STATE.mobileMenuOpen = false;

        this.navigation.classList.remove('is-open');

        this.toggle.setAttribute('aria-expanded', 'false');

        this.toggle.setAttribute(
            'aria-label',
            'Open navigation menu'
        );

        if (restoreFocus && this.breakpoint.matches) {

            this.toggle.focus();

        }

    },

    toggleMenu() {

        if (STATE.mobileMenuOpen) {

            this.close();

        } else {

            this.open();

        }

    },

    registerEvents() {

        // Hamburger button

        this.toggle.addEventListener('click', () => {

            this.toggleMenu();

        });


        // Close when a navigation link is selected

        this.navigation.querySelectorAll('a').forEach(link => {

            link.addEventListener('click', () => {

                if (STATE.mobileMenuOpen) {

                    this.close(true);

                }

            });

        });


        // Close when clicking outside the header

        document.addEventListener('click', event => {

            if (!STATE.mobileMenuOpen) return;

            if (!DOM.header.contains(event.target)) {

                this.close(
                    this.navigation.contains(document.activeElement)
                );

            }

        });


        // Escape key support

        document.addEventListener('keydown', event => {

            if (
                event.key === 'Escape' &&
                STATE.mobileMenuOpen
            ) {

                this.close(true);

            }

        });


        // Reset when switching to desktop

        this.breakpoint.addEventListener('change', () => {

            this.close();

        });

    }

};
/* ==================================================
   9.2 HEADER SCROLL CONTROLLER
   ================================================== */

const HeaderScroll = {

    threshold: 40,
    ticking: false,

    initialize() {

        if (!DOM.header) {

            Logger.warn('Header scroll element not found.');
            return;

        }

        this.update();

        window.addEventListener(
            'scroll',
            () => this.handleScroll(),
            { passive: true }
        );

        Logger.success('Header scroll controller initialized.');

    },

    update() {

        const isScrolled = window.scrollY > this.threshold;

        DOM.header.classList.toggle(
            'is-scrolled',
            isScrolled
        );

    },

    handleScroll() {

        if (this.ticking) return;

        this.ticking = true;

        window.requestAnimationFrame(() => {

            this.update();

            this.ticking = false;

        });

    }

};
/* ==================================================
   10. GLOBAL EVENT LISTENERS
   ================================================== */

function registerEventListeners() {

    window.addEventListener(
        'resize',
        Utils.debounce(updateDeviceState, 150)
    );

    motionPreference.addEventListener(
        'change',
        updateAccessibilityState
    );

    Logger.success('Global event listeners registered.');

}


/* ==================================================
   11. APPLICATION INITIALIZATION
   ================================================== */

function initializeApplication() {

    if (STATE.initialized) return;

    try {

        Logger.info('Initializing application...');

        cacheDOM();

        validateFoundation();

        updateDeviceState();

        updateAccessibilityState();

        updateCopyrightYear();

registerEventListeners();

MobileNavigation.initialize();

HeaderScroll.initialize();

STATE.initialized = true;

        Logger.success('Application initialized successfully.');

        if (CONFIG.debug) {

            console.table({
                Application: CONFIG.appName,
                Version: CONFIG.version,
                Environment: CONFIG.environment,
                Initialized: STATE.initialized,
                Device: DOM.html.dataset.device,
                ReducedMotion: STATE.reducedMotion
            });

        }

    } catch (error) {

        Logger.error('Application initialization failed.', error);

    }

}


/* ==================================================
   12. APPLICATION ENTRY POINT
   ================================================== */

if (document.readyState === 'loading') {

    document.addEventListener(
        'DOMContentLoaded',
        initializeApplication,
        { once: true }
    );

} else {

    initializeApplication();

}
