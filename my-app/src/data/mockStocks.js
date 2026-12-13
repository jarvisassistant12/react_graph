export const STOCKS = {
  AAPL: {
    symbol: 'AAPL',
    name: 'Apple Inc.',
    price: 234.50,
    change: '+2.45%',
    positive: true,
    data: [
      { time: '2026-12-01', open: 228.0, high: 230.5, low: 227.2, close: 229.8, volume: 4200000 },
      { time: '2026-12-02', open: 229.8, high: 231.2, low: 228.5, close: 229.0, volume: 3800000 },
      { time: '2026-12-03', open: 229.0, high: 232.4, low: 228.9, close: 231.9, volume: 4500000 },
      { time: '2026-12-04', open: 231.9, high: 234.0, low: 231.0, close: 233.2, volume: 4900000 },
      { time: '2026-12-05', open: 233.2, high: 235.1, low: 232.5, close: 234.5, volume: 5100000 },
    ],
  },
  NVDA: {
    symbol: 'NVDA',
    name: 'NVIDIA Corp.',
    price: 142.10,
    change: '-1.32%',
    positive: false,
    data: [
      { time: '2026-12-01', open: 146.0, high: 147.2, low: 144.5, close: 145.1, volume: 8200000 },
      { time: '2026-12-02', open: 145.1, high: 146.0, low: 143.2, close: 144.0, volume: 7900000 },
      { time: '2026-12-03', open: 144.0, high: 145.3, low: 142.8, close: 143.5, volume: 7400000 },
      { time: '2026-12-04', open: 143.5, high: 144.1, low: 141.5, close: 142.8, volume: 8600000 },
      { time: '2026-12-05', open: 142.8, high: 143.5, low: 141.0, close: 142.1, volume: 9100000 },
    ],
  },
  MSFT: {
    symbol: 'MSFT',
    name: 'Microsoft Corp.',
    price: 448.75,
    change: '+1.18%',
    positive: true,
    data: [
      { time: '2026-12-01', open: 441.0, high: 443.5, low: 440.2, close: 442.8, volume: 2100000 },
      { time: '2026-12-02', open: 442.8, high: 445.0, low: 442.0, close: 444.5, volume: 2300000 },
      { time: '2026-12-03', open: 444.5, high: 446.2, low: 443.1, close: 445.0, volume: 1950000 },
      { time: '2026-12-04', open: 445.0, high: 447.8, low: 444.6, close: 447.1, volume: 2450000 },
      { time: '2026-12-05', open: 447.1, high: 449.5, low: 446.5, close: 448.75, volume: 2600000 },
    ],
  },
  TSLA: {
    symbol: 'TSLA',
    name: 'Tesla Inc.',
    price: 312.40,
    change: '+4.10%',
    positive: true,
    data: [
      { time: '2026-12-01', open: 298.0, high: 302.5, low: 296.5, close: 300.2, volume: 9500000 },
      { time: '2026-12-02', open: 300.2, high: 305.0, low: 299.8, close: 304.1, volume: 10200000 },
      { time: '2026-12-03', open: 304.1, high: 308.4, low: 303.0, close: 306.8, volume: 9800000 },
      { time: '2026-12-04', open: 306.8, high: 310.2, low: 305.5, close: 309.5, volume: 11000000 },
      { time: '2026-12-05', open: 309.5, high: 314.0, low: 308.2, close: 312.4, volume: 12400000 },
    ],
  },
};

export async function fetchStockData(symbol, { signal } = {}) {
  const response = await fetch(`http://127.0.0.1:8000/stock_data/${symbol}`, { signal });
  if (!response.ok) {
    throw new Error(`Stock API request failed (${response.status} ${response.statusText})`);
  }

  const result = await response.json();
  if (result.ticker !== symbol || !Array.isArray(result.records) || result.records.length === 0) {
    throw new Error(`Stock API returned invalid data for ${symbol}`);
  }

  const data = result.records.map((record) => {
    const time = Math.floor(Date.parse(record.Datetime) / 1000);
    const candle = {
      time,
      open: Number(record.Open),
      high: Number(record.High),
      low: Number(record.Low),
      close: Number(record.Close),
      volume: Number(record.Volume),
    };

    if (
      !Number.isFinite(candle.time) ||
      !Number.isFinite(candle.open) ||
      !Number.isFinite(candle.high) ||
      !Number.isFinite(candle.low) ||
      !Number.isFinite(candle.close) ||
      !Number.isFinite(candle.volume)
    ) {
      throw new Error(`Stock API returned an invalid record for ${symbol}`);
    }

    return candle;
  });

  const firstClose = data[0].close;
  const lastClose = data[data.length - 1].close;
  const percentChange = ((lastClose - firstClose) / firstClose) * 100;

  return {
    ...STOCKS[symbol],
    price: lastClose,
    change: `${percentChange >= 0 ? '+' : ''}${percentChange.toFixed(2)}%`,
    positive: percentChange >= 0,
    data,
  };
}