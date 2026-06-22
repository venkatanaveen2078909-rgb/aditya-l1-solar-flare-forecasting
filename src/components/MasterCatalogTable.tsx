/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from "react";
import { MasterCatalogEvent } from "../types";
import { Orbit, Zap, Activity } from "lucide-react";

interface CatalogProps {
  catalog: MasterCatalogEvent[];
}

export default function MasterCatalogTable({ catalog }: CatalogProps) {
  
  // Format W/m² into simple standard notation
  const formatSxrFlux = (flux: number) => {
    return flux.toExponential(3);
  };

  // Class badge helper
  const classBadges: Record<string, string> = {
    A: "bg-slate-800 text-slate-400 border-slate-700",
    B: "bg-emerald-900/20 text-emerald-400 border-emerald-800/30",
    C: "bg-sky-950/40 text-sky-400 border-sky-800/30",
    M: "bg-amber-950/40 text-amber-400 border-amber-800/30",
    X: "bg-rose-950/40 text-rose-400 border-rose-800/30 animate-pulse font-bold"
  };

  // Convert catalog to CSV for downloading
  const downloadCsv = () => {
    if (catalog.length === 0) return;
    const headers = ["Event ID", "Start Time", "Peak Time", "Stop Time", "Flare Class", "Peak Flux (W/m2)", "Neupert Delay (s)", "QPP Period (s)", "Confidence (%)", "Status"];
    const rows = catalog.map((f) => [
      f.id,
      f.startTime,
      f.peakTime,
      f.stopTime,
      f.flareClass,
      f.peakFlux,
      f.neupertDelaySeconds,
      f.qpp?.detected ? f.qpp.periodSeconds : "None",
      f.confidence,
      f.status
    ]);
    const csvContent = "data:text/csv;charset=utf-8," 
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");
      
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `aditya_l1_flare_master_catalog_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="bg-slate-900 border border-slate-800 rounded-sm p-4">
      <div className="flex items-center justify-between border-b border-slate-800/60 pb-2.5 mb-3.5">
        <div>
          <h2 className="text-xs font-bold uppercase tracking-wider text-slate-100 flex items-center space-x-1.5">
            <Orbit className="h-4 w-4 text-orange-500 animate-pulse" />
            <span>Fused Master Flare Events Catalog (ISSDC Calibrated)</span>
          </h2>
          <p className="text-[10px] text-slate-400 font-sans">
            Cross-calibrated alignment compiling SoLEXS thermal onset against HEL1OS non-thermal acceleration pulses.
          </p>
        </div>

        <button
          id="btn-export-catalog"
          onClick={downloadCsv}
          disabled={catalog.length === 0}
          className={`flex items-center space-x-1 px-2.5 py-1 rounded-sm text-[10px] uppercase font-mono tracking-wider font-semibold border cursor-pointer border-slate-700 bg-slate-800 text-slate-200 hover:bg-slate-700 transition ${
            catalog.length === 0 ? "opacity-40 cursor-not-allowed" : ""
          }`}
        >
          <span>Export CSV Catalog</span>
        </button>
      </div>

      {catalog.length === 0 ? (
        <div className="text-center py-6 border border-dashed border-slate-800 rounded-sm bg-slate-950/20">
          <Activity className="h-6 w-6 text-slate-700 mx-auto mb-1.5" />
          <p className="text-[10px] text-slate-500 font-mono">No Solar Flare Events Isolated in Current Telemetry Window</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table id="master-catalog-element-table" className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 font-mono text-[10px] uppercase">
                <th className="py-2.5 px-3">Catalog ID</th>
                <th className="py-2.5 px-2 text-emerald-400 font-semibold text-center">● Start (Green)</th>
                <th className="py-2.5 px-2 text-slate-100 font-semibold text-center">■ Peak (Black)</th>
                <th className="py-2.5 px-2 text-rose-500 font-semibold text-center">▲ Stop (Red)</th>
                <th className="py-2.5 px-2 text-center">Class</th>
                <th className="py-2.5 px-3 text-right">SXR peak flux (W/m²)</th>
                <th className="py-2.5 px-3 text-right text-orange-400">Neupert Delay</th>
                <th className="py-2.5 px-3 text-right text-teal-400">QPP Oscillation</th>
                <th className="py-2.5 px-2 text-center">Confidence</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50 text-slate-300 font-mono text-[11px]">
              {catalog.map((f, idx) => (
                <tr key={idx} className="hover:bg-slate-800/30 transition-colors">
                  <td className="py-3 px-3 font-semibold text-slate-400">{f.id}</td>
                  
                  {/* Start Marker Time index */}
                  <td className="py-3 px-2 text-center text-emerald-400">
                    <span className="bg-emerald-950/20 border border-emerald-500/20 px-1.5 py-0.5 rounded text-[10px]">
                      +{f.startIndex}s
                    </span>
                  </td>

                  {/* Peak Marker Time index */}
                  <td className="py-3 px-2 text-center text-slate-100 font-bold">
                    <span className="bg-slate-950 border border-slate-500 px-1.5 py-0.5 rounded text-[10px]">
                      +{f.peakIndex}s
                    </span>
                  </td>

                  {/* Stop Marker Time index */}
                  <td className="py-3 px-2 text-center text-rose-400">
                    <span className="bg-rose-950/20 border border-rose-500/20 px-1.5 py-0.5 rounded text-[10px]">
                      +{f.stopIndex}s
                    </span>
                  </td>

                  {/* Flare Class */}
                  <td className="py-2 px-2 text-center">
                    <span className={`px-2 py-0.5 rounded border text-[10px] uppercase font-bold tracking-wider ${classBadges[f.flareClass] || classBadges.A}`}>
                      {f.flareClass}-Class
                    </span>
                  </td>

                  {/* GOES equivalent peak W/m² */}
                  <td className="py-3 px-3 text-right font-semibold text-slate-200">
                    {formatSxrFlux(f.peakFlux)}
                  </td>

                  {/* Neupert Delay (HXR peak leading SXR peak) */}
                  <td className="py-3 px-3 text-right text-orange-400 font-semibold text-[10px]">
                    <Zap className="h-3 w-3 inline mr-1 text-orange-500" />
                    +{f.neupertDelaySeconds}s delay
                  </td>

                  {/* Detected QPP details */}
                  <td className="py-3 px-3 text-right text-teal-400 font-semibold text-[10px]">
                    {f.qpp?.detected ? (
                      <span className="bg-teal-950/40 border border-teal-900 px-2 py-0.5 rounded">
                        {f.qpp.periodSeconds}s period (conf: {f.qpp.confidence}%)
                      </span>
                    ) : (
                      <span className="text-slate-600">None detected</span>
                    )}
                  </td>

                  {/* Confidence / Status */}
                  <td className="py-3 px-2 text-center">
                    <span className={`text-[10px] font-bold ${f.confidence >= 90 ? "text-sky-400" : "text-amber-500"}`}>
                      {f.confidence}%
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
