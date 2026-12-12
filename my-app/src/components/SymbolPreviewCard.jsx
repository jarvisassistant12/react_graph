import React, { useEffect, useRef } from 'react';
import { createChart, AreaSeries } from 'lightweight-charts';

export default function SymbolPreviewCard({ stock, isActive, onSelect }) {
  const miniChartRef = useRef(null);

  useEffect(() => {
    if (!miniChartRef.current) return;

    const lineColor = stock.positive ? '#26a69a' : '#ef5350';
    const topColor = stock.positive ? 'rgba(38, 166, 154, 0.35)' : 'rgba(239, 83, 80, 0.35)';

    const chart = createChart(miniChartRef.current, {
      width: 140,
      height: 68,
      layout: {
        background: { color: 'transparent' },
        attributionLogo: false,
      },
      grid: {
        vertLines: { visible: false },
        horzLines: { visible: false },
      },
      rightPriceScale: { visible: false },
      timeScale: { visible: false },
      crosshair: {
        vertLine: { visible: false },
        horzLine: { visible: false },
      },
      handleScroll: false,
      handleScale: false,
    });

    const areaSeries = chart.addSeries(AreaSeries, {
      lineColor,
      topColor,
      bottomColor: 'rgba(0, 0, 0, 0)',
      lineWidth: 2,
      priceLineVisible: false,
      lastValueVisible: false,
    });

    // Convert OHLC data into simple close-price points for sparkline
    areaSeries.setData(
      stock.data.map((d) => ({
        time: d.time,
        value: d.close,
      }))
    );

    chart.timeScale().fitContent();

    return () => chart.remove();
  }, [stock]);

  return (
    <div
      onClick={() => onSelect(stock.symbol)}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: '12px',
        padding: '10px',
        borderRadius: '10px',
        cursor: 'pointer',
        background: isActive ? '#262b3d' : '#131722',
        border: isActive ? '1px solid #3b82f6' : '1px solid #1e222d',
        transition: 'background 0.15s ease',
      }}
    >
      {/* Left: Mini Chart Thumbnail */}
      <div
        ref={miniChartRef}
        style={{
          width: '140px',
          height: '68px',
          background: '#0d1017',
          borderRadius: '6px',
          overflow: 'hidden',
          flexShrink: 0,
        }}
      />

      {/* Right: Symbol Metadata (like YouTube video title & channel info) */}
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ color: '#fff', fontWeight: 600, fontSize: '0.95rem' }}>{stock.symbol}</div>
        <div
          style={{
            color: '#848e9c',
            fontSize: '0.8rem',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginBottom: '4px',
          }}
        >
          {stock.name}
        </div>
        <div style={{ display: 'flex', gap: '8px', fontSize: '0.85rem', fontWeight: 500 }}>
          <span style={{ color: '#d1d4dc' }}>${stock.price.toFixed(2)}</span>
          <span style={{ color: stock.positive ? '#26a69a' : '#ef5350' }}>{stock.change}</span>
        </div>
      </div>
    </div>
  );
}