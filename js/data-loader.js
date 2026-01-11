/**
 * Data Loader Module
 * Handles loading and processing of medical charges CSV data
 */

const DataLoader = {
    data: null,
    stats: null,

    /**
     * Load and parse CSV data
     */
    async loadData() {
        try {
            const rawData = await d3.csv('medical-charges.csv');
            
            // Parse and clean data
            this.data = rawData.map(d => ({
                age: +d.age,
                sex: d.sex,
                bmi: +d.bmi,
                children: +d.children,
                smoker: d.smoker === 'yes',
                region: d.region,
                charges: +d.charges
            }));

            // Calculate statistics
            this.calculateStats();
            
            console.log('✅ Data loaded successfully:', this.data.length, 'records');
            return this.data;
        } catch (error) {
            console.error('❌ Error loading data:', error);
            throw error;
        }
    },

    /**
     * Calculate key statistics from the data
     */
    calculateStats() {
        if (!this.data || this.data.length === 0) {
            console.error('No data available for statistics calculation');
            return;
        }

        const charges = this.data.map(d => d.charges);
        const ages = this.data.map(d => d.age);
        const smokers = this.data.filter(d => d.smoker);
        const nonSmokers = this.data.filter(d => !d.smoker);
        const males = this.data.filter(d => d.sex === 'male');
        const females = this.data.filter(d => d.sex === 'female');

        this.stats = {
            // Total records
            totalRecords: this.data.length,

            // Gender distribution
            maleCount: males.length,
            femaleCount: females.length,

            // Charges statistics
            avgCharge: d3.mean(charges),
            medianCharge: d3.median(charges),
            minCharge: d3.min(charges),
            maxCharge: d3.max(charges),
            stdDevCharge: d3.deviation(charges),

            // Age statistics
            minAge: d3.min(ages),
            maxAge: d3.max(ages),
            avgAge: d3.mean(ages),
            medianAge: d3.median(ages),

            // Smoker statistics
            smokerCount: smokers.length,
            nonSmokerCount: nonSmokers.length,
            smokerPercentage: (smokers.length / this.data.length) * 100,
            avgChargeSmoker: d3.mean(smokers.map(d => d.charges)),
            avgChargeNonSmoker: d3.mean(nonSmokers.map(d => d.charges)),

            // BMI statistics
            avgBMI: d3.mean(this.data.map(d => d.bmi)),
            minBMI: d3.min(this.data.map(d => d.bmi)),
            maxBMI: d3.max(this.data.map(d => d.bmi)),

            // Regional statistics
            regionCounts: this.getRegionCounts(),
            regionAvgCharges: this.getRegionAvgCharges(),

            // Children statistics
            childrenDistribution: this.getChildrenDistribution()
        };

        console.log('📊 Statistics calculated:', this.stats);
        return this.stats;
    },

    /**
     * Get count of records per region
     */
    getRegionCounts() {
        const regions = ['northeast', 'northwest', 'southeast', 'southwest'];
        const counts = {};
        
        regions.forEach(region => {
            counts[region] = this.data.filter(d => d.region === region).length;
        });
        
        return counts;
    },

    /**
     * Get average charges per region
     */
    getRegionAvgCharges() {
        const regions = ['northeast', 'northwest', 'southeast', 'southwest'];
        const avgCharges = {};
        
        regions.forEach(region => {
            const regionData = this.data.filter(d => d.region === region);
            avgCharges[region] = d3.mean(regionData.map(d => d.charges));
        });
        
        return avgCharges;
    },

    /**
     * Get distribution of children counts
     */
    getChildrenDistribution() {
        const distribution = {};
        
        for (let i = 0; i <= 5; i++) {
            distribution[i] = this.data.filter(d => d.children === i).length;
        }
        
        return distribution;
    },

    /**
     * Filter data based on criteria
     */
    filterData(filters) {
        let filtered = [...this.data];

        if (filters.ageMin !== undefined) {
            filtered = filtered.filter(d => d.age >= filters.ageMin);
        }

        if (filters.ageMax !== undefined) {
            filtered = filtered.filter(d => d.age <= filters.ageMax);
        }

        if (filters.bmiMin !== undefined) {
            filtered = filtered.filter(d => d.bmi >= filters.bmiMin);
        }

        if (filters.bmiMax !== undefined) {
            filtered = filtered.filter(d => d.bmi <= filters.bmiMax);
        }

        if (filters.smoker !== undefined) {
            filtered = filtered.filter(d => d.smoker === filters.smoker);
        }

        if (filters.region !== undefined && filters.region.length > 0) {
            filtered = filtered.filter(d => filters.region.includes(d.region));
        }

        if (filters.sex !== undefined) {
            filtered = filtered.filter(d => d.sex === filters.sex);
        }

        if (filters.children !== undefined) {
            filtered = filtered.filter(d => d.children === filters.children);
        }

        return filtered;
    },

    /**
     * Get data grouped by a specific field
     */
    groupBy(field) {
        const grouped = d3.group(this.data, d => d[field]);
        return grouped;
    },

    /**
     * Format currency
     */
    formatCurrency(value) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD',
            minimumFractionDigits: 0,
            maximumFractionDigits: 0
        }).format(value);
    },

    /**
     * Format number with commas
     */
    formatNumber(value) {
        return new Intl.NumberFormat('en-US').format(value);
    },

    /**
     * Format percentage
     */
    formatPercentage(value, decimals = 1) {
        return value.toFixed(decimals) + '%';
    }
};

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = DataLoader;
}
