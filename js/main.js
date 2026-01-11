// main.js - Main application orchestration

let globalData = [];
let filteredData = [];
let charts = {};

/**
 * Initialize the dashboard
 */
async function initDashboard() {
    try {
        // Show loading state
        console.log('Loading medical charges data...');

        // Load data using DataLoader module
        globalData = await DataLoader.loadData();
        filteredData = [...globalData];

        console.log(`Loaded ${globalData.length} records`);

        // Get statistics from DataLoader
        const stats = DataLoader.stats;

        // Update KPI cards
        KPICards.init(stats);

        // Initialize visualizations
        initializeCharts();

        // Setup filters
        setupFilters();

        // Initialize animations
        if (typeof initAnimations === 'function') {
            initAnimations();
        }

        console.log('Dashboard initialized successfully');
    } catch (error) {
        console.error('Error initializing dashboard:', error);
        showError('Failed to load dashboard. Please refresh the page.');
    }
}

/**
 * Calculate comprehensive statistics
 */
function calculateStatistics(data) {
    const charges = data.map(d => d.charges);
    const ages = data.map(d => d.age);
    const bmis = data.map(d => d.bmi);

    const smokers = data.filter(d => d.smoker);
    const nonSmokers = data.filter(d => !d.smoker);

    const males = data.filter(d => d.sex === 'male');
    const females = data.filter(d => d.sex === 'female');

    return {
        totalRecords: data.length,

        // Charges
        avgCharge: d3.mean(charges),
        medianCharge: d3.median(charges),
        minCharge: d3.min(charges),
        maxCharge: d3.max(charges),

        // Age
        avgAge: d3.mean(ages),
        minAge: d3.min(ages),
        maxAge: d3.max(ages),

        // BMI
        avgBMI: d3.mean(bmis),
        minBMI: d3.min(bmis),
        maxBMI: d3.max(bmis),

        // Smokers
        smokerCount: smokers.length,
        nonSmokerCount: nonSmokers.length,
        smokerPercentage: (smokers.length / data.length) * 100,
        avgSmokerCharge: d3.mean(smokers.map(d => d.charges)),
        avgNonSmokerCharge: d3.mean(nonSmokers.map(d => d.charges)),

        // Gender
        maleCount: males.length,
        femaleCount: females.length,

        // Regions
        regionCounts: d3.rollup(data, v => v.length, d => d.region),
        regionAvgCharges: d3.rollup(data, v => d3.mean(v.map(d => d.charges)), d => d.region)
    };
}

/**
 * Initialize all chart visualizations
 */
function initializeCharts() {
    // Clear existing charts section
    const chartsSection = document.querySelector('.charts-section');
    chartsSection.innerHTML = `
        <div class="section-header">
            <h2>Data Visualizations</h2>
            <p>Interactive insights into medical charges</p>
        </div>
        <div class="charts-grid">
            <!-- Charts will be added here -->
        </div>
    `;

    const chartsGrid = chartsSection.querySelector('.charts-grid');

    // Create chart containers
    const chartConfigs = [
        { id: 'smoker-violin', title: 'Charges by Smoker Status', subtitle: 'Distribution comparison', width: 'full' },
        { id: 'age-scatter', title: 'Age vs Charges', subtitle: 'Correlation analysis', width: 'half' },
        { id: 'bmi-histogram', title: 'BMI Distribution', subtitle: 'Population health metrics', width: 'half' },
        { id: 'region-bars', title: 'Regional Comparison', subtitle: 'Geographic patterns', width: 'half' },
        { id: 'children-beeswarm', title: 'Dependents Impact', subtitle: 'Family size analysis', width: 'half' },
        { id: 'heatmap', title: 'Age × BMI × Charges', subtitle: 'Multi-dimensional view', width: 'full' }
    ];

    chartConfigs.forEach(config => {
        const container = createChartContainer(config);
        chartsGrid.appendChild(container);
    });

    // Initialize individual charts
    setTimeout(() => {
        initSmokerViolinPlot();
        initAgeScatterPlot();
        initBMIHistogram();
        initRegionalBars();
        initChildrenBeeswarm();
        initHeatmap();

        // Animate chart containers
        if (typeof animateChartContainers === 'function') {
            animateChartContainers();
        }
    }, 100);
}

/**
 * Create a chart container element
 */
function createChartContainer(config) {
    const container = document.createElement('div');
    container.className = `chart-container chart-${config.width}`;
    container.id = `container-${config.id}`;

    container.innerHTML = `
        <div class="chart-header">
            <h3 class="chart-title">${config.title}</h3>
            <p class="chart-subtitle">${config.subtitle}</p>
        </div>
        <div class="chart-body" id="${config.id}">
            <svg class="chart-svg"></svg>
        </div>
        <div class="chart-footer">
            <div class="chart-controls"></div>
        </div>
    `;

    return container;
}

/**
 * Initialize Smoker Violin Plot
 */
function initSmokerViolinPlot() {
    const container = d3.select('#smoker-violin');
    const svg = container.select('svg');

    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Prepare data
    const smokers = filteredData.filter(d => d.smoker);
    const nonSmokers = filteredData.filter(d => !d.smoker);

    // Scales
    const yScale = d3.scaleLinear()
        .domain([0, d3.max(filteredData, d => d.charges)])
        .range([height, 0]);

    const xScale = d3.scaleBand()
        .domain(['Non-Smoker', 'Smoker'])
        .range([0, width])
        .padding(0.3);

    // Draw box plots
    drawBoxPlot(g, nonSmokers.map(d => d.charges), xScale('Non-Smoker'), xScale.bandwidth(), yScale, '#10b981');
    drawBoxPlot(g, smokers.map(d => d.charges), xScale('Smoker'), xScale.bandwidth(), yScale, '#ef4444');

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .style('fill', '#94a3b8')
        .style('font-size', '12px');

    g.append('g')
        .call(d3.axisLeft(yScale).tickFormat(d => `$${(d / 1000).toFixed(0)}k`))
        .selectAll('text')
        .style('fill', '#94a3b8')
        .style('font-size', '12px');

    // Y-axis label
    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -50)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .style('font-size', '14px')
        .text('Medical Charges');
}

/**
 * Draw box plot
 */
function drawBoxPlot(g, values, x, width, yScale, color) {
    values.sort(d3.ascending);

    const q1 = d3.quantile(values, 0.25);
    const median = d3.quantile(values, 0.5);
    const q3 = d3.quantile(values, 0.75);
    const min = d3.min(values);
    const max = d3.max(values);

    const boxWidth = width * 0.6;
    const boxX = x + (width - boxWidth) / 2;

    // Box
    g.append('rect')
        .attr('x', boxX)
        .attr('y', yScale(q3))
        .attr('width', boxWidth)
        .attr('height', yScale(q1) - yScale(q3))
        .attr('fill', color)
        .attr('opacity', 0.6)
        .attr('stroke', color)
        .attr('stroke-width', 2);

    // Median line
    g.append('line')
        .attr('x1', boxX)
        .attr('x2', boxX + boxWidth)
        .attr('y1', yScale(median))
        .attr('y2', yScale(median))
        .attr('stroke', '#fff')
        .attr('stroke-width', 3);

    // Whiskers
    const whiskerX = x + width / 2;
    g.append('line')
        .attr('x1', whiskerX)
        .attr('x2', whiskerX)
        .attr('y1', yScale(min))
        .attr('y2', yScale(q1))
        .attr('stroke', color)
        .attr('stroke-width', 2);

    g.append('line')
        .attr('x1', whiskerX)
        .attr('x2', whiskerX)
        .attr('y1', yScale(q3))
        .attr('y2', yScale(max))
        .attr('stroke', color)
        .attr('stroke-width', 2);
}

/**
 * Initialize Age Scatter Plot
 */
function initAgeScatterPlot() {
    const container = d3.select('#age-scatter');
    const svg = container.select('svg');

    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
        .domain([15, 70])
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(filteredData, d => d.charges)])
        .range([height, 0]);

    const colorScale = d => d.smoker ? '#ef4444' : '#10b981';
    const sizeScale = d3.scaleLinear()
        .domain(d3.extent(filteredData, d => d.bmi))
        .range([3, 8]);

    // Draw points
    g.selectAll('circle')
        .data(filteredData)
        .join('circle')
        .attr('class', 'data-point circle-point')
        .attr('cx', d => xScale(d.age))
        .attr('cy', d => yScale(d.charges))
        .attr('r', d => sizeScale(d.bmi))
        .attr('fill', colorScale)
        .attr('opacity', 0.6)
        .attr('stroke', '#fff')
        .attr('stroke-width', 0.5);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .style('fill', '#94a3b8');

    g.append('g')
        .call(d3.axisLeft(yScale).tickFormat(d => `$${(d / 1000).toFixed(0)}k`))
        .selectAll('text')
        .style('fill', '#94a3b8');

    // Labels
    g.append('text')
        .attr('x', width / 2)
        .attr('y', height + 40)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Age (years)');

    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -50)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Medical Charges');
}

/**
 * Initialize BMI Histogram
 */
function initBMIHistogram() {
    const container = d3.select('#bmi-histogram');
    const svg = container.select('svg');

    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create histogram
    const histogram = d3.histogram()
        .value(d => d.bmi)
        .domain([15, 55])
        .thresholds(20);

    const bins = histogram(filteredData);

    // Scales
    const xScale = d3.scaleLinear()
        .domain([15, 55])
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(bins, d => d.length)])
        .range([height, 0]);

    const colorScale = d3.scaleSequential(d3.interpolateYlOrRd)
        .domain([0, d3.max(bins, d => d.length)]);

    // Draw bars
    g.selectAll('rect')
        .data(bins)
        .join('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.x0))
        .attr('y', d => yScale(d.length))
        .attr('width', d => xScale(d.x1) - xScale(d.x0) - 1)
        .attr('height', d => height - yScale(d.length))
        .attr('fill', d => colorScale(d.length))
        .attr('opacity', 0.8);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .style('fill', '#94a3b8');

    g.append('g')
        .call(d3.axisLeft(yScale))
        .selectAll('text')
        .style('fill', '#94a3b8');

    // Labels
    g.append('text')
        .attr('x', width / 2)
        .attr('y', height + 40)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('BMI');

    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -50)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Frequency');
}

/**
 * Initialize Regional Bars
 */
function initRegionalBars() {
    const container = d3.select('#region-bars');
    const svg = container.select('svg');

    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Aggregate data by region
    const regionData = Array.from(
        d3.rollup(filteredData,
            v => ({
                count: v.length,
                avgCharge: d3.mean(v, d => d.charges)
            }),
            d => d.region
        ),
        ([region, values]) => ({ region, ...values })
    );

    // Scales
    const xScale = d3.scaleBand()
        .domain(regionData.map(d => d.region))
        .range([0, width])
        .padding(0.3);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(regionData, d => d.avgCharge)])
        .range([height, 0]);

    // Draw bars
    g.selectAll('rect')
        .data(regionData)
        .join('rect')
        .attr('class', 'bar')
        .attr('x', d => xScale(d.region))
        .attr('y', d => yScale(d.avgCharge))
        .attr('width', xScale.bandwidth())
        .attr('height', d => height - yScale(d.avgCharge))
        .attr('fill', '#14b8a6')
        .attr('opacity', 0.8);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .style('fill', '#94a3b8');

    g.append('g')
        .call(d3.axisLeft(yScale).tickFormat(d => `$${(d / 1000).toFixed(0)}k`))
        .selectAll('text')
        .style('fill', '#94a3b8');

    // Labels
    g.append('text')
        .attr('x', width / 2)
        .attr('y', height + 40)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Region');

    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -50)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Average Charge');
}

/**
 * Initialize Children Beeswarm
 */
function initChildrenBeeswarm() {
    const container = d3.select('#children-beeswarm');
    const svg = container.select('svg');

    const margin = { top: 20, right: 30, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 400 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
        .domain([-0.5, 5.5])
        .range([0, width]);

    const yScale = d3.scaleLinear()
        .domain([0, d3.max(filteredData, d => d.charges)])
        .range([height, 0]);

    const colorScale = d => d.smoker ? '#ef4444' : '#10b981';

    // Draw points with jitter
    g.selectAll('circle')
        .data(filteredData)
        .join('circle')
        .attr('class', 'data-point circle-point')
        .attr('cx', d => xScale(d.children + (Math.random() - 0.5) * 0.4))
        .attr('cy', d => yScale(d.charges))
        .attr('r', 4)
        .attr('fill', colorScale)
        .attr('opacity', 0.6)
        .attr('stroke', '#fff')
        .attr('stroke-width', 0.5);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale).ticks(6))
        .selectAll('text')
        .style('fill', '#94a3b8');

    g.append('g')
        .call(d3.axisLeft(yScale).tickFormat(d => `$${(d / 1000).toFixed(0)}k`))
        .selectAll('text')
        .style('fill', '#94a3b8');

    // Labels
    g.append('text')
        .attr('x', width / 2)
        .attr('y', height + 40)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Number of Children');

    g.append('text')
        .attr('transform', 'rotate(-90)')
        .attr('y', -50)
        .attr('x', -height / 2)
        .attr('text-anchor', 'middle')
        .style('fill', '#94a3b8')
        .text('Medical Charges');
}

/**
 * Initialize Heatmap
 */
function initHeatmap() {
    const container = d3.select('#heatmap');
    const svg = container.select('svg');

    const margin = { top: 20, right: 100, bottom: 50, left: 60 };
    const width = container.node().getBoundingClientRect().width - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    svg.attr('width', width + margin.left + margin.right)
        .attr('height', height + margin.top + margin.bottom);

    const g = svg.append('g')
        .attr('transform', `translate(${margin.left},${margin.top})`);

    // Create age and BMI bins
    const ageGroups = ['18-25', '26-35', '36-45', '46-55', '56-64'];
    const bmiCategories = ['Underweight', 'Normal', 'Overweight', 'Obese'];

    // Aggregate data
    const heatmapData = [];
    ageGroups.forEach((ageGroup, i) => {
        const [minAge, maxAge] = ageGroup.split('-').map(Number);
        bmiCategories.forEach((bmiCat, j) => {
            let minBMI, maxBMI;
            if (bmiCat === 'Underweight') [minBMI, maxBMI] = [0, 18.5];
            else if (bmiCat === 'Normal') [minBMI, maxBMI] = [18.5, 25];
            else if (bmiCat === 'Overweight') [minBMI, maxBMI] = [25, 30];
            else[minBMI, maxBMI] = [30, 100];

            const subset = filteredData.filter(d =>
                d.age >= minAge && d.age <= maxAge &&
                d.bmi >= minBMI && d.bmi < maxBMI
            );

            heatmapData.push({
                ageGroup,
                bmiCategory: bmiCat,
                avgCharge: subset.length > 0 ? d3.mean(subset, d => d.charges) : 0,
                count: subset.length
            });
        });
    });

    // Scales
    const xScale = d3.scaleBand()
        .domain(ageGroups)
        .range([0, width])
        .padding(0.05);

    const yScale = d3.scaleBand()
        .domain(bmiCategories)
        .range([0, height])
        .padding(0.05);

    const colorScale = d3.scaleSequential(d3.interpolateInferno)
        .domain([0, d3.max(heatmapData, d => d.avgCharge)]);

    // Draw cells
    g.selectAll('rect')
        .data(heatmapData)
        .join('rect')
        .attr('x', d => xScale(d.ageGroup))
        .attr('y', d => yScale(d.bmiCategory))
        .attr('width', xScale.bandwidth())
        .attr('height', yScale.bandwidth())
        .attr('fill', d => d.count > 0 ? colorScale(d.avgCharge) : '#1e293b')
        .attr('opacity', 0.9);

    // Axes
    g.append('g')
        .attr('transform', `translate(0,${height})`)
        .call(d3.axisBottom(xScale))
        .selectAll('text')
        .style('fill', '#94a3b8')
        .style('font-size', '11px');

    g.append('g')
        .call(d3.axisLeft(yScale))
        .selectAll('text')
        .style('fill', '#94a3b8')
        .style('font-size', '11px');
}

/**
 * Setup filter controls
 */
function setupFilters() {
    // This would setup interactive filters
    // For now, we'll keep it simple
    console.log('Filters ready');
}

/**
 * Show error message
 */
function showError(message) {
    const container = document.querySelector('.dashboard-container');
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.innerHTML = `
        <div class="error-content">
            <h3>⚠️ Error</h3>
            <p>${message}</p>
        </div>
    `;
    container.insertBefore(errorDiv, container.firstChild);
}

// Initialize dashboard when DOM is ready
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initDashboard);
} else {
    initDashboard();
}
