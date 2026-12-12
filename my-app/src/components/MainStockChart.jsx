import React, { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, HistogramSeries } from 'lightweight-charts';

export default function MainStockChart({ stock }) {
  const containerRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || !stock) return;

    const chart = createChart(containerRef.current, {
      layout: {
        background: { color: '#131722' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#1e222d' },
        horzLines: { color: '#1e222d' },
      },
      width: containerRef.current.clientWidth,
      height: 440,
    });

    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });
    candleSeries.setData(stock.data);

    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '',
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 },
    });
    volumeSeries.setData(
      stock.data.map((d) => ({
        time: d.time,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(38, 166, 154, 0.4)' : 'rgba(239, 83, 80, 0.4)',
      }))
    );

    chart.timeScale().fitContent();

    const handleResize = () => {
      if (containerRef.current) {
        chart.applyOptions({ width: containerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [stock]);

  return (
    <div style={{ background: '#131722', borderRadius: '12px', padding: '16px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', marginBottom: '12px' }}>
        <div>
          <h2 style={{ margin: 0, color: '#fff', fontSize: '1.4rem' }}>
            {stock.symbol} <span style={{ color: '#848e9c', fontSize: '1rem', fontWeight: 400 }}>{stock.name}</span>
          </h2>
        </div>
        <div style={{ textAlign: 'right' }}>
          <span style={{ color: '#fff', fontSize: '1.3rem', fontWeight: 600, marginRight: '10px' }}>
            ${stock.price.toFixed(2)}
          </span>
          <span style={{ color: stock.positive ? '#26a69a' : '#ef5350', fontWeight: 600 }}>
            {stock.change}
          </span>
        </div>
      </div>
      <div ref={containerRef} style={{ width: '100%' }} />
    </div>
  );
}