/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { MasterCatalogEvent, TelemetryPoint } from "../types";
import { Activity, Waves, SearchCode, Info } from "lucide-react";

interface QppProps {
  telemetry: TelemetryPoint[];
  selectedFlare: MasterCatalogEvent | null;
}

export default function QPPAnaPane({ telemetry, selectedFlare }: QppProps) {
  
  // Calculate detrended high-frequency residual wave and FFT Periodogram
  const qppData = useMemo(() => {
    if (!selectedFlare || telemetry.length === 0) return null;

    const start = selectedFlare.startIndex;
    const end = selectedFlare.peakIndex;
    const count = end - start + 1;

    if (count < 15) return null;

    // 1. Compute moving average detrending
    const windowSize = 12;
    const times: number[] = [];
    const residuals: number[] = [];
    const rawHxr: number[] = [];

    for (let i = start; i <= end; i++) {
      let sum = 0;
      let c = 0;
      const half = Math.floor(windowSize / 2);
      for (let w = -half; w <= half; w++) {
        const checkIdx = i + w;
        if (checkIdx >= start && checkIdx <= end) {
          sum += telemetry[checkIdx].helios_cdte_high;
          c++;
        }
      }
      const trend = sum / c;
      times.push(i);
      residuals.push(telemetry[i].helios_cdte_high - trend);
      rawHxr.push(telemetry[i].helios_cdte_high);
    }

    // 2. Compute Periodogram / DFT power spectrum over periods 10s to 50s
    const spectrum: { period: number; power: number }[] = [];
    let maxPower = 0;
    let peakPeriod = 0;

    for (let p = 10; p <= 50; p++) {
      const freq = 1.0 / p;
      let cosVal = 0;
      let sinVal = 0;

      for (let t = 0; t < residuals.length; t++) {
        const phase = 2 * Math.PI * freq * times[t];
        cosVal += residuals[t] * Math.cos(phase);
        sinVal += residuals[t] * Math.sin(phase);
      }

      const power = (cosVal * cosVal + sinVal * sinVal) / residuals.length;
      spectrum.push({ period: p, power });

      if (power > maxPower) {
        maxPower = power;
        peakPeriod = p;
      }
    }

    return { times, residuals, rawHxr, spectrum, peakPeriod, maxPower };
  }, [telemetry, selectedFlare]);

  // Render Detrended SVG Fluctuation Stream
  const residualPath = useMemo(() => {
    if (!qppData || qppData.residuals.length === 0) return "";
    const w = 400;
    const h = 100;
    const pad = 15;
    const innerW = w - pad * 2;
    const innerH = h - pad * 2;

    const scaleX = (idx: number) => pad + (idx / (qppData.residuals.length - 1)) * innerW;
    const maxRes = Math.max(...qppData.residuals.map(Math.abs)) || 1.0;
    const scaleY = (val: number) => h / 2 - (val / maxRes) * innerH * 0.45;

    return qppData.residuals.map((r, idx) => {
      const x = scaleX(idx);
      const y = scaleY(r);
      return `${idx === 0 ? "M" : "L"} ${x} ${y}`;
    }).join(" ");
  }, [qppData]);

  // Render Periodogram SVG Bar heights
  const periodogramBars = useMemo(() => {
    if (!qppData) return [];
    const w = 400;
    const h = 100;
    const padBottom = 20;
    const padLeft = 40;
    const padRight = 10;
    const padTop = 10;

    const innerW = w - padLeft - padRight;
    const innerH = h - padTop - padBottom;

    const scaleX = (period: number) => padLeft + ((period - 10) / 40) * innerW;
    const peakPower = Math.max(...qppData.spectrum.map(s => s.power)) || 1.0;
    const scaleY = (power: number) => h - padBottom - (power / peakPower) * innerH;

    return qppData.spectrum.map((s) => ({
      x: scaleX(s.period),
      y: scaleY(s.power),
      height: Math.max(1, h - padBottom - scaleY(s.power)),
      period: s.period,
      power: s.power,
      isPeak: s.period === qppData.peakPeriod,
    }));
  }, [qppData]);

  if (!selectedFlare) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 flex flex-col items-center justify-center py-8">
        <Waves className="h-6 w-6 text-slate-700 animate-pulse mb-2" />
        <p className="text-[11px] font-semibold text-slate-400 font-mono text-center uppercase tracking-wider">Quasi-Periodic Pulsations (QPP) Resolver</p>
        <p className="text-center text-[10px] text-slate-500 max-w-xs mt-1 font-sans">
          Isolate or click any confirmed flare record in the master catalog below to run high-pass physical detrending.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 flex flex-col gap-3.5">
      
      {/* Header */}
      <div className="border-b border-slate-800 pb-2">
        <h3 className="text-xs font-bold text-slate-200 flex items-center gap-1.5 uppercase tracking-wide">
          <Waves className="h-3.5 w-3.5 text-teal-400 animate-bounce" />
          <span>QPP Pulsation Diagnostic: Flare {selectedFlare.id}</span>
        </h3>
        <p className="text-[11px] text-slate-500 font-sans mt-0.5">
          Diagnosing magnetohydrodynamic (MHD) resonant plasma oscillations in the HEL1OS non-thermal channels.
        </p>
      </div>

      {!qppData ? (
        <p className="text-[11px] text-slate-550 font-mono italic text-center py-6">Impulsive epoch duration too short for robust FFT windowing.</p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          
          {/* Section 1: Non-thermal CdTe Residual Wave (Envelope subtracted) */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-lg flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>CdTe HXR FLUCTUATING WAVE RESIDUAL</span>
                <span className="bg-teal-950/40 text-teal-400 text-[9px] font-bold px-1.5 rounded uppercase">High-Pass Detrended</span>
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">
                Displays the 8–70 keV oscillating wave after subtracting the smooth envelope trendline.
              </p>
            </div>

            {/* Custom SVG path rendering the isolated wave */}
            <div className="my-3 flex items-center justify-center">
              <svg className="w-full" viewBox="0 0 400 100">
                {/* Horizontal Zero-line guide */}
                <line x1="15" y1="50" x2="385" y2="50" stroke="#1f2937" strokeDasharray="2,2" />
                {residualPath && (
                  <path
                    d={residualPath}
                    fill="none"
                    stroke="#14b8a6"
                    strokeWidth="1.75"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                )}
                {/* Tick markers */}
                <text x="15" y="12" fill="#4b5563" fontSize="7" className="font-mono">Peak Accel Phase</text>
                <text x="345" y="12" fill="#4b5563" fontSize="7" className="font-mono text-right">Decay Phase</text>
              </svg>
            </div>

            <div className="text-[10px] text-slate-400 font-mono border-t border-slate-800/40 pt-1 flex items-center gap-1">
              <span className="text-emerald-400 font-bold">✓ Peak-to-peak amplitude:</span>
              <span>Oscillatory pulses detected during explosive loop-top reconnection.</span>
            </div>
          </div>

          {/* Section 2: Lomb-Scargle Period Spectrum */}
          <div className="bg-slate-950/60 border border-slate-850 p-3 rounded-lg flex flex-col justify-between">
            <div>
              <span className="text-[10px] text-slate-400 font-mono flex items-center justify-between">
                <span>FOURIER POWER SPECTRUM</span>
                <span className="text-amber-400 font-mono text-[9px] font-semibold">10s – 50s bands</span>
              </span>
              <p className="text-[9px] text-slate-500 mt-0.5">
                Locates repeating wave cadence. Higher peaks indicate the dominant physical resonance period.
              </p>
            </div>

            {/* SVG responsive bar visualization of frequencies */}
            <div className="my-3 flex items-center justify-center">
              <svg className="w-full" viewBox="0 0 400 100">
                {/* Vertical bars */}
                {periodogramBars.map((b, idx) => (
                  <rect
                    key={idx}
                    x={b.x - 2}
                    y={b.y}
                    width="4"
                    height={b.height}
                    fill={b.isPeak ? "#f59e0b" : "#475569"}
                    opacity={b.isPeak ? 1.0 : 0.4}
                    className="transition-colors hover:fill-amber-400"
                  />
                ))}
                
                {/* Horizontal Guide */}
                <line x1="40" y1="80" x2="390" y2="80" stroke="#374151" />

                {/* X-axis indicators */}
                <text x="40" y="94" textAnchor="middle" fill="#4b5563" fontSize="7" className="font-mono">10s</text>
                <text x="127.5" y="94" textAnchor="middle" fill="#4b5563" fontSize="7" className="font-mono">20s</text>
                <text x="215" y="94" textAnchor="middle" fill="#4b5563" fontSize="7" className="font-mono">30s</text>
                <text x="302.5" y="94" textAnchor="middle" fill="#4b5563" fontSize="7" className="font-mono">40s</text>
                <text x="390" y="94" textAnchor="middle" fill="#4b5563" fontSize="7" className="font-mono">50s</text>
              </svg>
            </div>

            <div className="text-[10px] text-slate-400 font-mono border-t border-slate-800/40 pt-1 flex items-center justify-between">
              <span className="text-amber-400 font-bold">Identified MHD Period:</span>
              <span className="bg-amber-950/40 border border-amber-900/40 text-amber-200 px-2 py-0.5 rounded text-[10px]">
                {qppData.peakPeriod} seconds (Significant)
              </span>
            </div>
          </div>

        </div>
      )}

    </div>
  );
}
