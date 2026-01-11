// animations.js - Anime.js animation orchestration

/**
 * Page Load Animation Sequence
 */
function animatePageLoad() {
    // 1. Header fade-in
    anime({
        targets: '.dashboard-header',
        translateY: [-30, 0],
        opacity: [0, 1],
        duration: 800,
        easing: 'easeOutExpo'
    });

    // 2. KPI cards stagger animation
    anime({
        targets: '.kpi-card',
        translateY: [-50, 0],
        opacity: [0, 1],
        delay: anime.stagger(100, { start: 200 }),
        duration: 800,
        easing: 'easeOutExpo'
    });

    // 3. Charts section fade-in
    anime({
        targets: '.charts-section',
        translateY: [30, 0],
        opacity: [0, 1],
        delay: 800,
        duration: 800,
        easing: 'easeOutExpo'
    });
}

/**
 * Animate chart containers when they appear
 */
function animateChartContainers() {
    anime.timeline({
        easing: 'easeOutExpo',
        duration: 750
    })
        .add({
            targets: '.chart-container',
            translateY: [50, 0],
            opacity: [0, 1],
            delay: anime.stagger(100)
        })
        .add({
            targets: '.chart-title',
            opacity: [0, 1],
            translateX: [-20, 0],
            delay: anime.stagger(50)
        }, '-=500');
}

/**
 * Animate data points in charts
 */
function animateDataPoints(selector, options = {}) {
    const defaults = {
        scale: [0, 1],
        opacity: [0, 1],
        delay: anime.stagger(5, { from: 'center' }),
        duration: 800,
        easing: 'easeOutElastic(1, .8)'
    };

    anime({
        targets: selector,
        ...defaults,
        ...options
    });
}

/**
 * Hover animation for interactive elements
 */
function setupHoverAnimations() {
    const elements = document.querySelectorAll('.data-point, .bar, .circle-point');

    elements.forEach(el => {
        el.addEventListener('mouseenter', function () {
            anime({
                targets: this,
                scale: 1.2,
                duration: 300,
                easing: 'easeOutElastic(1, .5)'
            });
        });

        el.addEventListener('mouseleave', function () {
            anime({
                targets: this,
                scale: 1,
                duration: 300,
                easing: 'easeOutElastic(1, .5)'
            });
        });
    });
}

/**
 * Filter transition animation
 */
function animateFilterTransition(exitSelector, enterSelector) {
    // Animate out
    anime({
        targets: exitSelector,
        opacity: 0,
        scale: 0.8,
        duration: 400,
        easing: 'easeInQuad',
        complete: function () {
            // Remove filtered elements
            document.querySelectorAll(exitSelector).forEach(el => {
                el.style.display = 'none';
            });

            // Animate in
            anime({
                targets: enterSelector,
                opacity: [0, 1],
                scale: [0.8, 1],
                duration: 400,
                easing: 'easeOutQuad'
            });
        }
    });
}

/**
 * Pulse animation for highlighting
 */
function pulseElement(selector, color = '#14b8a6') {
    anime({
        targets: selector,
        scale: [1, 1.1, 1],
        boxShadow: [
            `0 0 0 0 ${color}`,
            `0 0 20px 10px ${color}00`,
            `0 0 0 0 ${color}`
        ],
        duration: 1000,
        easing: 'easeInOutQuad'
    });
}

/**
 * Ripple effect on click
 */
function createRipple(event, element) {
    const ripple = document.createElement('span');
    const rect = element.getBoundingClientRect();
    const size = Math.max(rect.width, rect.height);
    const x = event.clientX - rect.left - size / 2;
    const y = event.clientY - rect.top - size / 2;

    ripple.style.width = ripple.style.height = size + 'px';
    ripple.style.left = x + 'px';
    ripple.style.top = y + 'px';
    ripple.classList.add('ripple');

    element.appendChild(ripple);

    anime({
        targets: ripple,
        scale: [0, 2],
        opacity: [0.5, 0],
        duration: 600,
        easing: 'easeOutQuad',
        complete: () => ripple.remove()
    });
}

/**
 * Smooth scroll animation
 */
function smoothScrollTo(targetY, duration = 800) {
    anime({
        targets: window,
        scrollTop: targetY,
        duration: duration,
        easing: 'easeInOutQuad'
    });
}

/**
 * Loading spinner animation
 */
function showLoadingSpinner(container) {
    const spinner = document.createElement('div');
    spinner.className = 'loading-spinner';
    spinner.innerHTML = `
        <div class="spinner-ring"></div>
        <div class="spinner-text">Loading data...</div>
    `;
    container.appendChild(spinner);

    anime({
        targets: '.spinner-ring',
        rotate: '1turn',
        duration: 1000,
        loop: true,
        easing: 'linear'
    });

    return spinner;
}

/**
 * Hide loading spinner
 */
function hideLoadingSpinner(spinner) {
    anime({
        targets: spinner,
        opacity: 0,
        duration: 300,
        easing: 'easeOutQuad',
        complete: () => spinner.remove()
    });
}

/**
 * Stagger animation for bars/columns
 */
function animateBars(selector, direction = 'bottom') {
    const property = direction === 'bottom' ? 'height' : 'width';

    anime({
        targets: selector,
        [property]: function (el) {
            return [0, el.getAttribute(`data-${property}`)];
        },
        opacity: [0, 1],
        delay: anime.stagger(50),
        duration: 800,
        easing: 'easeOutExpo'
    });
}

/**
 * Draw path animation (for lines and curves)
 */
function animatePath(pathElement) {
    const path = anime.path(pathElement);
    const length = pathElement.getTotalLength();

    pathElement.style.strokeDasharray = length;
    pathElement.style.strokeDashoffset = length;

    anime({
        targets: pathElement,
        strokeDashoffset: [length, 0],
        duration: 2000,
        easing: 'easeInOutQuad'
    });
}

/**
 * Morph between two paths
 */
function morphPath(pathElement, newPath, duration = 800) {
    anime({
        targets: pathElement,
        d: newPath,
        duration: duration,
        easing: 'easeInOutQuad'
    });
}

/**
 * Initialize all animations
 */
function initAnimations() {
    // Run page load animation
    animatePageLoad();

    // Setup hover animations
    setupHoverAnimations();

    // Add ripple effect to clickable elements
    document.querySelectorAll('.kpi-card, .chart-container, .filter-button').forEach(el => {
        el.addEventListener('click', function (e) {
            createRipple(e, this);
        });
    });
}

// Export functions for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = {
        animatePageLoad,
        animateChartContainers,
        animateDataPoints,
        setupHoverAnimations,
        animateFilterTransition,
        pulseElement,
        createRipple,
        smoothScrollTo,
        showLoadingSpinner,
        hideLoadingSpinner,
        animateBars,
        animatePath,
        morphPath,
        initAnimations
    };
}
