/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from "react";
import { MasterCatalogEvent, TelemetryPoint } from "../types";
import { Sparkles, MessageCircle, RefreshCw, Send, AlertTriangle, Cpu, Lightbulb } from "lucide-react";

interface CopilotProps {
  telemetry: TelemetryPoint[];
  catalog: MasterCatalogEvent[];
  currentClass: string;
  cursorIndex: number;
}

export default function GeminiCopilot({
  telemetry,
  catalog,
  currentClass,
  cursorIndex
}: CopilotProps) {
  const [response, setResponse] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [errorString, setErrorString] = useState<string>("");

  // Retrieve selected flare statistics or calculate on the fly
  const getSelectedEventStats = () => {
    // Look for active flare in catalog
    const activeFlare = catalog.find(f => cursorIndex >= f.startIndex && cursorIndex <= f.stopIndex) 
      || catalog[catalog.length - 1];

    if (activeFlare) {
      return {
        qppDetected: !!activeFlare.qpp?.detected,
        qppPeriod: activeFlare.qpp?.periodSeconds || 0,
        qppPower: activeFlare.qpp?.power || 0,
        neupertDelay: activeFlare.neupertDelaySeconds,
      };
    }
    return {
      qppDetected: false,
      qppPeriod: 0,
      qppPower: 0,
      neupertDelay: 120,
    };
  };

  const getLatestTelemetryValues = () => {
    const p = telemetry[cursorIndex] || telemetry[telemetry.length - 1];
    if (p) {
      return {
        solexs: p.solexs_total,
        helios: p.helios_total,
        hardening: p.hardeningRatio,
      };
    }
    return { solexs: 1.2e-6, helios: 151, hardening: 1.05 };
  };

  const requestInterpretation = async (scenarioType: string) => {
    setLoading(true);
    setErrorString("");
    setResponse("");

    const stats = getSelectedEventStats();
    const lValues = getLatestTelemetryValues();

    try {
      const res = await fetch("/api/gemini/explain", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          eventStats: {
            ...stats,
            scenario: scenarioType
          },
          latestValues: lValues,
          currentClass: currentClass
        })
      });

      const result = await res.json();
      if (res.ok) {
        setResponse(result.response);
      } else {
        setErrorString(result.error || "Failed to parse physics report.");
      }
    } catch (err: any) {
      setErrorString("Communication error trying to establish secure link with Gemini model.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-4 flex flex-col gap-3.5">
      
      {/* Header */}
      <div className="border-b border-slate-800 pb-2 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <div className="h-6 w-6 rounded bg-gradient-to-tr from-purple-600 to-indigo-500 flex items-center justify-center text-white">
            <Sparkles className="h-3.5 w-3.5" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-slate-100 uppercase tracking-wide">
              ISRO Heliophysics Copilot (Gemini-Powered)
            </h3>
            <p className="text-[10px] text-slate-500 font-sans">
              Conduct real-time, physics-informed audits of Aditya-L1 spacecraft telemetry.
            </p>
          </div>
        </div>
      </div>

      {/* Prompts Action Grid */}
      <div className="grid grid-cols-2 gap-2">
        <button
          onClick={() => requestInterpretation("magnetic_resonance")}
          disabled={loading}
          className="bg-slate-950 hover:bg-slate-800 border border-slate-850 p-2.5 rounded-sm text-left text-[11px] transition duration-150 group cursor-pointer"
        >
          <div className="flex items-center space-x-1 mb-1 text-purple-400 font-semibold">
            <Cpu className="h-3.5 w-3.5" />
            <span>MHD Pulsations & QPPs</span>
          </div>
          <span className="text-slate-500 text-[10px] block leading-snug">
            Analyze loop oscillations to profile the active magnetic arc.
          </span>
        </button>

        <button
          onClick={() => requestInterpretation("neupert_delay")}
          disabled={loading}
          className="bg-slate-950 hover:bg-slate-800 border border-slate-850 p-2.5 rounded-sm text-left text-[11px] transition duration-150 group cursor-pointer"
        >
          <div className="flex items-center space-x-1 mb-1 text-amber-500 font-semibold">
            <Lightbulb className="h-3.5 w-3.5" />
            <span>Neupert Alignment Audit</span>
          </div>
          <span className="text-slate-500 text-[10px] block leading-snug">
            Verify if HXR integral matches thermal rise slope timings.
          </span>
        </button>

        <button
          onClick={() => requestInterpretation("noaa_thresholds")}
          disabled={loading}
          className="bg-slate-950 hover:bg-slate-800 border border-slate-850 p-2.5 rounded-sm text-left text-[11px] transition duration-150 group cursor-pointer col-span-2"
        >
          <div className="flex items-center space-x-1 mb-1 text-rose-400 font-semibold">
            <AlertTriangle className="h-4 w-4" />
            <span>Evaluate NOAA SWPC Danger Thresholds</span>
          </div>
          <span className="text-slate-500 text-[10px] block leading-snug">
            Draft warning briefings for GPS degradation, satellite damage, and electrical grid storms.
          </span>
        </button>
      </div>

      {/* Output / Audit View */}
      <div className="relative flex-1 min-h-[160px] max-h-[280px] overflow-y-auto bg-slate-950 border border-slate-850 rounded-sm p-3 font-sans leading-relaxed text-xs">
        
        {loading && (
          <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex flex-col items-center justify-center space-y-2">
            <RefreshCw className="h-6 w-6 text-purple-500 animate-spin" />
            <span className="text-[10px] text-slate-400 font-mono tracking-wider uppercase">Compiling Space Physics Audit...</span>
          </div>
        )}

        {errorString && (
          <div className="bg-rose-950/20 border border-rose-900 text-rose-400 px-3 py-2 rounded text-[11px] flex gap-2">
            <AlertTriangle className="h-4 w-4 flex-shrink-0" />
            <span>{errorString}</span>
          </div>
        )}

        {!response && !loading && !errorString && (
          <div className="flex flex-col items-center justify-center h-full text-slate-600 text-[11px] py-10">
            <MessageCircle className="h-7 w-7 mb-2 text-slate-800" />
            <p className="font-semibold text-slate-500">Aditya-L1 Heliophysics Audit Ready</p>
            <p className="text-center text-[10px] mt-1 text-slate-600 max-w-xs leading-normal">
              Click any of the physical parameters quick-prompts above. Gemini will parse the active SoLEXS & HEL1OS measurements.
            </p>
          </div>
        )}

        {response && (
          <div className="text-slate-300 select-text whitespace-pre-wrap text-[11px] font-sans">
            <div className="border-b border-purple-900/30 pb-2 mb-2 flex items-center justify-between font-mono text-[9px] text-purple-400">
              <span>PHYSICS AUDIT REPORT #AL1-SPAWEATHER</span>
              <span>CLASSIFIED: SECURE / UNCLASSIFIED</span>
            </div>
            {response}
          </div>
        )}

      </div>

    </div>
  );
}
