import React, { useEffect, useRef } from 'react';
import { createChart, CandlestickSeries, HistogramSeries } from 'lightweight-charts';

const sampleData = [
  { time: '2026-12-01', open: 150.2, high: 154.5, low: 149.8, close: 153.1, volume: 1200000 },
  { time: '2026-12-02', open: 153.1, high: 155.0, low: 151.2, close: 151.8, volume: 980000 },
  { time: '2026-12-03', open: 151.8, high: 156.4, low: 151.5, close: 155.9, volume: 1450000 },
  { time: '2026-12-04', open: 155.9, high: 158.0, low: 154.0, close: 157.2, volume: 1620000 },
  { time: '2026-12-05', open: 157.2, high: 157.8, low: 153.5, close: 154.0, volume: 1100000 },
  { time: '2026-12-08', open: 154.0, high: 159.2, low: 153.8, close: 158.6, volume: 1890000 },
  { time: '2026-12-09', open: 158.6, high: 161.0, low: 157.9, close: 160.4, volume: 2100000 },
];

export default function StockChart({ data = sampleData }) {
  const chartContainerRef = useRef(null);

  useEffect(() => {
    if (!chartContainerRef.current) return;

    // 1. Initialize chart
    const chart = createChart(chartContainerRef.current, {
      layout: {
        background: { color: '#131722' },
        textColor: '#d1d4dc',
      },
      grid: {
        vertLines: { color: '#1e222d' },
        horzLines: { color: '#1e222d' },
      },
      width: chartContainerRef.current.clientWidth,
      height: 400,
    });

    // 2. Add Candlestick Series
    const candleSeries = chart.addSeries(CandlestickSeries, {
      upColor: '#26a69a',
      downColor: '#ef5350',
      borderVisible: false,
      wickUpColor: '#26a69a',
      wickDownColor: '#ef5350',
    });
    candleSeries.setData(data);

    // 3. Add Volume Histogram Overlay
    const volumeSeries = chart.addSeries(HistogramSeries, {
      priceFormat: { type: 'volume' },
      priceScaleId: '', // Overlay on the same pane
    });
    volumeSeries.priceScale().applyOptions({
      scaleMargins: { top: 0.8, bottom: 0 }, // Keep volume in bottom 20%
    });
    volumeSeries.setData(
      data.map((d) => ({
        time: d.time,
        value: d.volume,
        color: d.close >= d.open ? 'rgba(38, 166, 154, 0.4)' : 'rgba(239, 83, 80, 0.4)',
      }))
    );

    chart.timeScale().fitContent();

    // 4. Handle Window Resize
    const handleResize = () => {
      if (chartContainerRef.current) {
        chart.applyOptions({ width: chartContainerRef.current.clientWidth });
      }
    };
    window.addEventListener('resize', handleResize);

    // Cleanup on unmount
    return () => {
      window.removeEventListener('resize', handleResize);
      chart.remove();
    };
  }, [data]);

  return <div ref={chartContainerRef} style={{ width: '100%', position: 'relative' }} />;
}