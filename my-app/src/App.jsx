import { useEffect, useState } from 'react';
import { fetchStockData, STOCKS } from './data/mockStocks';
import MainStockChart from './components/MainStockChart';
import SymbolPreviewCard from './components/SymbolPreviewCard';

export default function App() {
  const [selectedSymbol, setSelectedSymbol] = useState('AAPL');
  const [stocks, setStocks] = useState(STOCKS);
  const [stockDataError, setStockDataError] = useState('');
  const symbolList = Object.values(stocks);

  useEffect(() => {
    const controller = new AbortController();

    fetchStockData('AAPL', { signal: controller.signal })
      .then((stock) => {
        setStocks((currentStocks) => ({ ...currentStocks, AAPL: stock }));
        setStockDataError('');
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setStockDataError(error.message);
        }
      });

    return () => controller.abort();
  }, []);

  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '1fr 340px',
        gap: '20px',
        padding: '20px',
        background: '#0b0e14',
        minHeight: '100vh',
        fontFamily: 'system-ui, -apple-system, sans-serif',
      }}
    >
      {/* Main Stage (Left) */}
      <div>
        {stockDataError && (
          <div role="alert" style={{ color: '#ef5350', marginBottom: '12px' }}>
            Could not load live AAPL data: {stockDataError}
          </div>
        )}
        <MainStockChart stock={stocks[selectedSymbol]} />
      </div>

      {/* Preview Watchlist Sidebar (Right) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <h3 style={{ margin: '0 0 4px 0', color: '#d1d4dc', fontSize: '1rem' }}>Watchlist</h3>
        {symbolList.map((stock) => (
          <SymbolPreviewCard
            key={stock.symbol}
            stock={stock}
            isActive={stock.symbol === selectedSymbol}
            onSelect={setSelectedSymbol}
          />
        ))}
      </div>
    </div>
  );
}