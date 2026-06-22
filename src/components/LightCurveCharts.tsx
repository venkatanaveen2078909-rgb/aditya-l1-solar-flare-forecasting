/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from "react";
import { TelemetryPoint, MasterCatalogEvent, HorizonForecast } from "../types";
import { Eye, EyeOff, Info } from "lucide-react";

interface ChartsProps {
  telemetry: TelemetryPoint[];
  cursorIndex: number;
  onCursorChange: (idx: number) => void;
  catalog: MasterCatalogEvent[];
  forecasts: HorizonForecast[];
  horizonMinutes: number;
  selectedBandSxr: "low" | "med" | "high" | "total";
  setSelectedBandSxr: (b: "low" | "med" | "high" | "total") => void;
  selectedBandHxr: "cdte_low" | "cdte_high" | "czt_low" | "czt_high" | "total" | "hardening";
  setSelectedBandHxr: (b: "cdte_low" | "cdte_high" | "czt_low" | "czt_high" | "total" | "hardening") => void;
}

export default function LightCurveCharts({
  telemetry,
  cursorIndex,
  onCursorChange,
  catalog,
  forecasts,
  horizonMinutes,
  selectedBandSxr,
  setSelectedBandSxr,
  selectedBandHxr,
  setSelectedBandHxr,
}: ChartsProps) {
  const [showGrid, setShowGrid] = useState(true);

  // SVG Dimension Metrics
  const width = 800;
  const height = 220;
  const paddingLeft = 65;
  const paddingRight = 30;
  const paddingTop = 20;
  const paddingBottom = 30;

  const chartInnerWidth = width - paddingLeft - paddingRight;
  const chartInnerHeight = height - paddingTop - paddingBottom;

  // Memoized coordinate transformations for SoLEXS Plot
  const sxrCoords = useMemo(() => {
    if (telemetry.length === 0) return { path: "", points: [], scaleY: (v: number) => 0 };

    // Find min and max for scaling
    // Use log scale or linear scale with padding. For Soft X-rays, 
    // we use Linear calibration on exponential range to demonstrate flare class transitions clearly.
    let maxVal = 1e-6;
    let minVal = 1e-9;

    telemetry.forEach((p) => {
      const val = p.solexs_total;
      if (val > maxVal) maxVal = val;
    });

    // Add a 15% top margin for peak markers
    maxVal *= 1.15;

    const scaleX = (idx: number) => paddingLeft + (idx / (telemetry.length - 1)) * chartInnerWidth;
    const scaleY = (val: number) => {
      // Linear mapping
      const ratio = (val - minVal) / (maxVal - minVal);
      return height - paddingBottom - ratio * chartInnerHeight;
    };

    let pathPoints = "";
    const pts = telemetry.map((p, idx) => {
      let val = p.solexs_total;
      if (selectedBandSxr === "low") val = p.solexs_low;
      else if (selectedBandSxr === "med") val = p.solexs_med;
      else if (selectedBandSxr === "high") val = p.solexs_high;

      const x = scaleX(idx);
      const y = scaleY(val);
      if (idx === 0) pathPoints = `M ${x} ${y}`;
      else pathPoints += ` L ${x} ${y}`;

      return { x, y, val };
    });

    return { path: pathPoints, points: pts, scaleY, maxVal, minVal };
  }, [telemetry, selectedBandSxr, chartInnerWidth, chartInnerHeight]);

  // Memoized coordinate transformations for HEL1OS Plot
  const hxrCoords = useMemo(() => {
    if (telemetry.length === 0) return { path: "", points: [] };

    let maxVal = 400;
    let minVal = 0;

    telemetry.forEach((p) => {
      let val = p.helios_total;
      if (selectedBandHxr === "cdte_low") val = p.helios_cdte_low;
      else if (selectedBandHxr === "cdte_high") val = p.helios_cdte_high;
      else if (selectedBandHxr === "czt_low") val = p.helios_czt_low;
      else if (selectedBandHxr === "czt_high") val = p.helios_czt_high;
      else if (selectedBandHxr === "hardening") val = p.hardeningRatio * 50; // scaled for plotting

      if (val > maxVal) maxVal = val;
    });

    maxVal *= 1.15;

    const scaleX = (idx: number) => paddingLeft + (idx / (telemetry.length - 1)) * chartInnerWidth;
    const scaleY = (val: number) => {
      const ratio = (val - minVal) / (maxVal - minVal);
      return height - paddingBottom - ratio * chartInnerHeight;
    };

    let pathPoints = "";
    const pts = telemetry.map((p, idx) => {
      let val = p.helios_total;
      if (selectedBandHxr === "cdte_low") val = p.helios_cdte_low;
      else if (selectedBandHxr === "cdte_high") val = p.helios_cdte_high;
      else if (selectedBandHxr === "czt_low") val = p.helios_czt_low;
      else if (selectedBandHxr === "czt_high") val = p.helios_czt_high;
      else if (selectedBandHxr === "hardening") val = p.hardeningRatio * 50;

      const x = scaleX(idx);
      const y = scaleY(val);
      if (idx === 0) pathPoints = `M ${x} ${y}`;
      else pathPoints += ` L ${x} ${y}`;

      return { x, y, val };
    });

    return { path: pathPoints, points: pts, scaleY, maxVal, minVal };
  }, [telemetry, selectedBandHxr, chartInnerWidth, chartInnerHeight]);

  // Get coordinates for active cursor index
  const cursorCoords = useMemo(() => {
    if (telemetry.length === 0 || cursorIndex >= telemetry.length) return { x: 0 };
    const x = paddingLeft + (cursorIndex / (telemetry.length - 1)) * chartInnerWidth;
    return { x };
  }, [telemetry, cursorIndex, chartInnerWidth]);

  // Get forecasting shaded region x/width (representing T <= cursorIndex + N)
  const forecastBox = useMemo(() => {
    if (telemetry.length === 0) return { x: 0, width: 0 };
    const pSec = 1; // 1 second per step
    const stepsInForecast = (horizonMinutes * 60) / pSec;

    const currentX = paddingLeft + (cursorIndex / (telemetry.length - 1)) * chartInnerWidth;
    const endIdx = Math.min(telemetry.length - 1, cursorIndex + stepsInForecast);
    const endX = paddingLeft + (endIdx / (telemetry.length - 1)) * chartInnerWidth;

    return {
      x: currentX,
      width: Math.max(0, endX - currentX),
    };
  }, [telemetry, cursorIndex, horizonMinutes, chartInnerWidth]);

  // Click handler to scrub cursor
  const handleChartClick = (e: React.MouseEvent<SVGSVGElement, MouseEvent>) => {
    if (telemetry.length === 0) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const relativeX = (clickX - paddingLeft) / chartInnerWidth;
    const targetIdx = Math.round(relativeX * (telemetry.length - 1));
    if (targetIdx >= 0 && targetIdx < telemetry.length) {
      onCursorChange(targetIdx);
    }
  };

  // Safe scientific notation helper
  const toScientific = (num: number) => {
    if (num < 1e-4) return num.toExponential(2);
    return num.toFixed(2);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 flex flex-col gap-4">
      
      {/* Visual Toggles and Controls */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-b border-slate-800/80 pb-2.5">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-1.5">
            <span>Spectral Light Curve Dynamics</span>
            <Info className="h-3 w-3 text-slate-500 cursor-help" title="SoLEXS measures gradual thermal rise in soft X-Rays; HEL1OS measures non-thermal impulsive bursts in hard X-Rays." />
          </h2>
          <p className="text-[10px] text-slate-400 font-sans">
            Interactive dual timeline panel. Click anywhere on the plot to scrub spacecraft telemetry.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setShowGrid(!showGrid)}
            className="flex items-center space-x-1 bg-slate-800 hover:bg-slate-700 text-slate-300 px-2.5 py-1 rounded text-xs transition border border-slate-700"
          >
            {showGrid ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
            <span>{showGrid ? "Hide Grid" : "Show Grid"}</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">

        {/* 1. SoLEXS Soft X-Ray thermal flare curve */}
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
              <span className="h-2 w-2 rounded-full bg-cyan-400" />
              SoLEXS SXR THERMAL SIGNAL (2–22 keV)
            </span>

            {/* SXR Spectral Band selection */}
            <div className="flex bg-slate-950 p-0.5 rounded border border-slate-800">
              {(["total", "low", "med", "high"] as const).map((band) => (
                <button
                  key={band}
                  onClick={() => setSelectedBandSxr(band)}
                  className={`px-2 py-0.5 rounded text-[10px] font-mono cursor-pointer transition ${
                    selectedBandSxr === band
                      ? "bg-slate-800 text-cyan-400 shadow font-semibold"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {band === "total" ? "Integrated" : `${band.toUpperCase()}`}
                </button>
              ))}
            </div>
          </div>

          <div className="relative border border-slate-800/80 bg-slate-950/40 rounded-lg overflow-hidden">
            <svg
              className="w-full h-auto cursor-pointer select-none"
              viewBox={`0 0 ${width} ${height}`}
              onClick={handleChartClick}
            >
              {/* Background grids */}
              {showGrid && (
                <>
                  <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={paddingTop + chartInnerHeight * 0.33} x2={width - paddingRight} y2={paddingTop + chartInnerHeight * 0.33} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={paddingTop + chartInnerHeight * 0.66} x2={width - paddingRight} y2={paddingTop + chartInnerHeight * 0.66} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} stroke="#334155" />
                </>
              )}

              {/* Shaded Precursor forecasting window overlay */}
              {forecastBox.width > 0 && (
                <rect
                  x={forecastBox.x}
                  y={paddingTop}
                  width={forecastBox.width}
                  height={chartInnerHeight}
                  fill="rgba(245, 158, 11, 0.08)"
                  stroke="rgba(245, 158, 11, 0.2)"
                  strokeWidth="1"
                  strokeDasharray="4,2"
                />
              )}

              {/* SoLEXS Line path */}
              {sxrCoords.path && (
                <path
                  d={sxrCoords.path}
                  fill="none"
                  stroke="#22d3ee"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Master Catalog Flare Event Overlays (Adhesive to parameters) */}
              {catalog.map((flare) => {
                const scaleX = (idx: number) => paddingLeft + (idx / (telemetry.length - 1)) * chartInnerWidth;
                
                const sX = scaleX(flare.startIndex);
                const pX = scaleX(flare.peakIndex);
                const eX = scaleX(flare.stopIndex);

                const getVal = (idx: number) => {
                  const pt = telemetry[idx];
                  if (!pt) return 0;
                  if (selectedBandSxr === "low") return pt.solexs_low;
                  if (selectedBandSxr === "med") return pt.solexs_med;
                  if (selectedBandSxr === "high") return pt.solexs_high;
                  return pt.solexs_total;
                };

                const sY = sxrCoords.scaleY(getVal(flare.startIndex));
                const pY = sxrCoords.scaleY(getVal(flare.peakIndex));
                const eY = sxrCoords.scaleY(getVal(flare.stopIndex));

                return (
                  <g key={flare.id}>
                    {/* Event boundaries shading */}
                    <rect
                      x={sX}
                      y={paddingTop}
                      width={Math.max(2, eX - sX)}
                      height={chartInnerHeight}
                      fill="rgba(34, 211, 238, 0.03)"
                    />

                    {/* Start Marker: Active Green Circle */}
                    <circle cx={sX} cy={sY} r="5.5" fill="#10b981" stroke="#ffffff" strokeWidth="1" />
                    
                    {/* Peak Marker: Active Black Diamond/Triangle */}
                    <rect
                      x={pX - 5}
                      y={pY - 5}
                      width="10"
                      height="10"
                      transform={`rotate(45 ${pX} ${pY})`}
                      fill="#020617"
                      stroke="#ef4444"
                      strokeWidth="2"
                    />
                    
                    {/* Stop Marker: Active Red Square */}
                    <rect x={eX - 5} y={eY - 5} width="10" height="10" fill="#ef4444" stroke="#ffffff" strokeWidth="1" />

                    {/* Class Floating tooltip label above main peak */}
                    <text
                      x={pX}
                      y={pY - 14}
                      textAnchor="middle"
                      fill="#f43f5e"
                      fontSize="9"
                      fontWeight="bold"
                      className="font-mono bg-slate-900 border px-1"
                    >
                      {flare.flareClass}-Class
                    </text>
                  </g>
                );
              })}

              {/* Crosshair Cursor Scrub Overlay */}
              <line x1={cursorCoords.x} y1={paddingTop - 5} x2={cursorCoords.x} y2={height - paddingBottom + 5} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,2" />
              <circle cx={cursorCoords.x} cy={sxrCoords.points[cursorIndex]?.y || 0} r="4.5" fill="#f59e0b" />

              {/* Y Axis Calibration ticks */}
              <text x={paddingLeft - 8} y={paddingTop + 4} textAnchor="end" fill="#475569" fontSize="8" className="font-mono">
                {toScientific(sxrCoords.maxVal)} W/m²
              </text>
              <text x={paddingLeft - 8} y={height - paddingBottom} textAnchor="end" fill="#475569" fontSize="8" className="font-mono">
                {toScientific(sxrCoords.minVal)} W/m²
              </text>

              {/* X Axis Timeline increments */}
              <text x={paddingLeft} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                0s (Orbit t₀)
              </text>
              <text x={paddingLeft + chartInnerWidth * 0.5} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                +{Math.round(telemetry.length / 2)}s
              </text>
              <text x={width - paddingRight} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                +{telemetry.length}s
              </text>
            </svg>
          </div>
        </div>

        {/* 2. HEL1OS Hard X-Ray non-thermal curve */}
        <div className="relative">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-slate-300 flex items-center gap-1.5 font-mono">
              <span className="h-2 w-2 rounded-full bg-orange-400" />
              HEL1OS HXR INTEGRATED IMPULSIVE SIGNAL (8–150 keV)
            </span>

            {/* HXR channel select tabs */}
            <div className="flex bg-slate-950 p-0.5 rounded border border-slate-800">
              {(["total", "cdte_low", "cdte_high", "czt_low", "czt_high", "hardening"] as const).map((band) => (
                <button
                  key={band}
                  onClick={() => setSelectedBandHxr(band)}
                  className={`px-2 py-0.5 rounded text-[9px] font-mono cursor-pointer transition ${
                    selectedBandHxr === band
                      ? "bg-slate-800 text-orange-400 shadow font-semibold"
                      : "text-slate-500 hover:text-slate-300"
                  }`}
                >
                  {band === "total" ? "Integrated" : band === "hardening" ? "Hardening Index" : band.replace("_", " ").toUpperCase()}
                </button>
              ))}
            </div>
          </div>

          <div className="relative border border-slate-800/80 bg-slate-950/40 rounded-lg overflow-hidden">
            <svg
              className="w-full h-auto cursor-pointer select-none"
              viewBox={`0 0 ${width} ${height}`}
              onClick={handleChartClick}
            >
              {/* Background grids */}
              {showGrid && (
                <>
                  <line x1={paddingLeft} y1={paddingTop} x2={width - paddingRight} y2={paddingTop} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={paddingTop + chartInnerHeight * 0.33} x2={width - paddingRight} y2={paddingTop + chartInnerHeight * 0.33} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={paddingTop + chartInnerHeight * 0.66} x2={width - paddingRight} y2={paddingTop + chartInnerHeight * 0.66} stroke="#1e293b" strokeDasharray="3,3" />
                  <line x1={paddingLeft} y1={height - paddingBottom} x2={width - paddingRight} y2={height - paddingBottom} stroke="#334155" />
                </>
              )}

              {/* Shaded Precursor forecasting window overlay */}
              {forecastBox.width > 0 && (
                <rect
                  x={forecastBox.x}
                  y={paddingTop}
                  width={forecastBox.width}
                  height={chartInnerHeight}
                  fill="rgba(245, 158, 11, 0.08)"
                  stroke="rgba(245, 158, 11, 0.2)"
                  strokeWidth="1"
                  strokeDasharray="4,2"
                />
              )}

              {/* HEL1OS Line path */}
              {hxrCoords.path && (
                <path
                  d={hxrCoords.path}
                  fill="none"
                  stroke="#fb923c"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              )}

              {/* Crosshair Cursor Scrub Overlay */}
              <line x1={cursorCoords.x} y1={paddingTop - 5} x2={cursorCoords.x} y2={height - paddingBottom + 5} stroke="#f59e0b" strokeWidth="1.5" strokeDasharray="3,2" />
              <circle cx={cursorCoords.x} cy={hxrCoords.points[cursorIndex]?.y || 0} r="4.5" fill="#f59e0b" />

              {/* Y Axis ticks */}
              <text x={paddingLeft - 8} y={paddingTop + 4} textAnchor="end" fill="#475569" fontSize="8" className="font-mono">
                {Math.round(hxrCoords.maxVal)} c/s
              </text>
              <text x={paddingLeft - 8} y={height - paddingBottom} textAnchor="end" fill="#475569" fontSize="8" className="font-mono">
                {Math.round(hxrCoords.minVal)} c/s
              </text>

              {/* X Axis Timeline ticks */}
              <text x={paddingLeft} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                0s (Orbit t₀)
              </text>
              <text x={paddingLeft + chartInnerWidth * 0.5} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                +{Math.round(telemetry.length / 2)}s
              </text>
              <text x={width - paddingRight} y={height - 15} textAnchor="middle" fill="#475569" fontSize="9" className="font-mono">
                +{telemetry.length}s
              </text>
            </svg>
          </div>
        </div>

      </div>

      {/* Synchronized Legend explanations */}
      <div className="flex flex-wrap items-center justify-between gap-4 mt-1 bg-slate-950 p-2.5 rounded-sm border border-slate-800 text-[10px] text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 rounded-full bg-emerald-500 border border-white inline-block" />
            <span className="font-semibold text-slate-300">Start (Green):</span>
            <span>CUSUM flux-derivative changepoint triggered</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <div className="h-3.5 w-3.5 transform rotate-45 bg-slate-950 border-2 border-rose-500 inline-block" />
            <span className="font-semibold text-slate-300">Peak (Black/Red border):</span>
            <span>Thermal saturation flux apex</span>
          </div>
          <div className="flex items-center space-x-1.5">
            <span className="h-3 w-3 bg-rose-500 border border-white inline-block" />
            <span className="font-semibold text-slate-300">Stop (Red):</span>
            <span>Thermal decay back to base cooling line</span>
          </div>
        </div>

        <div className="flex items-center space-x-1 text-amber-400/90 font-mono">
          <span className="px-1.5 py-0.5 rounded bg-amber-950/40 border border-amber-900/40 text-[10px]">Forecast Zone</span>
          <span>{horizonMinutes}m horizon shading active</span>
        </div>
      </div>

    </div>
  );
}
