import { useMemo, useState } from 'react';

const initialEntries = [
  {
    id: 1,
    category: 'Beverages',
    product: 'Coca-Cola 1.5L',
    store: 'Fresco Saburtalo',
    price: 3.2,
    status: 'In Stock',
    timestamp: '2026-04-30 09:30',
    previousPrice: 3.25,
  },
  {
    id: 2,
    category: 'Beverages',
    product: 'Coca-Cola 1.5L',
    store: 'Carrefour Vazisubani',
    price: 2.85,
    status: 'In Stock',
    timestamp: '2026-04-30 08:45',
    previousPrice: 2.95,
  },
  {
    id: 3,
    category: 'Beverages',
    product: 'Coca-Cola 1.5L',
    store: 'Populi Vake',
    price: 3.9,
    status: 'In Stock',
    timestamp: '2026-04-30 09:10',
    previousPrice: 3.8,
  },
  {
    id: 4,
    category: 'Beverages',
    product: 'Borjomi 0.5L',
    store: 'Fresco Saburtalo',
    price: 1.8,
    status: 'In Stock',
    timestamp: '2026-04-30 10:05',
    previousPrice: 1.75,
  },
  {
    id: 5,
    category: 'Beverages',
    product: 'Borjomi 0.5L',
    store: 'Carrefour Vazisubani',
    price: 1.5,
    status: 'In Stock',
    timestamp: '2026-04-30 10:15',
    previousPrice: 1.65,
  },
  {
    id: 6,
    category: 'Groceries',
    product: 'Bread (Shotis Puri)',
    store: 'Carrefour Vazisubani',
    price: 0.95,
    status: 'In Stock',
    timestamp: '2026-04-30 07:50',
    previousPrice: 0.95,
  },
  {
    id: 7,
    category: 'Groceries',
    product: 'Bread (Shotis Puri)',
    store: 'Goodwill Gldani',
    price: 0.9,
    status: 'In Stock',
    timestamp: '2026-04-30 08:05',
    previousPrice: 0.92,
  },
  {
    id: 8,
    category: 'Groceries',
    product: 'Eggs 10pcs',
    store: 'Fresco Saburtalo',
    price: 6.5,
    status: 'In Stock',
    timestamp: '2026-04-30 07:20',
    previousPrice: 6.45,
  },
  {
    id: 9,
    category: 'Groceries',
    product: 'Eggs 10pcs',
    store: 'Goodwill Gldani',
    price: 7.1,
    status: 'In Stock',
    timestamp: '2026-04-30 07:40',
    previousPrice: 7.2,
  },
  {
    id: 10,
    category: 'Pharmacy',
    product: 'Paracetamol 500mg x10',
    store: 'Aversi Saburtalo',
    price: 2.9,
    status: 'In Stock',
    timestamp: '2026-04-30 11:00',
    previousPrice: 3.1,
  },
  {
    id: 11,
    category: 'Pharmacy',
    product: 'Paracetamol 500mg x10',
    store: 'PSP Isani',
    price: 4.2,
    status: 'In Stock',
    timestamp: '2026-04-30 11:20',
    previousPrice: 4.45,
  },
];

const statusOptions = ['In Stock', 'Out of stock', 'Call failed', 'Missing data'];

const translation = {
  en: {
    title: 'Market Transparency Index',
    subtitle: 'Tbilisi retail price transparency dashboard',
    dataTable: 'Price feed and editable data table',
    analysis: 'Run Analysis',
    export: 'Export JSON',
    upload: 'Upload CSV',
    pasteCsv: 'Paste CSV here',
    claudeKey: 'Claude API Key (optional)',
    shameFame: 'Shame & Fame Leaderboard',
    greenZone: 'Green Zone (cheapest stores)',
    redZone: 'Red Zone (most expensive stores)',
    summary: 'Summary',
    invalidRow: 'Invalid rows are filtered out automatically.',
    jsonOutput: 'Structured JSON Output',
    noData: 'No valid data available to analyze.',
    history: 'Trend',
    priceGap: 'Price gap visualization per product',
  },
  ka: {
    title: 'მომხმარებლის გამჭვირვალობის ინდექსი',
    subtitle: 'თბილისის საცალო ფასების გამჭვირვალობის დაფა',
    dataTable: 'ფასების წყარო და რედაქტირებადი ცხრილი',
    analysis: 'ანალიზის გაშვება',
    export: 'JSON-ის ექსპორტი',
    upload: 'CSV-ის გადატვირთვა',
    pasteCsv: 'დადეთ CSV აქ',
    claudeKey: 'Claude API გასაღები (არასავალდებული)',
    shameFame: 'სირცხვილის და დიდების ლიდერბორდი',
    greenZone: 'მწვანე ზონა (საბოლოოდ იაფი მაღაზიები)',
    redZone: 'წითელი ზონა (ყველაზე ძვირი მაღაზიები)',
    summary: 'შეჯამება',
    invalidRow: 'არავალიდური ჩანაწერები ავტომატურად იფილტრება.',
    jsonOutput: 'სტრუქტურირებული JSON გამომავალი',
    noData: 'ანალიზისთვის ვალიდური მონაცემი არაა.',
    history: 'ტრენდი',
    priceGap: 'ფასთა სხვაობის ვიზუალიზაცია პროდუქტის მიხედვით',
  },
};

const inferCategory = (product) => {
  const normalized = product.toLowerCase();
  if (normalized.includes('coca') || normalized.includes('borjomi')) return 'Beverages';
  if (normalized.includes('bread') || normalized.includes('eggs')) return 'Groceries';
  if (normalized.includes('paracetamol')) return 'Pharmacy';
  return 'General';
};

const parseCsvRows = (text) => {
  const rows = text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => line.split(',').map((cell) => cell.trim()));

  if (!rows.length) return [];

  return rows
    .filter((row) => row.length >= 4)
    .map((row, index) => {
      const [product, store, price, status, timestamp] = row;
      return {
        id: Date.now() + index,
        category: inferCategory(product),
        product,
        store,
        price: Number(price),
        status,
        timestamp: timestamp || new Date().toISOString().slice(0, 16).replace('T', ' '),
      };
    });
};

const emptyMetrics = { items: [], leaders: [], outliers: [], summary: '' };

function App() {
  const [rows, setRows] = useState(initialEntries);
  const [csvText, setCsvText] = useState('');
  const [analysisResult, setAnalysisResult] = useState(emptyMetrics);
  const [jsonOutput, setJsonOutput] = useState('');
  const [claudeKey, setClaudeKey] = useState('');
  const [language, setLanguage] = useState('en');
  const [loading, setLoading] = useState(false);
  const [apiError, setApiError] = useState(null);

  const labels = translation[language];

  const validRows = useMemo(
    () => rows.filter((row) => row.status === 'In Stock' && Number(row.price) > 0),
    [rows]
  );

  const groupedProducts = useMemo(() => {
    const groups = {};
    validRows.forEach((row) => {
      const key = `${row.category}||${row.product}`;
      groups[key] = groups[key] || {
        category: row.category,
        product: row.product,
        entries: [],
      };
      groups[key].entries.push(row);
    });
    return Object.values(groups);
  }, [validRows]);

  const storeStats = useMemo(() => {
    const track = {};
    validRows.forEach((row) => {
      if (!track[row.store]) {
        track[row.store] = { store: row.store, totalPrice: 0, itemCount: 0 };
      }
      track[row.store].totalPrice += Number(row.price);
      track[row.store].itemCount += 1;
    });
    return Object.values(track).map((item) => ({
      ...item,
      average: item.totalPrice / item.itemCount,
    }));
  }, [validRows]);

  const leaderBoard = useMemo(() => {
    const sorted = [...storeStats].sort((a, b) => a.average - b.average);
    return {
      green: sorted.slice(0, 3),
      red: sorted.slice(-3).reverse(),
    };
  }, [storeStats]);

  const structuredJson = useMemo(() => {
    return groupedProducts.map((group) => {
      const sortedEntries = [...group.entries].sort((a, b) => a.price - b.price);
      const lowest = sortedEntries[0];
      const highest = sortedEntries[sortedEntries.length - 1];
      const gap = ((highest.price - lowest.price) / lowest.price) * 100;
      return {
        category: group.category,
        product: group.product,
        lowest_price: { store: lowest.store, price: lowest.price },
        highest_price: { store: highest.store, price: highest.price },
        price_gap_percentage: `${gap.toFixed(1)}%`,
        market_leaders: sortedEntries.slice(0, 3).map((item) => ({ store: item.store, price: item.price })),
        premium_outliers: sortedEntries.slice(-3).reverse().map((item) => ({ store: item.store, price: item.price })),
      };
    });
  }, [groupedProducts]);

  const analysisSummary = useMemo(() => {
    const total = validRows.length;
    const productCount = groupedProducts.length;
    const cheapStores = leaderBoard.green.map((item) => `${item.store} (${item.average.toFixed(2)} GEL)`);
    const expensiveStores = leaderBoard.red.map((item) => `${item.store} (${item.average.toFixed(2)} GEL)`);
    return {
      en: `Analyzed ${total} valid price points across ${productCount} products. Green zone leaders: ${cheapStores.join(', ')}. Red zone premium outliers: ${expensiveStores.join(', ')}.`,
      ka: `გავლილი გვაქვს ${total} ვალიდური ფასის მონაცემი ${productCount} პროდუქტზე. მწვანე ზონაში ლიდერები: ${cheapStores.join(', ')}. წითელ ზონაში პრემიალური გარანტორები: ${expensiveStores.join(', ')}.`,
    };
  }, [validRows, groupedProducts, leaderBoard]);

  const handleCsvPaste = () => {
    const parsed = parseCsvRows(csvText);
    if (!parsed.length) return;
    setRows((current) => [...current, ...parsed]);
    setCsvText('');
  };

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    const parsed = parseCsvRows(text);
    if (!parsed.length) return;
    setRows((current) => [...current, ...parsed]);
    event.target.value = '';
  };

  const updateRow = (id, field, value) => {
    setRows((current) =>
      current.map((row) => (row.id === id ? { ...row, [field]: field === 'price' ? Number(value) : value } : row))
    );
  };

  const downloadJson = () => {
    const payload = JSON.stringify(structuredJson, null, 2);
    const blob = new Blob([payload], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.download = 'market-transparency-index.json';
    anchor.click();
    URL.revokeObjectURL(url);
  };

  const runAnalysis = async () => {
    setApiError(null);
    setLoading(true);
    try {
      if (!validRows.length) {
        setAnalysisResult({ ...emptyMetrics });
        setApiError(labels.noData);
        return;
      }

      const prompt = `Analyze the following Georgian retail price transparency data and output a short human summary in both Georgian and English. ` +
        `Products: ${JSON.stringify(structuredJson, null, 2)}`;

      if (claudeKey.trim()) {
        const response = await fetch('https://api.anthropic.com/v1/messages', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${claudeKey.trim()}`,
          },
          body: JSON.stringify({
            model: 'claude-sonnet-4-20250514',
            messages: [{ role: 'user', content: prompt }],
            max_tokens: 400,
          }),
        });

        if (!response.ok) {
          const text = await response.text();
          throw new Error(`Claude API error: ${text}`);
        }

        const result = await response.json();
        const summary = result.completion || result.output?.[0]?.content?.[0]?.text || JSON.stringify(result);
        setAnalysisResult({
          items: groupedProducts,
          leaders: leaderBoard.green,
          outliers: leaderBoard.red,
          summary: summary || analysisSummary[language],
        });
      } else {
        setAnalysisResult({
          items: groupedProducts,
          leaders: leaderBoard.green,
          outliers: leaderBoard.red,
          summary: analysisSummary[language],
        });
      }

      setJsonOutput(JSON.stringify(structuredJson, null, 2));
    } catch (error) {
      setApiError(error.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 px-4 py-6 text-slate-100 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl space-y-6">
        <header className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-2xl shadow-slate-950/40 backdrop-blur-lg">
          <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
            <div>
              <p className="text-sm uppercase tracking-[.25em] text-cyan-300/80">Market Transparency Index</p>
              <h1 className="mt-4 text-3xl font-semibold text-white sm:text-4xl">{labels.title}</h1>
              <p className="mt-3 max-w-2xl text-slate-400">{labels.subtitle}</p>
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setLanguage((prev) => (prev === 'en' ? 'ka' : 'en'))}
                className="rounded-full border border-slate-700 bg-slate-800 px-4 py-2 text-sm text-slate-200 transition hover:border-cyan-400"
              >
                {language === 'en' ? 'ქართული' : 'English'}
              </button>
            </div>
          </div>
        </header>

        <section className="grid gap-6 xl:grid-cols-[1.3fr_0.7fr]">
          <div className="rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/20">
            <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">{labels.dataTable}</h2>
                <p className="mt-2 text-sm text-slate-400">{labels.invalidRow}</p>
              </div>
              <div className="flex flex-wrap gap-3">
                <label className="inline-flex items-center gap-2 rounded-full border border-slate-700 bg-slate-800 px-3 py-2 text-sm text-slate-200">
                  <span>{labels.upload}</span>
                  <input type="file" accept=".csv" onChange={handleUpload} className="hidden" />
                </label>
                <button
                  type="button"
                  onClick={handleCsvPaste}
                  className="rounded-full bg-cyan-500 px-4 py-2 text-sm font-semibold text-slate-950 transition hover:bg-cyan-400"
                >
                  {labels.upload}
                </button>
              </div>
            </div>

            <div className="mb-6 grid gap-4 sm:grid-cols-[1fr_140px]">
              <textarea
                rows="5"
                value={csvText}
                onChange={(event) => setCsvText(event.target.value)}
                placeholder={labels.pasteCsv}
                className="min-h-[140px] w-full rounded-3xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-100 outline-none transition focus:border-cyan-400"
              />
              <div className="grid gap-3">
                <label className="flex flex-col gap-2 rounded-3xl border border-slate-700 bg-slate-950/80 p-4 text-sm">
                  <span className="text-slate-300">{labels.claudeKey}</span>
                  <input
                    type="password"
                    value={claudeKey}
                    onChange={(event) => setClaudeKey(event.target.value)}
                    className="rounded-2xl border border-slate-700 bg-slate-900 px-3 py-2 text-sm text-slate-100 outline-none focus:border-cyan-400"
                  />
                </label>
                <button
                  type="button"
                  onClick={runAnalysis}
                  disabled={loading}
                  className="rounded-3xl bg-gradient-to-r from-cyan-400 to-violet-500 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01] disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {loading ? 'Running…' : labels.analysis}
                </button>
              </div>
            </div>

            <div className="overflow-hidden rounded-3xl border border-slate-800 bg-slate-950">
              <table className="min-w-full border-separate border-spacing-0 text-left text-sm">
                <thead className="bg-slate-900 text-slate-400">
                  <tr>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Product</th>
                    <th className="px-4 py-3">Store</th>
                    <th className="px-4 py-3">Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3">{labels.history}</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => {
                    const delta = row.previousPrice ? row.price - row.previousPrice : 0;
                    return (
                      <tr key={row.id} className="border-t border-slate-800 hover:bg-slate-900/80">
                        <td className="px-4 py-3 text-slate-300">{row.category}</td>
                        <td className="px-4 py-3">
                          <input
                            value={row.product}
                            onChange={(event) => updateRow(row.id, 'product', event.target.value)}
                            className="w-full bg-transparent text-white outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            value={row.store}
                            onChange={(event) => updateRow(row.id, 'store', event.target.value)}
                            className="w-full bg-transparent text-white outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="number"
                            step="0.01"
                            value={row.price}
                            onChange={(event) => updateRow(row.id, 'price', event.target.value)}
                            className="w-full bg-transparent text-white outline-none"
                          />
                        </td>
                        <td className="px-4 py-3">
                          <select
                            value={row.status}
                            onChange={(event) => updateRow(row.id, 'status', event.target.value)}
                            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-white outline-none"
                          >
                            {statusOptions.map((option) => (
                              <option key={option} value={option}>
                                {option}
                              </option>
                            ))}
                          </select>
                        </td>
                        <td className="px-4 py-3">
                          <input
                            type="datetime-local"
                            value={row.timestamp.replace(' ', 'T')}
                            onChange={(event) => updateRow(row.id, 'timestamp', event.target.value.replace('T', ' '))}
                            className="w-full rounded-2xl border border-slate-700 bg-slate-950 px-2 py-1 text-sm text-white outline-none"
                          />
                        </td>
                        <td className="px-4 py-3 text-slate-200">
                          {row.previousPrice ? (
                            <span className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-xs ${delta > 0 ? 'bg-red-500/15 text-red-300' : delta < 0 ? 'bg-emerald-500/15 text-emerald-300' : 'bg-slate-700/50 text-slate-300'}`}>
                              {delta > 0 ? '↑' : delta < 0 ? '↓' : '→'} {Math.abs(delta).toFixed(2)}
                            </span>
                          ) : (
                            '—'
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          <aside className="space-y-6 rounded-3xl border border-slate-800 bg-slate-900/90 p-6 shadow-xl shadow-slate-950/20">
            <div className="space-y-4">
              <div>
                <h2 className="text-xl font-semibold text-white">{labels.shameFame}</h2>
                <p className="mt-2 text-sm text-slate-400">{labels.priceGap}</p>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-300">{labels.greenZone}</h3>
                <ul className="mt-3 space-y-3 text-sm text-slate-200">
                  {leaderBoard.green.map((store) => (
                    <li key={store.store} className="flex items-center justify-between rounded-2xl bg-slate-900/80 px-4 py-3">
                      <span>{store.store}</span>
                      <span className="font-semibold text-emerald-200">{store.average.toFixed(2)} GEL</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="rounded-3xl bg-slate-950/80 p-4">
                <h3 className="text-sm font-semibold uppercase tracking-[0.18em] text-rose-300">{labels.redZone}</h3>
                <ul className="mt-3 space-y-3 text-sm text-slate-200">
                  {leaderBoard.red.map((store) => (
                    <li key={store.store} className="flex items-center justify-between rounded-2xl bg-slate-900/80 px-4 py-3">
                      <span>{store.store}</span>
                      <span className="font-semibold text-rose-200">{store.average.toFixed(2)} GEL</span>
                    </li>
                  ))}
                </ul>
              </div>
              <button
                type="button"
                onClick={downloadJson}
                className="w-full rounded-3xl bg-gradient-to-r from-violet-500 to-cyan-400 px-5 py-3 text-sm font-semibold text-slate-950 transition hover:scale-[1.01]"
              >
                {labels.export}
              </button>
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <h3 className="text-lg font-semibold text-white">{labels.summary}</h3>
              <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-300">
                {analysisResult.summary || analysisSummary[language]}
              </p>
              {apiError && <p className="mt-3 rounded-2xl bg-rose-500/10 px-3 py-2 text-sm text-rose-200">{apiError}</p>}
            </div>

            <div className="rounded-3xl border border-slate-800 bg-slate-950/80 p-4">
              <h3 className="text-lg font-semibold text-white">{labels.jsonOutput}</h3>
              <pre className="mt-3 max-h-72 overflow-y-auto rounded-3xl bg-slate-900/90 p-4 text-xs leading-5 text-slate-300">
                {jsonOutput || JSON.stringify(structuredJson, null, 2)}
              </pre>
            </div>
          </aside>
        </section>
      </div>
    </div>
  );
}

export default App;
