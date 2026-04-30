const entries = [
  { category: 'Beverages', product: 'Coca-Cola 1.5L', store: 'Fresco Saburtalo', price: 3.2, status: 'In Stock', timestamp: '2026-04-30 09:30' },
  { category: 'Beverages', product: 'Coca-Cola 1.5L', store: 'Carrefour Vazisubani', price: 2.85, status: 'In Stock', timestamp: '2026-04-30 08:45' },
  { category: 'Beverages', product: 'Coca-Cola 1.5L', store: 'Populi Vake', price: 3.9, status: 'In Stock', timestamp: '2026-04-30 09:10' },
  { category: 'Beverages', product: 'Borjomi 0.5L', store: 'Fresco Saburtalo', price: 1.8, status: 'In Stock', timestamp: '2026-04-30 10:05' },
  { category: 'Beverages', product: 'Borjomi 0.5L', store: 'Carrefour Vazisubani', price: 1.5, status: 'In Stock', timestamp: '2026-04-30 10:15' },
  { category: 'Groceries', product: 'Bread (Shotis Puri)', store: 'Carrefour Vazisubani', price: 0.95, status: 'In Stock', timestamp: '2026-04-30 07:50' },
  { category: 'Groceries', product: 'Bread (Shotis Puri)', store: 'Goodwill Gldani', price: 0.9, status: 'In Stock', timestamp: '2026-04-30 08:05' },
  { category: 'Groceries', product: 'Eggs 10pcs', store: 'Fresco Saburtalo', price: 6.5, status: 'In Stock', timestamp: '2026-04-30 07:20' },
  { category: 'Groceries', product: 'Eggs 10pcs', store: 'Goodwill Gldani', price: 7.1, status: 'In Stock', timestamp: '2026-04-30 07:40' },
  { category: 'Pharmacy', product: 'Paracetamol 500mg x10', store: 'Aversi Saburtalo', price: 2.9, status: 'In Stock', timestamp: '2026-04-30 11:00' },
  { category: 'Pharmacy', product: 'Paracetamol 500mg x10', store: 'PSP Isani', price: 4.2, status: 'In Stock', timestamp: '2026-04-30 11:20' },
  { category: 'Pharmacy', product: 'Pain Relief Syrup', store: 'Aversi Saburtalo', price: 3.5, status: 'Out of stock', timestamp: '2026-04-30 11:40' },
];

const tableBody = document.getElementById('product-table-body');
const summaryText = document.getElementById('summary-text');
const greenZone = document.getElementById('green-zone');
const redZone = document.getElementById('red-zone');
const jsonOutput = document.getElementById('json-output');
const exportButton = document.getElementById('export-json');
const refreshButton = document.getElementById('refresh-analysis');
const searchInput = document.getElementById('product-search');
const productSelect = document.getElementById('product-select');
const metricEntries = document.getElementById('metric-entries');
const metricProducts = document.getElementById('metric-products');
const metricStores = document.getElementById('metric-stores');
const detailTitle = document.getElementById('detail-title');
const detailDescription = document.getElementById('detail-description');

const invalidStatuses = ['Out of stock', 'Call failed', 'Missing data'];
let selectedProduct = '';
let searchQuery = '';

function sanitizeEntries(items) {
  return items.filter((item) => {
    return item.status === 'In Stock' && Number.isFinite(item.price);
  });
}

function getUniqueProducts(validItems) {
  return Array.from(new Set(validItems.map((item) => item.product))).sort();
}

function filterItems(validItems) {
  const query = searchQuery.trim().toLowerCase();
  return validItems.filter((item) => {
    const matchesProduct = !selectedProduct || item.product === selectedProduct;
    const matchesSearch = !query || item.product.toLowerCase().includes(query) || item.store.toLowerCase().includes(query);
    return matchesProduct && matchesSearch;
  });
}

function renderProductOptions(validItems) {
  const products = getUniqueProducts(validItems);
  productSelect.innerHTML = '<option value="">All products</option>' +
    products.map((product) => `<option value="${product}">${product}</option>`).join('');
  if (selectedProduct) {
    productSelect.value = selectedProduct;
  }
}

function buildStructuredOutput(validItems) {
  const groups = {};
  validItems.forEach((item) => {
    const key = `${item.category}||${item.product}`;
    groups[key] = groups[key] || { category: item.category, product: item.product, entries: [] };
    groups[key].entries.push(item);
  });

  return Object.values(groups).map((group) => {
    const sorted = group.entries.slice().sort((a, b) => a.price - b.price);
    const lowest = sorted[0];
    const highest = sorted[sorted.length - 1];
    const gap = ((highest.price - lowest.price) / lowest.price) * 100;

    return {
      category: group.category,
      product: group.product,
      lowest_price: { store: lowest.store, price: lowest.price },
      highest_price: { store: highest.store, price: highest.price },
      price_gap_percentage: `${gap.toFixed(1)}%`,
      market_leaders: sorted.slice(0, 3).map((item) => ({ store: item.store, price: item.price })),
      premium_outliers: sorted.slice(-3).reverse().map((item) => ({ store: item.store, price: item.price })),
    };
  });
}

function buildLeaderZones(validItems) {
  const storeMap = {};
  validItems.forEach((item) => {
    if (!storeMap[item.store]) {
      storeMap[item.store] = { store: item.store, prices: [] };
    }
    storeMap[item.store].prices.push(item.price);
  });

  const averages = Object.values(storeMap).map((store) => {
    const average = store.prices.reduce((sum, price) => sum + price, 0) / store.prices.length;
    return { ...store, average };
  });

  const sorted = averages.sort((a, b) => a.average - b.average);
  return {
    green: sorted.slice(0, 3),
    red: sorted.slice(-3).reverse(),
  };
}

function renderTable(validItems) {
  if (!validItems.length) {
    tableBody.innerHTML = '<tr><td colspan="6" class="empty-state">No product prices match your search or filter.</td></tr>';
    return;
  }

  tableBody.innerHTML = validItems.map((item) => {
    return `
      <tr>
        <td>${item.category}</td>
        <td>${item.product}</td>
        <td>${item.store}</td>
        <td>${item.price.toFixed(2)}</td>
        <td><span class="status-pill status-active">${item.status}</span></td>
        <td>${item.timestamp}</td>
      </tr>`;
  }).join('');
}

function renderZones(zones) {
  greenZone.innerHTML = zones.green.map((store) => `<li>${store.store} — ${store.average.toFixed(2)} GEL</li>`).join('');
  redZone.innerHTML = zones.red.map((store) => `<li>${store.store} — ${store.average.toFixed(2)} GEL</li>`).join('');
}

function renderSummary(validItems, structured, zones) {
  const productCount = structured.length;
  const rowCount = validItems.length;
  const storeCount = new Set(validItems.map((item) => item.store)).size;
  const cheapest = zones.green[0]?.store || 'N/A';
  const expensive = zones.red[0]?.store || 'N/A';
  const filterLabel = selectedProduct ? `for “${selectedProduct}”` : searchQuery ? `matching “${searchQuery}”` : 'for all products';
  const selectedDetail = selectedProduct ? structured.find((item) => item.product === selectedProduct) : null;

  metricEntries.textContent = rowCount;
  metricProducts.textContent = productCount;
  metricStores.textContent = storeCount;

  if (selectedDetail) {
    detailTitle.textContent = `${selectedDetail.product} market snapshot`;
    detailDescription.textContent = `Lowest price at ${selectedDetail.lowest_price.store} (${selectedDetail.lowest_price.price.toFixed(2)} GEL). Highest price at ${selectedDetail.highest_price.store} (${selectedDetail.highest_price.price.toFixed(2)} GEL). Price gap is ${selectedDetail.price_gap_percentage}.`;
  } else {
    detailTitle.textContent = 'Market snapshot';
    detailDescription.textContent = `Showing ${rowCount} active price entries across ${productCount} products. Cheapest average store is ${cheapest}, while highest premiums are found at ${expensive}. Search or choose a product to focus the view.`;
  }

  summaryText.textContent = `Analyzed ${rowCount} valid price entries ${filterLabel}. ${productCount} product groups are visible. Most transparent store: ${cheapest}. Most premium outlier: ${expensive}.`;
}

function renderJsonOutput(structured) {
  jsonOutput.textContent = JSON.stringify(structured, null, 2);
}

function downloadJson(structured) {
  const data = JSON.stringify(structured, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = 'market-transparency-index.json';
  anchor.click();
  URL.revokeObjectURL(url);
}

function refreshDashboard() {
  const validItems = sanitizeEntries(entries);
  renderProductOptions(validItems);
  const filteredItems = filterItems(validItems);
  const structured = buildStructuredOutput(filteredItems);
  const zones = buildLeaderZones(filteredItems);

  renderTable(filteredItems);
  renderZones(zones);
  renderSummary(filteredItems, structured, zones);
  renderJsonOutput(structured);
  exportButton.onclick = () => downloadJson(structured);
}

productSelect.addEventListener('change', (event) => {
  selectedProduct = event.target.value;
  refreshDashboard();
});

searchInput.addEventListener('input', (event) => {
  searchQuery = event.target.value;
  refreshDashboard();
});

refreshButton.onclick = refreshDashboard;
window.addEventListener('load', refreshDashboard);

