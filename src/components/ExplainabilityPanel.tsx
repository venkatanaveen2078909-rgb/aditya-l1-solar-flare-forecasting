/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo } from "react";
import { TelemetryPoint, HorizonForecast, MasterCatalogEvent } from "../types";
import { HelpCircle, ChevronRight, CheckCircle2, ShieldAlert, Thermometer, Zap } from "lucide-react";

interface ExplainProps {
  currentPoint: TelemetryPoint | null;
  currentForecast: HorizonForecast | null;
  catalog: MasterCatalogEvent[];
}

export default function ExplainabilityPanel({
  currentPoint,
  currentForecast,
  catalog
}: ExplainProps) {
  
  // Find relative physical timings
  const explainingLogs = useMemo(() => {
    if (!currentPoint) return [];

    const logs: string[] = [];
    const hr = currentPoint.hardeningRatio;
    const slope = currentPoint.solexs_dsxr_dt;
    const micro = currentPoint.hxr_microburst_rate;

    if (hr > 1.8) {
      logs.push(`⚠️ Spectral Hardening Index is elevated at ${hr.toFixed(2)} (Threshold: 1.8). High-energy hard X-ray counts exceed soft thermal bands, a classic sign of non-thermal electron beam bursts.`);
    } else {
      logs.push(`✓ Spectral Hardening Index is nominal at ${hr.toFixed(2)} (< 1.8). Corona electron populations are in thermal equilibrium.`);
    }

    if (slope > 5e-7) {
      logs.push(`⚠️ SXR Thermal Rise Rate (dSXR/dt) is climbing sharply (${(slope * 1e6).toFixed(2)} μW/m²/s). In accordance with the Neupert Effect, this slope corresponds directly to non-thermal energy deposition rates.`);
    } else {
      logs.push(`✓ Corona thermal gradient is low (${(slope * 1e6).toFixed(3)} μW/m²/s). Standard plasma cooling.`);
    }

    if (currentPoint.precursorHeating) {
      logs.push(`🔥 Standalone Precursor Coral Heating Trigger is ACTIVE. Low-energy SXR channels (2-4 keV) demonstrate gradual hot-loop filling before the main impulsive collapse.`);
    }

    if (micro > 3) {
      logs.push(`⚠️ HEL1OS count logs indicate sub-threshold hard X-ray whisper bursts at ${micro} spikes/minute. Micro-reconnections are heating the flare site.`);
    }

    return logs;
  }, [currentPoint]);

  if (!currentPoint || !currentForecast) {
    return (
      <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 h-full flex items-center justify-center font-mono text-xs text-slate-500 text-center">
        Diagnosing Orbit Physics...
      </div>
    );
  }

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 flex flex-col gap-3.5">
      
      {/* Header */}
      <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
        <h3 className="text-xs font-bold text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
          <HelpCircle className="h-4 w-4 text-emerald-400" />
          <span>Physical Diagnostic & Explainability Board</span>
        </h3>
        <span className="text-[9px] bg-slate-950 font-mono text-slate-500 border border-slate-850 px-1.5 py-0.2 rounded">
          Model: Aditya-L1 Neupert Resolver
        </span>
      </div>

      {/* Numerical physical parameters gauge dials */}
      <div className="grid grid-cols-2 gap-3">
        
        {/* Metric 1: Hardening Ratio */}
        <div className="bg-slate-950/55 p-3 rounded-lg border border-slate-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono tracking-wide uppercase">Spectral Hardening Index</span>
            <Zap className={`h-3 w-3 ${currentPoint.hardeningRatio > 1.8 ? "text-amber-400 animate-pulse" : "text-slate-600"}`} />
          </div>
          <div className="my-2 flex items-baseline space-x-1.5">
            <span className={`text-xl font-bold font-mono tracking-tight ${currentPoint.hardeningRatio > 1.8 ? "text-amber-400" : "text-emerald-400"}`}>
              {currentPoint.hardeningRatio.toFixed(2)}
            </span>
            <span className="text-[9px] text-slate-600 font-mono">ratio</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${currentPoint.hardeningRatio > 1.8 ? "bg-amber-500" : "bg-emerald-500"}`}
              style={{ width: `${Math.min(100, (currentPoint.hardeningRatio / 4) * 100)}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-500 font-mono block mt-1.5">Critical limit: 1.80 (Non-thermal precursor)</span>
        </div>

        {/* Metric 2: SXR Heating Slope */}
        <div className="bg-slate-950/55 p-3 rounded-lg border border-slate-850 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-[10px] text-slate-400 font-mono tracking-wide uppercase">Thermal SXR slope (dSXR/dt)</span>
            <Thermometer className={`h-3 w-3 ${currentPoint.solexs_dsxr_dt > 5e-7 ? "text-red-400 animate-pulse" : "text-slate-600"}`} />
          </div>
          <div className="my-2 flex items-baseline space-x-1.5">
            <span className={`text-xl font-bold font-mono tracking-tight ${currentPoint.solexs_dsxr_dt > 5e-7 ? "text-red-400" : "text-emerald-400"}`}>
              {(currentPoint.solexs_dsxr_dt * 1e6).toFixed(2)}
            </span>
            <span className="text-[9px] text-slate-600 font-mono">μW/m²/s</span>
          </div>
          {/* Progress bar */}
          <div className="w-full bg-slate-800 h-1.5 rounded-full overflow-hidden">
            <div
              className={`h-full rounded-full ${currentPoint.solexs_dsxr_dt > 5e-7 ? "bg-rose-500" : "bg-emerald-500"}`}
              style={{ width: `${Math.min(100, (currentPoint.solexs_dsxr_dt / 5e-6) * 100)}%` }}
            />
          </div>
          <span className="text-[9px] text-slate-500 font-mono block mt-1.5">Critical limit: 0.50 μW/m²/s (Neupert Rise)</span>
        </div>

      </div>

      {/* Diagnostic explainability chain */}
      <div className="bg-slate-950/40 p-3 rounded-lg border border-slate-850 flex-1">
        <span className="text-[10px] text-slate-400 font-mono font-bold block mb-2 uppercase tracking-wide">
          Active Space-Weather Warning Diagnostics
        </span>
        <div className="flex flex-col gap-2">
          {explainingLogs.map((log, lIdx) => (
            <div key={lIdx} className="flex items-start space-x-1.5 text-[10px] text-slate-300 font-sans leading-normal">
              <ChevronRight className="h-3 w-3 mt-0.5 text-slate-600 flex-shrink-0" />
              <span>{log}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Neupert Effect Physical Alignment Card */}
      <div className="bg-slate-900 border border-slate-800 p-3 rounded-lg flex items-center justify-between gap-3 text-[11px]">
        <div className="flex items-center space-x-2">
          <div className="h-7 w-7 rounded-lg bg-orange-950 flex items-center justify-center text-orange-400 font-bold font-mono">
            N
          </div>
          <div>
            <span className="font-semibold text-slate-200 block">The Neupert Alignment Principle</span>
            <span className="text-slate-500 text-[10px]">
              Non-thermal electrons (HEL1OS HXR) deposition drives thermal expansion (SoLEXS SXR).
            </span>
          </div>
        </div>
        <div className="text-right">
          <span className="text-[10px] text-slate-400 font-mono block">Modeled Delay</span>
          <span className="text-orange-400 font-mono font-bold font-semibold block text-right">
            ~1.5m - 4.2m before peak
          </span>
        </div>
      </div>

    </div>
  );
}
