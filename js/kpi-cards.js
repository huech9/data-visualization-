/**
 * KPI Cards Module
 * Handles initialization and animation of KPI cards
 */

const KPICards = {
    cards: null,
    isFlipped: {},

    /**
     * Initialize KPI cards with data
     */
    init(stats) {
        if (!stats) {
            console.error('No statistics provided for KPI cards');
            return;
        }

        this.cards = document.querySelectorAll('.kpi-card');

        // Update card values
        this.updateCardValues(stats);

        // Update back card details
        this.updateCardDetails(stats);

        // Add click handlers for flip animation
        this.addFlipHandlers();

        // Animate number counters
        this.animateCounters();

        console.log('✅ KPI Cards initialized');
    },

    /**
     * Update main card values
     */
    updateCardValues(stats) {
        // Total Records
        const recordsValue = document.querySelector('[data-card="records"] .kpi-value');
        if (recordsValue) {
            recordsValue.setAttribute('data-target', stats.totalRecords);
        }

        // Average Charge
        const chargesValue = document.querySelector('[data-card="charges"] .kpi-value');
        if (chargesValue) {
            const avgCharge = Math.round(stats.avgCharge);
            chargesValue.setAttribute('data-target', avgCharge);
        }

        // Smoker Percentage
        const smokersValue = document.querySelector('[data-card="smokers"] .kpi-value');
        if (smokersValue) {
            const smokerPct = stats.smokerPercentage.toFixed(1);
            smokersValue.setAttribute('data-target', smokerPct);
        }

        // Age Range (no animation needed, static text)
        const ageValue = document.querySelector('[data-card="age"] .kpi-value');
        if (ageValue) {
            ageValue.textContent = `${stats.minAge}-${stats.maxAge}`;
        }
    },

    /**
     * Update back card detail statistics
     */
    updateCardDetails(stats) {
        // Records card details
        document.getElementById('male-count').textContent = stats.maleCount;
        document.getElementById('female-count').textContent = stats.femaleCount;

        // Charges card details
        document.getElementById('min-charge').textContent = DataLoader.formatCurrency(stats.minCharge);
        document.getElementById('max-charge').textContent = DataLoader.formatCurrency(stats.maxCharge);
        document.getElementById('median-charge').textContent = DataLoader.formatCurrency(stats.medianCharge);

        // Smokers card details
        document.getElementById('smoker-count').textContent = stats.smokerCount;
        document.getElementById('non-smoker-count').textContent = stats.nonSmokerCount;
        const chargeDiff = stats.avgChargeSmoker - stats.avgChargeNonSmoker;
        document.getElementById('smoker-diff').textContent = '+' + DataLoader.formatCurrency(chargeDiff);

        // Age card details
        document.getElementById('min-age').textContent = stats.minAge + ' years';
        document.getElementById('max-age').textContent = stats.maxAge + ' years';
        document.getElementById('avg-age').textContent = Math.round(stats.avgAge) + ' years';
    },

    /**
     * Add flip animation handlers
     */
    addFlipHandlers() {
        this.cards.forEach(card => {
            const cardType = card.getAttribute('data-card');
            this.isFlipped[cardType] = false;

            card.addEventListener('click', () => {
                this.flipCard(card, cardType);
            });

            // Keyboard accessibility
            card.setAttribute('tabindex', '0');
            card.addEventListener('keypress', (e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    this.flipCard(card, cardType);
                }
            });
        });
    },

    /**
     * Flip a card
     */
    flipCard(card, cardType) {
        this.isFlipped[cardType] = !this.isFlipped[cardType];

        if (this.isFlipped[cardType]) {
            card.classList.add('flipped');
        } else {
            card.classList.remove('flipped');
        }

        // Add haptic feedback (if supported)
        if (navigator.vibrate) {
            navigator.vibrate(50);
        }
    },

    /**
     * Animate number counters using Anime.js
     */
    animateCounters() {
        // Animate Total Records
        const recordsEl = document.querySelector('[data-card="records"] .kpi-value');
        if (recordsEl) {
            const target = parseInt(recordsEl.getAttribute('data-target'));
            this.animateNumber(recordsEl, 0, target, 2000, 0);
        }

        // Animate Average Charge
        const chargesEl = document.querySelector('[data-card="charges"] .kpi-value');
        if (chargesEl) {
            const target = parseInt(chargesEl.getAttribute('data-target'));
            this.animateNumber(chargesEl, 0, target, 2000, 0, '$');
        }

        // Animate Smoker Percentage
        const smokersEl = document.querySelector('[data-card="smokers"] .kpi-value');
        if (smokersEl) {
            const target = parseFloat(smokersEl.getAttribute('data-target'));
            this.animateNumber(smokersEl, 0, target, 2000, 1, '', '%');
        }
    },

    /**
     * Animate a number from start to end
     */
    animateNumber(element, start, end, duration, decimals = 0, prefix = '', suffix = '') {
        const obj = { value: start };

        anime({
            targets: obj,
            value: end,
            duration: duration,
            easing: 'easeOutExpo',
            round: decimals === 0 ? 1 : Math.pow(10, decimals),
            update: function () {
                let displayValue = obj.value;

                if (decimals > 0) {
                    displayValue = obj.value.toFixed(decimals);
                } else {
                    displayValue = Math.round(obj.value).toLocaleString();
                }

                element.textContent = prefix + displayValue + suffix;
            },
            complete: function () {
                // Add pulse effect when complete
                element.classList.add('animating');
                setTimeout(() => {
                    element.classList.remove('animating');
                }, 2000);
            }
        });
    },

    /**
     * Create ripple effect on click
     */
    createRipple(event, element) {
        const ripple = document.createElement('div');
        ripple.classList.add('ripple-effect');

        const rect = element.getBoundingClientRect();
        const size = Math.max(rect.width, rect.height);
        const x = event.clientX - rect.left - size / 2;
        const y = event.clientY - rect.top - size / 2;

        ripple.style.width = ripple.style.height = size + 'px';
        ripple.style.left = x + 'px';
        ripple.style.top = y + 'px';

        element.appendChild(ripple);

        setTimeout(() => {
            ripple.remove();
        }, 600);
    },

    /**
     * Update KPI cards with new data (for filtering)
     */
    update(stats) {
        this.updateCardValues(stats);
        this.updateCardDetails(stats);
        this.animateCounters();
    },

    /**
     * Reset all cards to front view
     */
    resetFlips() {
        this.cards.forEach(card => {
            card.classList.remove('flipped');
            const cardType = card.getAttribute('data-card');
            this.isFlipped[cardType] = false;
        });
    },

    /**
     * Add hover glow effect
     */
    addHoverEffects() {
        this.cards.forEach(card => {
            card.addEventListener('mouseenter', () => {
                anime({
                    targets: card,
                    scale: 1.02,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });

            card.addEventListener('mouseleave', () => {
                anime({
                    targets: card,
                    scale: 1,
                    duration: 300,
                    easing: 'easeOutQuad'
                });
            });
        });
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = KPICards;
}
