
let currentDate = new Date();
let isLoading = false;
let editingId = null;
let expensesChart = null;
let incomeChart = null;

window.addEventListener('load', function() {
    setTimeout(() => {
        document.getElementById('loader').classList.add('hidden');
    }, 3500);
});

document.addEventListener('DOMContentLoaded', function() {
    updateMonthDisplay();
    loadBudget();
    loadAllTransactions();
    loadSummary();
    updateCurrentBalance();
    initCharts();
    
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('transactionDate').value = today;
    
    document.getElementById('saveBudgetBtn').addEventListener('click', saveBudget);
    document.getElementById('transactionForm').addEventListener('submit', handleTransactionSubmit);
    document.getElementById('prevMonth').addEventListener('click', () => changeMonth(-1));
    document.getElementById('nextMonth').addEventListener('click', () => changeMonth(1));
});

function updateMonthDisplay() {
    const monthNames = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 
                       'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
    const month = monthNames[currentDate.getMonth()];
    const year = currentDate.getFullYear();
    document.getElementById('currentMonth').textContent = `${month} ${year}`;
}
function changeMonth(delta) {
    if (isLoading) return;
    currentDate.setMonth(currentDate.getMonth() + delta);
    updateMonthDisplay();
}

function setButtonLoading(button, loading) {
    if (loading) {
        button.classList.add('loading');
        button.disabled = true;
    } else {
        button.classList.remove('loading');
        button.disabled = false;
    }
}

function saveBudget() {
    const button = document.getElementById('saveBudgetBtn');
    setButtonLoading(button, true);
    
    const budgetInput = document.getElementById('budgetInput');
    const budget = parseFloat(budgetInput.value);
    
    if (isNaN(budget) || budget <= 0) {
        alert('ENTER VALID AMOUNT');
        setButtonLoading(button, false);
        return;
    }
    
    fetch('ustaw_budzet.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ budzet: budget })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            budgetInput.value = '';
            return Promise.all([loadBudget(), loadSummary(), updateCurrentBalance()]);
        } else {
            alert('ERROR SAVING BUDGET');
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('CONNECTION ERROR');
    })
    .finally(() => {
        setButtonLoading(button, false);
    });
}

function loadBudget() {
    return fetch('pobierz_budzet.php')
        .then(response => response.json())
        .then(data => {
            document.getElementById('budgetAmount').textContent = data.budzet.toFixed(2);
        });
}


function handleTransactionSubmit(event) {
    event.preventDefault();
    
    const button = document.getElementById('addTransactionBtn');
    setButtonLoading(button, true);
    
    const type = document.getElementById('transactionType').value;
    const amount = parseFloat(document.getElementById('transactionAmount').value);
    const date = document.getElementById('transactionDate').value;
    const description = document.getElementById('transactionDescription').value;
    
    if (!type || isNaN(amount) || amount <= 0 || !date) {
        alert('FILL ALL REQUIRED FIELDS');
        setButtonLoading(button, false);
        return;
    }
    
    const url = editingId ? 'edytuj_transakcje.php' : 'dodaj_transakcje.php';
    const data = {
        typ: type,
        kwota: amount,
        data_transakcji: date,
        opis: description
    };
    
    if (editingId) {
        data.id = editingId;
    }
    
    fetch(url, {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify(data)
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            document.getElementById('transactionForm').reset();
            document.getElementById('transactionDate').value = new Date().toISOString().split('T')[0];
            document.getElementById('addTransactionBtn').textContent = 'ADD TRANSACTION →';
            editingId = null;
            
            return Promise.all([
                loadAllTransactions(),
                loadSummary(),
                updateCurrentBalance(),
                updateCharts()
            ]);
        } else {
            alert('ERROR: ' + (data.error || 'UNKNOWN ERROR'));
        }
    })
    .catch(error => {
        console.error('Error:', error);
        alert('CONNECTION ERROR');
    })
    .finally(() => {
        setButtonLoading(button, false);
    });
}

function loadAllTransactions() {
    return fetch('pobierz_wszystkie_transakcje.php')
        .then(response => response.json())
        .then(transactions => {
            displayTransactions(transactions);
            return transactions;
        })
        .catch(error => {
            console.error('Error:', error);
            document.getElementById('transactionsList').innerHTML = '<div class="empty-list">NO TRANSACTIONS</div>';
            return [];
        });
}

function displayTransactions(transactions) {
    const list = document.getElementById('transactionsList');
    
    if (!transactions || transactions.length === 0) {
        list.innerHTML = '<div class="empty-list">NO TRANSACTIONS</div>';
        return;
    }
    
    let html = '';
    transactions.forEach((t, index) => {
        const date = new Date(t.data_transakcji);
        const formattedDate = date.toLocaleDateString('pl-PL').replace(/\./g, '/');
        const opis = t.opis || (t.typ === 'wydatek' ? 'EXPENSE' : 'INCOME');
        
        html += `
            <div class="transaction-item" data-id="${t.id}" style="animation-delay: ${index * 0.03}s">
                <div class="transaction-info">
                    <span class="transaction-category">${t.typ === 'wydatek' ? 'OUT' : 'IN'}</span>
                    <span class="transaction-description">${opis}</span>
                    <span class="transaction-date">${formattedDate}</span>
                </div>
                <div class="transaction-amount ${t.typ}">
                    ${t.typ === 'wydatek' ? '−' : '+'}${parseFloat(t.kwota).toFixed(2)}
                </div>
                <div class="transaction-actions">
                    <button class="edit-btn" onclick="editTransaction(${t.id})">✎</button>
                    <button class="delete-btn" onclick="deleteTransaction(${t.id})">✕</button>
                </div>
            </div>
        `;
    });
    
    list.innerHTML = html;
}

function editTransaction(id) {
    fetch(`pobierz_transakcje.php?id=${id}`)
        .then(response => response.json())
        .then(transaction => {
            if (transaction) {
                document.getElementById('transactionType').value = transaction.typ;
                document.getElementById('transactionAmount').value = transaction.kwota;
                document.getElementById('transactionDate').value = transaction.data_transakcji;
                document.getElementById('transactionDescription').value = transaction.opis || '';
                document.getElementById('addTransactionBtn').textContent = 'UPDATE →';
                editingId = id;
                
                document.querySelector('.add-transaction-section').scrollIntoView({ behavior: 'smooth' });
            }
        });
}

function deleteTransaction(id) {
    if (!confirm('DELETE TRANSACTION?')) return;
    
    fetch('usun_transakcje.php', {
        method: 'POST',
        headers: {
            'Content-Type': 'application/json',
        },
        body: JSON.stringify({ id: id })
    })
    .then(response => response.json())
    .then(data => {
        if (data.success) {
            loadAllTransactions();
            loadSummary();
            updateCurrentBalance();
            updateCharts();
        } else {
            alert('DELETE ERROR');
        }
    });
}

function loadSummary() {
    return fetch('podsumowanie_globalne.php')
        .then(response => response.json())
        .then(data => {
            animateNumber('budgetAmount', data.budzet);
            animateNumber('expensesAmount', data.wydatki);
            animateNumber('incomeAmount', data.przychody);
            animateNumber('remainingAmount', data.pozostalo);
            
            const procentWykorzystania = data.procent_wykorzystania;
            const budgetElement = document.getElementById('budgetPercentage');
            const progressFill = document.getElementById('budgetProgress');
            const progressLabel = document.querySelector('.progress-label');
            
            if (data.budzet === 0) {
                budgetElement.textContent = 'NO BUDGET';
                progressFill.style.width = '0%';
                return;
            }
            
            let widthPercentage = Math.min(procentWykorzystania, 100);
            progressFill.style.width = widthPercentage + '%';
            
            if (procentWykorzystania >= 100) {
                budgetElement.textContent = procentWykorzystania.toFixed(1) + '% ⚠️';
                budgetElement.style.color = '#ff0000';
                progressFill.style.background = '#ff0000';
                progressLabel.classList.add('warning');
                
                let overflowBar = document.querySelector('.progress-overflow');
                if (!overflowBar) {
                    overflowBar = document.createElement('div');
                    overflowBar.className = 'progress-overflow';
                    document.querySelector('.progress-bar').appendChild(overflowBar);
                }
                const overflow = Math.min(procentWykorzystania - 100, 100);
                overflowBar.style.width = overflow + '%';
                overflowBar.style.left = '100%';
                
            } else if (procentWykorzystania >= 80) {
                budgetElement.textContent = procentWykorzystania.toFixed(1) + '%';
                budgetElement.style.color = '#ffaa00';
                progressFill.style.background = '#ffaa00';
                progressLabel.classList.remove('warning');
                
                const overflowBar = document.querySelector('.progress-overflow');
                if (overflowBar) overflowBar.style.width = '0%';
                
            } else {
                budgetElement.textContent = procentWykorzystania.toFixed(1) + '%';
                budgetElement.style.color = '#fff';
                progressFill.style.background = '#fff';
                progressLabel.classList.remove('warning');
                
                const overflowBar = document.querySelector('.progress-overflow');
                if (overflowBar) overflowBar.style.width = '0%';
            }
        });
}

function updateCurrentBalance() {
    fetch('pobierz_wszystkie_transakcje.php')
        .then(response => response.json())
        .then(transactions => {
            let balance = 0;
            transactions.forEach(t => {
                if (t.typ === 'przychod') {
                    balance += parseFloat(t.kwota);
                } else {
                    balance -= parseFloat(t.kwota);
                }
            });
            
            const balanceElement = document.getElementById('currentBalance');
            const trendElement = document.getElementById('balanceTrend');
            
            animateNumber('currentBalance', balance);
            
            if (balance > 0) {
                trendElement.textContent = '↑ POSITIVE';
                trendElement.style.color = '#fff';
            } else if (balance < 0) {
                trendElement.textContent = '↓ NEGATIVE';
                trendElement.style.color = '#ff0000';
            } else {
                trendElement.textContent = '→ ZERO';
                trendElement.style.color = '#666';
            }
        });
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

function initCharts() {
    const ctx1 = document.getElementById('expensesChart').getContext('2d');
    const ctx2 = document.getElementById('incomeChart').getContext('2d');
    
    expensesChart = new Chart(ctx1, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#ffffff',
                    '#333333',
                    '#666666',
                    '#999999',
                    '#cccccc'
                ],
                borderColor: '#000000',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'EXPENSES',
                    color: '#666',
                    font: {
                        size: 10,
                        weight: 400,
                        family: 'Inter'
                    },
                    padding: {
                        bottom: 20
                    }
                }
            }
        }
    });
    
    incomeChart = new Chart(ctx2, {
        type: 'doughnut',
        data: {
            labels: [],
            datasets: [{
                data: [],
                backgroundColor: [
                    '#ffffff',
                    '#333333',
                    '#666666',
                    '#999999',
                    '#cccccc'
                ],
                borderColor: '#000000',
                borderWidth: 1
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: true,
            plugins: {
                legend: {
                    display: false
                },
                title: {
                    display: true,
                    text: 'INCOME',
                    color: '#666',
                    font: {
                        size: 10,
                        weight: 400,
                        family: 'Inter'
                    },
                    padding: {
                        bottom: 20
                    }
                }
            }
        }
    });
    
    updateCharts();
}

function updateCharts() {
    fetch('pobierz_wszystkie_transakcje.php')
        .then(response => response.json())
        .then(transactions => {
            const expenses = transactions.filter(t => t.typ === 'wydatek');
            const income = transactions.filter(t => t.typ === 'przychod');
            
            const expensesByDesc = {};
            expenses.forEach(e => {
                const desc = e.opis || 'EXPENSE';
                if (!expensesByDesc[desc]) expensesByDesc[desc] = 0;
                expensesByDesc[desc] += parseFloat(e.kwota);
            });
            
            const incomeByDesc = {};
            income.forEach(i => {
                const desc = i.opis || 'INCOME';
                if (!incomeByDesc[desc]) incomeByDesc[desc] = 0;
                incomeByDesc[desc] += parseFloat(i.kwota);
            });
            
            if (expensesChart) {
                expensesChart.data.labels = Object.keys(expensesByDesc);
                expensesChart.data.datasets[0].data = Object.values(expensesByDesc);
                expensesChart.update();
            }
            
            if (incomeChart) {
                incomeChart.data.labels = Object.keys(incomeByDesc);
                incomeChart.data.datasets[0].data = Object.values(incomeByDesc);
                incomeChart.update();
            }
            
            updateLegend('expensesLegend', expensesByDesc);
            updateLegend('incomeLegend', incomeByDesc);
        });
}

function updateLegend(elementId, data) {
    const legend = document.getElementById(elementId);
    const colors = ['#ffffff', '#333333', '#666666', '#999999', '#cccccc'];
    
    let html = '';
    let index = 0;
    for (let [label, value] of Object.entries(data)) {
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

window.debug = function() {
    console.log('Current Date:', currentDate);
}