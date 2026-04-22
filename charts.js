let currentDate = new Date();
let dailyChart = null;
let categoryChart = null;
let comparisonChart = null;
let cumulativeChart = null;
let currentTransactions = [];
window.addEventListener('load', function() {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 2500);
});
document.addEventListener('DOMContentLoaded', function() {
    updateMonthDisplay();
    initializeDateInputs();
    loadData();
    initCharts();
    
    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
    document.getElementById('applyDateRange').addEventListener('click', loadData);
    document.getElementById('exportData').addEventListener('click', exportData);
});

function updateMonthDisplay() {
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 
                       'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = monthNames[currentDate.getMonth()];
    const year = currentDate.getFullYear();
    document.getElementById('currentMonth').textContent = `${month} ${year}`;
}
function changeMonth(delta) {
    currentDate.setMonth(currentDate.getMonth() + delta);
    updateMonthDisplay();
        const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const firstDay = `${year}-${month}-01`;
    const lastDay = new Date(year, currentDate.getMonth() + 1, 0).toISOString().split('T')[0];
    
    document.getElementById('dateFrom').value = firstDay;
    document.getElementById('dateTo').value = lastDay;
    
    loadData();
}
function initializeDateInputs() {
    const year = currentDate.getFullYear();
    const month = String(currentDate.getMonth() + 1).padStart(2, '0');
    const firstDay = `${year}-${month}-01`;
    const lastDay = new Date(year, currentDate.getMonth() + 1, 0).toISOString().split('T')[0];
    
    document.getElementById('dateFrom').value = firstDay;
    document.getElementById('dateTo').value = lastDay;
}
function loadData() {
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    
    if (!dateFrom || !dateTo) {
        alert('SELECT DATE RANGE');
        return;
    }
    
    fetch(`pobierz_transakcje_w_zakresie.php?from=${dateFrom}&to=${dateTo}`)
        .then(response => response.json())
        .then(transactions => {
            currentTransactions = transactions;
            updatePeriodSummary(transactions);
            updateCharts(transactions);
            displayTransactions(transactions);
        })
        .catch(error => {
            console.error('Error:', error);
            alert('ERROR LOADING DATA');
        });
}

function updatePeriodSummary(transactions) {
    let income = 0;
    let expenses = 0;
    let count = transactions.length;
    
    transactions.forEach(t => {
        if (t.typ === 'przychod') {
            income += parseFloat(t.kwota);
        } else {
            expenses += parseFloat(t.kwota);
        }
    });
    
    const balance = income - expenses;
    
    animateNumber('periodBalance', balance);
    animateNumber('periodIncome', income);
    animateNumber('periodExpenses', expenses);
    document.getElementById('periodCount').textContent = count;
}
function initCharts() {
    const ctx1 = document.getElementById('dailyChart').getContext('2d');
    dailyChart = new Chart(ctx1, {
        type: 'line',
        data: {
            labels: [],
            datasets: [
                {
                    label: 'INCOME',
                    data: [],
                    borderColor: '#fff',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0
                },
                {
                    label: 'EXPENSES',
                    data: [],
                    borderColor: '#666',
                    backgroundColor: 'transparent',
                    borderWidth: 2,
                    tension: 0.4,
                    pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: { color: '#666', font: { size: 10 } }
                }
            },
            scales: {
                x: { grid: { color: '#222' }, ticks: { color: '#666' } },
                y: { grid: { color: '#222' }, ticks: { color: '#666' } }
            }
        }
    });
    const ctx2 = document.getElementById('categoryChart').getContext('2d');
    categoryChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: ['#fff', '#333', '#666', '#999', '#ccc'],
                borderColor: '#000',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            }
        }
    });
    const ctx3 = document.getElementById('comparisonChart').getContext('2d');
    comparisonChart = new Chart(ctx3, {
        type: 'bar',
        data: {
            labels: ['INCOME', 'EXPENSES', 'BALANCE'],
            datasets: [{
                data: [0, 0, 0],
                backgroundColor: ['#fff', '#666', '#333'],
                borderColor: '#000',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                y: { grid: { color: '#222' }, ticks: { color: '#666' } },
                x: { ticks: { color: '#666' } }
            }
        }
    });
    const ctx4 = document.getElementById('cumulativeChart').getContext('2d');
    cumulativeChart = new Chart(ctx4, {
        type: 'line',
        data: {
            labels: [],
            datasets: [{
                label: 'CUMULATIVE',
                data: [],
                borderColor: '#fff',
                backgroundColor: 'rgba(255,255,255,0.1)',
                borderWidth: 2,
                fill: true,
                tension: 0.4,
                pointRadius: 0
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false }
            },
            scales: {
                x: { grid: { color: '#222' }, ticks: { color: '#666' } },
                y: { grid: { color: '#222' }, ticks: { color: '#666' } }
            }
        }
    });
}
function updateCharts(transactions) {
    if (!transactions.length) return;
    const dailyData = prepareDailyData(transactions);
    dailyChart.data.labels = dailyData.labels;
    dailyChart.data.datasets[0].data = dailyData.income;
    dailyChart.data.datasets[1].data = dailyData.expenses;
    dailyChart.update();
    const expenses = transactions.filter(t => t.typ === 'wydatek');
    const categoryData = {};
    expenses.forEach(e => {
        const cat = e.opis || 'EXPENSE';
        if (!categoryData[cat]) categoryData[cat] = 0;
        categoryData[cat] += parseFloat(e.kwota);
    });
    
    categoryChart.data.labels = Object.keys(categoryData);
    categoryChart.data.datasets[0].data = Object.values(categoryData);
    categoryChart.update();
    
    updateCategoryLegend(categoryData);

    const income = transactions.filter(t => t.typ === 'przychod').reduce((sum, t) => sum + parseFloat(t.kwota), 0);
    const expense = expenses.reduce((sum, t) => sum + parseFloat(t.kwota), 0);
    const balance = income - expense;
    
    comparisonChart.data.datasets[0].data = [income, expense, balance];
    comparisonChart.update();
    const sorted = [...transactions].sort((a, b) => new Date(a.data_transakcji) - new Date(b.data_transakcji));
    let cumulative = 0;
    const cumulativeData = [];
    const cumulativeLabels = [];
    
    sorted.forEach(t => {
        if (t.typ === 'przychod') cumulative += parseFloat(t.kwota);
        else cumulative -= parseFloat(t.kwota);
        cumulativeData.push(cumulative);
        cumulativeLabels.push(t.data_transakcji.split('-').slice(1).join('/'));
    });
    
    cumulativeChart.data.labels = cumulativeLabels;
    cumulativeChart.data.datasets[0].data = cumulativeData;
    cumulativeChart.update();
}
function prepareDailyData(transactions) {
    const dateMap = new Map();
    const start = new Date(document.getElementById('dateFrom').value);
    const end = new Date(document.getElementById('dateTo').value);
    for (let d = new Date(start); d <= end; d.setDate(d.getDate() + 1)) {
        const dateStr = d.toISOString().split('T')[0];
        dateMap.set(dateStr, { income: 0, expenses: 0 });
    }
    transactions.forEach(t => {
        const date = t.data_transakcji;
        const amount = parseFloat(t.kwota);
        if (dateMap.has(date)) {
            if (t.typ === 'przychod') {
                dateMap.get(date).income += amount;
            } else {
                dateMap.get(date).expenses += amount;
            }
        }
    });
    const labels = [];
    const income = [];
    const expenses = [];
    
    const sortedDates = Array.from(dateMap.keys()).sort();
    sortedDates.forEach(date => {
        const [year, month, day] = date.split('-');
        labels.push(`${day}/${month}`);
        income.push(dateMap.get(date).income);
        expenses.push(dateMap.get(date).expenses);
    });
    
    return { labels, income, expenses };
}
function updateCategoryLegend(categoryData) {
    const legend = document.getElementById('categoryLegend');
    const colors = ['#fff', '#333', '#666', '#999', '#ccc'];
    
    let html = '';
    let index = 0;
    for (let [label, value] of Object.entries(categoryData)) {
        html += `
            <div class="legend-item">
                <div class="legend-color" style="background: ${colors[index % colors.length]}"></div>
                <span class="legend-label">${label}:</span>
                <span class="legend-value">${value.toFixed(2)}</span>
            </div>
        `;
        index++;
    }
    
    legend.innerHTML = html || '<div class="legend-item">NO DATA</div>';
}
function displayTransactions(transactions) {
    const list = document.getElementById('periodTransactionsList');
    
    if (!transactions || transactions.length === 0) {
        list.innerHTML = '<div class="empty-list">NO TRANSACTIONS IN THIS PERIOD</div>';
        return;
    }
    
    let html = '';
    transactions.forEach((t, index) => {
        const date = new Date(t.data_transakcji);
        const formattedDate = date.toLocaleDateString('pl-PL').replace(/\./g, '/');
        const opis = t.opis || (t.typ === 'wydatek' ? 'EXPENSE' : 'INCOME');
        
        html += `
            <div class="transaction-item" style="animation-delay: ${index * 0.02}s">
                <div class="transaction-info">
                    <span class="transaction-category">${t.typ === 'wydatek' ? 'OUT' : 'IN'}</span>
                    <span class="transaction-description">${opis}</span>
                    <span class="transaction-date">${formattedDate}</span>
                </div>
                <div class="transaction-amount ${t.typ}">
                    ${t.typ === 'wydatek' ? '−' : '+'}${parseFloat(t.kwota).toFixed(2)}
                </div>
            </div>
        `;
    });
    
    list.innerHTML = html;
}
function exportData() {
    if (!currentTransactions.length) {
        alert('NO DATA TO EXPORT');
        return;
    }
    
    const dateFrom = document.getElementById('dateFrom').value;
    const dateTo = document.getElementById('dateTo').value;
    
    let csv = 'Date,Type,Description,Amount\n';
    
    currentTransactions.forEach(t => {
        const type = t.typ === 'przychod' ? 'INCOME' : 'EXPENSE';
        csv += `${t.data_transakcji},${type},${t.opis || '-'},${t.kwota}\n`;
    });
    
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `budget_${dateFrom}_to_${dateTo}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
}
function animateNumber(elementId, newValue) {
    const element = document.getElementById(elementId);
    const oldValue = parseFloat(element.textContent) || 0;
    const duration = 500;
    const startTime = performance.now();
    
    function updateNumber(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        const currentValue = oldValue + (newValue - oldValue) * progress;
        element.textContent = currentValue.toFixed(2);
        
        if (progress < 1) {
            requestAnimationFrame(updateNumber);
        }
    }
    
    requestAnimationFrame(updateNumber);
}