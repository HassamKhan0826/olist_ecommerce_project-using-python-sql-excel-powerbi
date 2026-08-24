/* ==========================================================================
   Column index reference for ORDERS_DATA rows (see export_dashboard_json.py):
   0 order_id, 1 month, 2 date, 3 customer_state, 4 seller_state, 5 category,
   6 payment_type, 7 status, 8 order_total, 9 delivery_days, 10 review_score,
   11 is_late, 12 is_delivered, 13 is_repeat, 14 approval_hours
   ========================================================================== */

const COL = {
    ORDER_ID: 0, MONTH: 1, DATE: 2, CUST_STATE: 3, SELLER_STATE: 4,
    CATEGORY: 5, PAYMENT: 6, STATUS: 7, TOTAL: 8, DELIVERY_DAYS: 9,
    REVIEW: 10, IS_LATE: 11, IS_DELIVERED: 12, IS_REPEAT: 13, APPROVAL_HRS: 14,
    CUST_ID: 15, SELLER_ID: 16
};

// Lookup: seller_id -> seller_state, built once from SELLER_DATA (small table)
const SELLER_STATE_LOOKUP = new Map(SELLER_DATA.map(r => [r[0], r[1]]));

const POWERBI_PALETTE = ['#01B8AA', '#374649', '#FD625E', '#F2C80F', '#5F6B6D', '#8AD4EB', '#FE9666', '#A66999', '#3599B8', '#DFBFBF'];

Chart.defaults.font.family = '"Segoe UI", -apple-system, BlinkMacSystemFont, sans-serif';
Chart.defaults.font.size = 11;
Chart.defaults.color = '#605E5C';
Chart.defaults.plugins.legend.labels.boxWidth = 12;
Chart.defaults.plugins.legend.labels.padding = 10;

// ---------------------------------------------------------------------
// Filter state
// ---------------------------------------------------------------------
const filters = {
    months: new Set(),
    categories: new Set(),
    sellers: new Set(),
    statuses: new Set(),
    payments: new Set(),
    states: new Set(),
};

let filteredRows = ORDERS_DATA;
const chartInstances = {};

function fmtMoney(v) {
    if (v === null || v === undefined || isNaN(v)) return 'R$ 0';
    return 'R$ ' + v.toLocaleString('en-US', { maximumFractionDigits: 0 });
}
function fmtMoney2(v) {
    if (v === null || v === undefined || isNaN(v)) return 'R$ 0.00';
    return 'R$ ' + v.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}
function fmtNum(v) {
    if (v === null || v === undefined || isNaN(v)) return '0';
    return Math.round(v).toLocaleString('en-US');
}
function fmtPct(v) {
    if (v === null || v === undefined || isNaN(v)) return '0.0%';
    return (v * 100).toFixed(1) + '%';
}
function fmtDays(v) {
    if (v === null || v === undefined || isNaN(v)) return '-';
    return v.toFixed(1) + ' days';
}

// ---------------------------------------------------------------------
// Apply all active filters to ORDERS_DATA
// ---------------------------------------------------------------------
function applyFilters() {
    filteredRows = ORDERS_DATA.filter(row => {
        if (filters.months.size && !filters.months.has(row[COL.MONTH])) return false;
        if (filters.categories.size && !filters.categories.has(row[COL.CATEGORY])) return false;
        if (filters.statuses.size && !filters.statuses.has(row[COL.STATUS])) return false;
        if (filters.payments.size && !filters.payments.has(row[COL.PAYMENT])) return false;
        if (filters.states.size && !filters.states.has(row[COL.CUST_STATE])) return false;
        if (filters.sellers.size && !filters.sellers.has(row[COL.SELLER_ID])) return false;
        return true;
    });
    renderActiveSliceSummary();
    renderCurrentPage();
}

function renderActiveSliceSummary() {
    const el = document.getElementById('activeSliceSummary');
    const parts = [];
    if (filters.months.size) parts.push(`${filters.months.size} month(s)`);
    if (filters.categories.size) parts.push(`${filters.categories.size} categor${filters.categories.size > 1 ? 'ies' : 'y'}`);
    if (filters.statuses.size) parts.push(`${filters.statuses.size} status(es)`);
    if (filters.payments.size) parts.push(`${filters.payments.size} payment type(s)`);
    if (filters.states.size) parts.push(`${filters.states.size} state(s)`);

    if (parts.length === 0) {
        el.innerHTML = `Showing all <b>${filteredRows.length.toLocaleString()}</b> orders (no filters applied)`;
    } else {
        el.innerHTML = `Filtered to <b>${filteredRows.length.toLocaleString()}</b> of ${ORDERS_DATA.length.toLocaleString()} orders &mdash; ${parts.join(', ')}`;
    }
}

// ---------------------------------------------------------------------
// Generic aggregation helpers
// ---------------------------------------------------------------------
function groupSum(rows, keyIdx, valIdx) {
    const m = new Map();
    for (const r of rows) {
        const k = r[keyIdx];
        const v = r[valIdx];
        if (v === null || v === undefined) continue;
        m.set(k, (m.get(k) || 0) + v);
    }
    return m;
}
function groupCount(rows, keyIdx) {
    const m = new Map();
    for (const r of rows) {
        const k = r[keyIdx];
        m.set(k, (m.get(k) || 0) + 1);
    }
    return m;
}
function groupAvg(rows, keyIdx, valIdx) {
    const sums = new Map(), counts = new Map();
    for (const r of rows) {
        const v = r[valIdx];
        if (v === null || v === undefined) continue;
        const k = r[keyIdx];
        sums.set(k, (sums.get(k) || 0) + v);
        counts.set(k, (counts.get(k) || 0) + 1);
    }
    const out = new Map();
    for (const [k, s] of sums) out.set(k, s / counts.get(k));
    return out;
}
function sum(rows, idx) {
    let s = 0;
    for (const r of rows) if (r[idx] !== null && r[idx] !== undefined) s += r[idx];
    return s;
}
function avg(rows, idx) {
    let s = 0, n = 0;
    for (const r of rows) if (r[idx] !== null && r[idx] !== undefined) { s += r[idx]; n++; }
    return n ? s / n : 0;
}
function countWhere(rows, idx, val) {
    let n = 0;
    for (const r of rows) if (r[idx] === val) n++;
    return n;
}

function destroyChart(id) {
    if (chartInstances[id]) { chartInstances[id].destroy(); delete chartInstances[id]; }
}

// ---------------------------------------------------------------------
// PAGE 1: Executive Overview
// ---------------------------------------------------------------------
function renderOverview() {
    const rows = filteredRows;
    const revenue = sum(rows, COL.TOTAL);
    const orderCount = rows.length;
    const uniqueCust = new Set(rows.map(r => r[COL.CUST_ID])).size;
    const aov = orderCount ? revenue / orderCount : 0;
    const delivered = rows.filter(r => r[COL.IS_DELIVERED] === 1);
    const avgDelivery = avg(delivered, COL.DELIVERY_DAYS);
    const avgReview = avg(rows.filter(r => r[COL.REVIEW] !== null), COL.REVIEW);

    document.getElementById('kpiRevenue').textContent = fmtMoney(revenue);
    document.getElementById('kpiOrders').textContent = fmtNum(orderCount);
    document.getElementById('kpiCustomers').textContent = fmtNum(uniqueCust);
    document.getElementById('kpiAOV').textContent = fmtMoney2(aov);
    document.getElementById('kpiAvgDelivery').textContent = fmtDays(avgDelivery);
    document.getElementById('kpiReview').textContent = avgReview.toFixed(2) + ' / 5';

    const months = META.months;
    const revByMonth = groupSum(rows, COL.MONTH, COL.TOTAL);
    const cntByMonth = groupCount(rows, COL.MONTH);
    const revData = months.map(m => revByMonth.get(m) || 0);
    const cntData = months.map(m => cntByMonth.get(m) || 0);

    destroyChart('overview');
    const ctx = document.getElementById('chartOverviewTrend');
    chartInstances['overview'] = new Chart(ctx, {
        data: {
            labels: months,
            datasets: [
                { type: 'bar', label: 'Revenue (R$)', data: revData, backgroundColor: '#118DFF', yAxisID: 'y', order: 2, borderRadius: 2 },
                { type: 'line', label: 'Order Count', data: cntData, borderColor: '#FD625E', backgroundColor: '#FD625E', yAxisID: 'y1', order: 1, tension: 0.3, pointRadius: 2 },
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            interaction: { mode: 'index', intersect: false },
            scales: {
                y: { position: 'left', title: { display: true, text: 'Revenue (R$)' }, grid: { color: '#F0F0F0' } },
                y1: { position: 'right', title: { display: true, text: 'Orders' }, grid: { display: false } },
            },
            plugins: { legend: { position: 'top', align: 'end' } }
        }
    });
}

// ---------------------------------------------------------------------
// PAGE 2: Order & Customer Behavior
// ---------------------------------------------------------------------
function renderBehavior() {
    const rows = filteredRows;
    const orderCount = rows.length;
    const repeatShare = orderCount ? countWhere(rows, COL.IS_REPEAT, 1) / orderCount : 0;
    const uniqueCust = new Set(rows.map(r => r[COL.CUST_ID])).size;
    const ordersPerCust = uniqueCust ? orderCount / uniqueCust : 0;

    document.getElementById('kpiBehOrders').textContent = fmtNum(orderCount);
    document.getElementById('kpiRepeatShare').textContent = fmtPct(repeatShare);
    document.getElementById('kpiBehCustomers').textContent = fmtNum(uniqueCust);
    document.getElementById('kpiOrdersPerCust').textContent = ordersPerCust.toFixed(2);

    const months = META.months;
    const cntByMonth = groupCount(rows, COL.MONTH);
    destroyChart('ordersOverTime');
    chartInstances['ordersOverTime'] = new Chart(document.getElementById('chartOrdersOverTime'), {
        type: 'line',
        data: { labels: months, datasets: [{ label: 'Orders', data: months.map(m => cntByMonth.get(m) || 0), borderColor: '#118DFF', backgroundColor: 'rgba(17,141,255,0.12)', fill: true, tension: 0.3, pointRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#F0F0F0' } } } }
    });

    const payCounts = groupCount(rows, COL.PAYMENT);
    const payLabels = [...payCounts.keys()].sort((a, b) => payCounts.get(b) - payCounts.get(a));
    destroyChart('paymentMethods');
    chartInstances['paymentMethods'] = new Chart(document.getElementById('chartPaymentMethods'), {
        type: 'doughnut',
        data: { labels: payLabels, datasets: [{ data: payLabels.map(l => payCounts.get(l)), backgroundColor: POWERBI_PALETTE }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });

    const statusCounts = groupCount(rows, COL.STATUS);
    const statusLabels = [...statusCounts.keys()].sort((a, b) => statusCounts.get(b) - statusCounts.get(a));
    destroyChart('orderStatus');
    chartInstances['orderStatus'] = new Chart(document.getElementById('chartOrderStatus'), {
        type: 'bar',
        data: { labels: statusLabels, datasets: [{ label: 'Orders', data: statusLabels.map(l => statusCounts.get(l)), backgroundColor: '#01B8AA', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: '#F0F0F0' } } } }
    });

    const repeatCounts = [countWhere(rows, COL.IS_REPEAT, 0), countWhere(rows, COL.IS_REPEAT, 1)];
    destroyChart('repeatBehavior');
    chartInstances['repeatBehavior'] = new Chart(document.getElementById('chartRepeatBehavior'), {
        type: 'doughnut',
        data: { labels: ['One-Time Customer', 'Repeat Customer'], datasets: [{ data: repeatCounts, backgroundColor: ['#5F6B6D', '#01B8AA'] }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right' } } }
    });

    const stateCounts = groupCount(rows, COL.CUST_STATE);
    const topStates = [...stateCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10);
    destroyChart('custByState');
    chartInstances['custByState'] = new Chart(document.getElementById('chartCustByState'), {
        type: 'bar',
        data: { labels: topStates.map(s => s[0]), datasets: [{ label: 'Orders', data: topStates.map(s => s[1]), backgroundColor: '#374649', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#F0F0F0' } } } }
    });
}

// ---------------------------------------------------------------------
// PAGE 3: Delivery & Operations
// ---------------------------------------------------------------------
function renderDelivery() {
    const rows = filteredRows;
    const delivered = rows.filter(r => r[COL.IS_DELIVERED] === 1);
    const avgDays = avg(delivered, COL.DELIVERY_DAYS);
    const lateCount = countWhere(delivered, COL.IS_LATE, 1);
    const onTimeRate = delivered.length ? 1 - lateCount / delivered.length : 0;
    const lateRate = delivered.length ? lateCount / delivered.length : 0;
    const avgApproval = avg(rows, COL.APPROVAL_HRS);

    document.getElementById('kpiDelAvgDays').textContent = fmtDays(avgDays);
    document.getElementById('kpiOnTimeRate').textContent = fmtPct(onTimeRate);
    document.getElementById('kpiLateRate').textContent = fmtPct(lateRate);
    document.getElementById('kpiApprovalTime').textContent = avgApproval.toFixed(1) + ' hrs';

    const stateCounts = groupCount(delivered, COL.CUST_STATE);
    const topStates = [...stateCounts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 10).map(s => s[0]);
    const lateByState = groupAvg(delivered.map(r => [r[COL.CUST_STATE], r[COL.IS_LATE]]), 0, 1);
    destroyChart('lateByState');
    chartInstances['lateByState'] = new Chart(document.getElementById('chartLateByState'), {
        type: 'bar',
        data: { labels: topStates, datasets: [{ label: 'Late Rate', data: topStates.map(s => (lateByState.get(s) || 0) * 100), backgroundColor: '#FD625E', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false }, tooltip: { callbacks: { label: c => c.raw.toFixed(1) + '%' } } }, scales: { y: { ticks: { callback: v => v + '%' }, grid: { color: '#F0F0F0' } } } }
    });

    const buckets = [
        { label: '0-5 days', min: 0, max: 5 },
        { label: '6-10 days', min: 6, max: 10 },
        { label: '11-15 days', min: 11, max: 15 },
        { label: '16-20 days', min: 16, max: 20 },
        { label: '21-30 days', min: 21, max: 30 },
        { label: '30+ days', min: 31, max: Infinity },
    ];
    const bucketCounts = buckets.map(b => delivered.filter(r => r[COL.DELIVERY_DAYS] >= b.min && r[COL.DELIVERY_DAYS] <= b.max).length);
    destroyChart('deliveryDist');
    chartInstances['deliveryDist'] = new Chart(document.getElementById('chartDeliveryDist'), {
        type: 'bar',
        data: { labels: buckets.map(b => b.label), datasets: [{ label: 'Orders', data: bucketCounts, backgroundColor: '#8AD4EB', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#F0F0F0' } } } }
    });

    const reviewBuckets = [
        { label: '0-10 days', min: 0, max: 10 },
        { label: '11-20 days', min: 11, max: 20 },
        { label: '21-30 days', min: 21, max: 30 },
        { label: '30+ days', min: 31, max: Infinity },
    ];
    const reviewByBucket = reviewBuckets.map(b => {
        const subset = delivered.filter(r => r[COL.DELIVERY_DAYS] >= b.min && r[COL.DELIVERY_DAYS] <= b.max && r[COL.REVIEW] !== null);
        return avg(subset, COL.REVIEW);
    });
    destroyChart('reviewByDelivery');
    chartInstances['reviewByDelivery'] = new Chart(document.getElementById('chartReviewByDelivery'), {
        type: 'bar',
        data: { labels: reviewBuckets.map(b => b.label), datasets: [{ label: 'Avg Review Score', data: reviewByBucket, backgroundColor: '#F2C80F', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { min: 0, max: 5, grid: { color: '#F0F0F0' } } } }
    });

    const months = META.months;
    const deliveryByMonth = groupAvg(delivered, COL.MONTH, COL.DELIVERY_DAYS);
    destroyChart('deliveryTrend');
    chartInstances['deliveryTrend'] = new Chart(document.getElementById('chartDeliveryTrend'), {
        type: 'line',
        data: { labels: months, datasets: [{ label: 'Avg Delivery Days', data: months.map(m => deliveryByMonth.get(m) || null), borderColor: '#FE9666', backgroundColor: 'rgba(254,150,102,0.12)', fill: true, tension: 0.3, pointRadius: 2, spanGaps: true }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { display: false } }, scales: { y: { grid: { color: '#F0F0F0' } } } }
    });
}

// ---------------------------------------------------------------------
// PAGE 4: Seller Performance
// ---------------------------------------------------------------------
let sellerSort = { key: '3', dir: 'desc' };

// Aggregate seller performance directly from the currently filtered orders,
// so every active filter (date, category, status, payment, state) cross-
// filters this page too - not just the dedicated Seller filter.
// Note: revenue here is the ORDER total attributed to each order's primary
// seller (the seller with the most revenue in that order). This slightly
// overstates revenue for the ~1.3% of orders that ship from more than one
// seller, and is the tradeoff that makes full cross-filtering possible on
// a client-side dashboard - see README notes in the delivered workbook for
// the true item-level revenue split.
function getFilteredSellerData() {
    const revBySeller = groupSum(filteredRows, COL.SELLER_ID, COL.TOTAL);
    const ordersBySeller = groupCount(filteredRows, COL.SELLER_ID);
    const reviewBySeller = groupAvg(filteredRows.filter(r => r[COL.REVIEW] !== null), COL.SELLER_ID, COL.REVIEW);
    const deliveryBySeller = groupAvg(filteredRows.filter(r => r[COL.IS_DELIVERED] === 1), COL.SELLER_ID, COL.DELIVERY_DAYS);

    const out = [];
    for (const [sellerId, revenue] of revBySeller) {
        if (!sellerId) continue;
        out.push([
            sellerId,
            SELLER_STATE_LOOKUP.get(sellerId) || '-',
            ordersBySeller.get(sellerId) || 0,
            revenue,
            ordersBySeller.get(sellerId) || 0,
            reviewBySeller.get(sellerId) || 0,
            deliveryBySeller.get(sellerId) || 0,
        ]);
    }
    return out;
}

function renderSellers() {
    const data = getFilteredSellerData();
    const activeSellers = data.length;
    const totalRev = data.reduce((s, r) => s + r[3], 0);
    const avgRev = activeSellers ? totalRev / activeSellers : 0;
    const reviewedSellers = data.filter(r => r[5] > 0);
    const avgReview = reviewedSellers.length ? reviewedSellers.reduce((s, r) => s + r[5], 0) / reviewedSellers.length : 0;

    document.getElementById('kpiActiveSellers').textContent = fmtNum(activeSellers);
    document.getElementById('kpiAvgSellerRev').textContent = fmtMoney(avgRev);
    document.getElementById('kpiAvgSellerReview').textContent = avgReview.toFixed(2) + ' / 5';

    const sorted = [...data].sort((a, b) => b[3] - a[3]);
    const top10 = sorted.slice(0, 10);
    destroyChart('topSellers');
    chartInstances['topSellers'] = new Chart(document.getElementById('chartTopSellers'), {
        type: 'bar',
        data: { labels: top10.map(r => r[0].slice(0, 8) + '\u2026'), datasets: [{ label: 'Revenue', data: top10.map(r => r[3]), backgroundColor: '#01B8AA', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: '#F0F0F0' } } } }
    });

    const eligible = data.filter(r => r[2] >= 5);
    const bottom10 = [...eligible].sort((a, b) => a[3] - b[3]).slice(0, 10);
    destroyChart('bottomSellers');
    chartInstances['bottomSellers'] = new Chart(document.getElementById('chartBottomSellers'), {
        type: 'bar',
        data: { labels: bottom10.map(r => r[0].slice(0, 8) + '\u2026'), datasets: [{ label: 'Revenue', data: bottom10.map(r => r[3]), backgroundColor: '#FD625E', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: '#F0F0F0' } } } }
    });

    renderSellerTable(data);
}

function renderSellerTable(data) {
    const keyIdx = sellerSort.key === 'rank' ? 3 : parseInt(sellerSort.key);
    const sorted = [...data].sort((a, b) => sellerSort.dir === 'desc' ? b[keyIdx] - a[keyIdx] : a[keyIdx] - b[keyIdx]);
    const top = sorted.slice(0, 200);
    const tbody = document.getElementById('tableSellersBody');
    tbody.innerHTML = top.map((r, i) => `
        <tr>
            <td>${i + 1}</td>
            <td class="mono">${r[0].slice(0, 12)}&hellip;</td>
            <td>${r[1] || '-'}</td>
            <td>${fmtMoney2(r[3])}</td>
            <td>${fmtNum(r[4])}</td>
            <td>${r[5] ? r[5].toFixed(2) : '-'}</td>
            <td>${r[6] ? r[6].toFixed(1) : '-'}</td>
        </tr>
    `).join('');
}

// ---------------------------------------------------------------------
// PAGE 5: Product & Category Performance
// ---------------------------------------------------------------------
let categorySort = { key: '2', dir: 'desc' };

// Aggregate category performance directly from the currently filtered
// orders (using each order's primary/dominant category), so every active
// filter cross-filters this page too. Units Sold here is ORDER count
// attributed to that category, not true item-level unit count (see README
// notes in the delivered workbook) - this tradeoff is what makes full
// client-side cross-filtering possible without shipping the full 112,650-
// row item-level table to the browser.
function getFilteredCategoryData() {
    const revByCat = groupSum(filteredRows, COL.CATEGORY, COL.TOTAL);
    const ordersByCat = groupCount(filteredRows, COL.CATEGORY);
    const out = [];
    for (const [cat, revenue] of revByCat) {
        out.push([cat, ordersByCat.get(cat) || 0, revenue, 0]);
    }
    // Avg freight not available at order-grain without item-level data;
    // approximate using the static category-level average as a reference.
    const freightLookup = new Map(CATEGORY_DATA.map(r => [r[0], r[3]]));
    for (const row of out) row[3] = freightLookup.get(row[0]) || 0;
    return out;
}

function renderProducts() {
    const data = getFilteredCategoryData();
    const totalRev = data.reduce((s, r) => s + r[2], 0);
    const topCat = [...data].sort((a, b) => b[2] - a[2])[0];
    const avgFreightRatio = data.length ? data.reduce((s, r) => s + (r[3] / (r[2] / Math.max(r[1], 1))), 0) / data.length : 0;

    document.getElementById('kpiCategories').textContent = fmtNum(data.length);
    document.getElementById('kpiTopCategory').textContent = topCat ? topCat[0] : '-';
    document.getElementById('kpiFreightRatio').textContent = fmtPct(Math.min(avgFreightRatio, 1));

    const sorted = [...data].sort((a, b) => b[2] - a[2]);
    const top10 = sorted.slice(0, 10);
    destroyChart('topCategories');
    chartInstances['topCategories'] = new Chart(document.getElementById('chartTopCategories'), {
        type: 'bar',
        data: { labels: top10.map(r => r[0]), datasets: [{ label: 'Revenue', data: top10.map(r => r[2]), backgroundColor: '#118DFF', borderRadius: 2 }] },
        options: { responsive: true, maintainAspectRatio: false, indexAxis: 'y', plugins: { legend: { display: false } }, scales: { x: { grid: { color: '#F0F0F0' } } } }
    });

    const top8 = sorted.slice(0, 8);
    const otherRev = sorted.slice(8).reduce((s, r) => s + r[2], 0);
    const shareLabels = [...top8.map(r => r[0]), 'Other'];
    const shareData = [...top8.map(r => r[2]), otherRev];
    destroyChart('categoryShare');
    chartInstances['categoryShare'] = new Chart(document.getElementById('chartCategoryShare'), {
        type: 'doughnut',
        data: { labels: shareLabels, datasets: [{ data: shareData, backgroundColor: POWERBI_PALETTE }] },
        options: { responsive: true, maintainAspectRatio: false, plugins: { legend: { position: 'right', labels: { boxWidth: 10, font: { size: 10 } } } } }
    });

    renderCategoryTable(data);
}

function renderCategoryTable(data) {
    const keyIdx = categorySort.key === 'rank' ? 2 : parseInt(categorySort.key);
    const sorted = [...data].sort((a, b) => categorySort.dir === 'desc' ? b[keyIdx] - a[keyIdx] : a[keyIdx] - b[keyIdx]);
    const tbody = document.getElementById('tableCategoriesBody');
    tbody.innerHTML = sorted.map((r, i) => `
        <tr>
            <td>${i + 1}</td>
            <td>${r[0]}</td>
            <td>${fmtNum(r[1])}</td>
            <td>${fmtMoney2(r[2])}</td>
            <td>${fmtMoney2(r[3])}</td>
        </tr>
    `).join('');
}

// ---------------------------------------------------------------------
// Page navigation
// ---------------------------------------------------------------------
const pageRenderers = {
    overview: renderOverview,
    behavior: renderBehavior,
    delivery: renderDelivery,
    sellers: renderSellers,
    products: renderProducts,
};
let currentPage = 'overview';

function renderCurrentPage() {
    pageRenderers[currentPage]();
}

document.querySelectorAll('.nav-item').forEach(item => {
    item.addEventListener('click', () => {
        document.querySelectorAll('.nav-item').forEach(i => i.classList.remove('active'));
        item.classList.add('active');
        document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
        currentPage = item.dataset.page;
        document.getElementById('page-' + currentPage).classList.add('active');
        renderCurrentPage();
    });
});

// ---------------------------------------------------------------------
// Filter panel builders
// ---------------------------------------------------------------------
function buildCheckboxPanel(panelId, listId, options, filterSet, btnId, labelPrefix, onChange) {
    const list = document.getElementById(listId);
    list.innerHTML = options.map(opt => `
        <label class="filter-panel-item">
            <input type="checkbox" value="${opt}" ${filterSet.has(opt) ? 'checked' : ''}>
            <span>${opt}</span>
        </label>
    `).join('');
    list.querySelectorAll('input').forEach(cb => {
        cb.addEventListener('change', () => {
            if (cb.checked) filterSet.add(cb.value); else filterSet.delete(cb.value);
            updateFilterButton(btnId, labelPrefix, filterSet);
            onChange();
        });
    });
}

function updateFilterButton(btnId, label, filterSet) {
    const btn = document.getElementById(btnId);
    if (filterSet.size > 0) {
        btn.classList.add('has-selection');
        btn.innerHTML = `${label} <span class="count">${filterSet.size}</span> <span class="caret">&#9662;</span>`;
    } else {
        btn.classList.remove('has-selection');
        btn.innerHTML = `${label} <span class="caret">&#9662;</span>`;
    }
}

function togglePanel(panelId) {
    const panel = document.getElementById(panelId);
    const isOpen = panel.classList.contains('open');
    document.querySelectorAll('.filter-panel').forEach(p => p.classList.remove('open'));
    if (!isOpen) panel.classList.add('open');
}

document.addEventListener('click', e => {
    if (!e.target.closest('.filter-group')) {
        document.querySelectorAll('.filter-panel').forEach(p => p.classList.remove('open'));
    }
});

function initFilters() {
    buildCheckboxPanel('panelMonth', 'panelMonth', META.months, filters.months, 'btnMonth', 'Date', applyFilters);
    buildCheckboxPanel('panelCategory', 'listCategory', META.categories, filters.categories, 'btnCategory', 'Category', applyFilters);
    buildCheckboxPanel('panelSeller', 'listSeller', META.top_sellers, filters.sellers, 'btnSeller', 'Seller', applyFilters);
    buildCheckboxPanel('panelStatus', 'panelStatus', META.statuses, filters.statuses, 'btnStatus', 'Order Status', applyFilters);
    buildCheckboxPanel('panelPayment', 'panelPayment', META.payment_types, filters.payments, 'btnPayment', 'Payment Type', applyFilters);
    buildCheckboxPanel('panelState', 'listState', META.states, filters.states, 'btnState', 'Customer State', applyFilters);

    document.getElementById('btnMonth').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelMonth'); });
    document.getElementById('btnCategory').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelCategory'); });
    document.getElementById('btnSeller').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelSeller'); });
    document.getElementById('btnStatus').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelStatus'); });
    document.getElementById('btnPayment').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelPayment'); });
    document.getElementById('btnState').addEventListener('click', e => { e.stopPropagation(); togglePanel('panelState'); });

    document.getElementById('searchCategory').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('#listCategory .filter-panel-item').forEach(item => {
            item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
    });
    document.getElementById('searchSeller').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('#listSeller .filter-panel-item').forEach(item => {
            item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
    });
    document.getElementById('searchState').addEventListener('input', e => {
        const q = e.target.value.toLowerCase();
        document.querySelectorAll('#listState .filter-panel-item').forEach(item => {
            item.style.display = item.textContent.toLowerCase().includes(q) ? '' : 'none';
        });
    });

    document.getElementById('btnClearFilters').addEventListener('click', () => {
        filters.months.clear(); filters.categories.clear(); filters.sellers.clear();
        filters.statuses.clear(); filters.payments.clear(); filters.states.clear();
        updateFilterButton('btnMonth', 'Date', filters.months);
        updateFilterButton('btnCategory', 'Category', filters.categories);
        updateFilterButton('btnSeller', 'Seller', filters.sellers);
        updateFilterButton('btnStatus', 'Order Status', filters.statuses);
        updateFilterButton('btnPayment', 'Payment Type', filters.payments);
        updateFilterButton('btnState', 'Customer State', filters.states);
        document.querySelectorAll('.filter-panel input[type=checkbox]').forEach(cb => cb.checked = false);
        applyFilters();
    });
}

// ---------------------------------------------------------------------
// Table sort handlers
// ---------------------------------------------------------------------
document.getElementById('tableSellers').querySelectorAll('th').forEach(th => {
    th.addEventListener('click', () => {
        const key = th.dataset.key;
        sellerSort.dir = (sellerSort.key === key && sellerSort.dir === 'desc') ? 'asc' : 'desc';
        sellerSort.key = key;
        renderSellerTable(getFilteredSellerData());
    });
});
document.getElementById('tableCategories').querySelectorAll('th').forEach(th => {
    th.addEventListener('click', () => {
        const key = th.dataset.key;
        categorySort.dir = (categorySort.key === key && categorySort.dir === 'desc') ? 'asc' : 'desc';
        categorySort.key = key;
        renderCategoryTable(getFilteredCategoryData());
    });
});

// ---------------------------------------------------------------------
// Init
// ---------------------------------------------------------------------
window.addEventListener('DOMContentLoaded', () => {
    document.getElementById('rowCountFooter').textContent = `${META.row_count.toLocaleString()} orders \u00b7 ${META.category_count} categories \u00b7 ${META.seller_count.toLocaleString()} sellers`;
    initFilters();
    renderActiveSliceSummary();
    renderOverview();
    document.getElementById('loadingScreen').style.display = 'none';
    document.getElementById('app').style.display = 'flex';
});
