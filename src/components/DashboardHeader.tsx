/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { Activity, ShieldAlert, Cpu, Clock, RefreshCw } from "lucide-react";
import { EvaluationReport } from "../types";

interface HeaderProps {
  evaluation: EvaluationReport | null;
  currentClass: string;
  isStreaming: boolean;
  onToggleStream: () => void;
  onReset: () => void;
  selectedPresetName: string;
  processingLatency: number;
}

export default function DashboardHeader({
  evaluation,
  currentClass,
  isStreaming,
  onToggleStream,
  onReset,
  selectedPresetName,
  processingLatency,
}: HeaderProps) {
  const [currentTime, setCurrentTime] = useState<string>(new Date().toISOString());

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date().toISOString());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const classColors: Record<string, string> = {
    QUIET: "border-emerald-500/30 text-emerald-400 bg-emerald-950/20",
    C: "border-sky-500/30 text-sky-400 bg-sky-950/20",
    M: "border-amber-500/30 text-amber-400 bg-amber-950/20",
    X: "border-rose-500/30 text-rose-400 bg-rose-950/20 animated-pulse",
  };

  return (
    <header className="border-b border-slate-800 bg-slate-900 sticky top-0 z-40">
      <div className="max-w-7xl mx-auto px-4 py-2 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between py-1">
          
          {/* Brand Logo & Mission Identity - High Density Mode */}
          <div className="flex items-center space-x-3">
            <div className="w-8 h-8 bg-amber-500 rounded-sm flex items-center justify-center text-black font-bold text-xs font-mono">
              A1
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-sm font-bold tracking-widest uppercase text-slate-100">
                  Aditya-L1 Heliosphere-SXR System
                </h1>
                <span className="bg-amber-500/10 text-amber-500 text-[9px] font-mono px-1.5 py-0.2 rounded border border-amber-500/20 uppercase">
                  ACTIVE
                </span>
              </div>
              <p className="text-[10px] text-amber-500/80 font-mono">
                INSTRUMENT STATUS: SOLEXS [NOMINAL] | HEL1OS [FLARE-MODE]
              </p>
            </div>
          </div>

          {/* Preset details & Controls */}
          <div className="flex flex-wrap items-center gap-2">
            <div className="bg-slate-950 px-2.5 py-1 rounded border border-slate-800 max-w-xs sm:max-w-md">
              <span className="text-[8px] text-slate-500 block uppercase font-mono tracking-wider">Active Configuration</span>
              <span className="text-[10px] font-semibold font-mono text-slate-200 truncate block">
                {selectedPresetName}
              </span>
            </div>

            <button
              id="btn-stream-toggle"
              onClick={onToggleStream}
              className={`flex items-center space-x-1.5 px-3 py-1 rounded text-[10px] font-mono uppercase tracking-wider transition-colors border shadow-xs cursor-pointer ${
                isStreaming
                  ? "bg-amber-500/10 text-amber-400 border-amber-500/30 hover:bg-amber-500/20"
                  : "bg-emerald-600 text-white border-emerald-500 hover:bg-emerald-500"
              }`}
            >
              <RefreshCw className={`h-3 w-3 ${isStreaming ? "animate-spin" : ""}`} />
              <span>{isStreaming ? "Pause Stream" : "Start Live Stream"}</span>
            </button>

            <button
              id="btn-reset-scene"
              onClick={onReset}
              className="bg-slate-850 text-slate-300 border border-slate-700 hover:bg-slate-800 px-3 py-1 rounded text-[10px] uppercase font-mono tracking-wider cursor-pointer"
            >
              Reset
            </button>
          </div>

        </div>

        {/* Diagnostic Bar / Execution Speed & Key Evaluation Specs */}
        <div className="mt-1 pt-1.5 pb-0.5 border-t border-slate-800/60 grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="flex items-center space-x-2">
            <Clock className="h-3 w-3 text-slate-500" />
            <div>
              <span className="text-[8px] text-slate-500 block font-mono uppercase">Mission Time (UTC)</span>
              <span className="text-[10px] font-mono text-slate-300">{currentTime}</span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <Cpu className="h-3 w-3 text-slate-500" />
            <div>
              <span className="text-[8px] text-slate-500 block font-mono uppercase">RELIABILITY SCALE</span>
              <span className="text-[10px] font-mono text-emerald-400">
                {evaluation ? `${evaluation.tpr}% TPR` : "Calculating..."}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <ShieldAlert className="h-3 w-3 text-slate-500" />
            <div>
              <span className="text-[8px] text-slate-500 block font-mono uppercase">Pipeline Latency</span>
              <span className="text-[10px] font-mono text-emerald-400">
                {processingLatency ? `${processingLatency.toFixed(3)}s` : "0.82s"}
              </span>
            </div>
          </div>

          <div className="flex items-center space-x-2 justify-end lg:justify-start">
            <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${classColors[currentClass] || classColors.QUIET}`}>
              [STATUS: {currentClass}]
            </span>
          </div>
        </div>

      </div>
    </header>
  );
}
