/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface TelemetryPoint {
  timeIndex: number; // sequential counter (representing seconds or nominal grid epochs)
  timestamp: string; // ISO 8601 formatting

  // SoLEXS (Soft X-Ray, 2-22 keV / 1-30 keV) thermal channels
  solexs_low: number;   // 2 - 4 keV (gradual thermal rise)
  solexs_med: number;   // 4 - 8 keV (moderate thermal rise)
  solexs_high: number;  // 8 - 15 keV (high thermal flare energy)
  solexs_total: number; // integrated/summed flux (W/m² equivalent calibrated)

  // SoLEXS derived components
  solexs_bg: number;          // rolling baseline background flux (W/m²)
  solexs_dsxr_dt: number;     // time-derivative of thermal SXR flux (W/m²/s)

  // HEL1OS (Hard X-Ray, 8-150 keV) non-thermal channels
  helios_cdte_low: number;   // 8 - 20 keV (precursor thermal/non-thermal mix)
  helios_cdte_high: number;  // 20 - 40 keV (non-thermal impulsive spikes)
  helios_czt_low: number;    // 40 - 80 keV (strong non-thermal power)
  helios_czt_high: number;   // 80 - 150 keV (extreme electron bremsstrahlung)
  helios_total: number;      // integrated non-thermal flux

  // HEL1OS derived components
  helios_bg: number;         // rolling background for HEL1OS

  // Biophysical precursor / diagnostic indicators
  hardeningRatio: number;      // helios_cdte_high / Solexs_low (amplitude-independent ratio)
  precursorHeating: boolean;   // true if slow thermal build-up matches precursor parameters
  precursorHeatingStrength: number; // precursor signal strength (0 to 1)
  hxr_microburst_rate: number; // calculated sub-threshold burst spikes per minute
  cdte_variance: number;       // background-subtracted CdTe channel variance (high jitter)

  // Simulation indicators
  isGroundTruthFlare: boolean;
  groundTruthClass?: string;   // A, B, C, M, X
}

export interface MasterCatalogEvent {
  id: string;
  startTime: string;
  peakTime: string;
  stopTime: string;
  startIndex: number;
  peakIndex: number;
  stopIndex: number;
  flareClass: 'A' | 'B' | 'C' | 'M' | 'X';
  peakFlux: number; // exact W/m² (GOES calibrated)
  contributingEvidence: {
    sxrRise: boolean;
    hxrImpulsiveCorroborated: boolean;
    hardeningLead: boolean;
    leadTimeSeconds: number; // Hardening peak preceding SXR peak
  };
  qpp?: {
    detected: boolean;
    periodSeconds: number; // oscillatory period discovered
    power: number;         // Lomb-Scargle power rating
    confidence: number;    // calibrated probability of real QPP
  };
  neupertDelaySeconds: number; // HXR peak to SXR peak delay
  confidence: number; // 0 to 100%
  status: 'confirmed' | 'suspect' | 'glitch';
}

export interface AlertTrigger {
  id: string;
  timestamp: string;
  timeIndex: number;
  type: 'PRECURSOR_HEATING' | 'SPECTRAL_HARDENING' | 'CUSUM_ONSET' | 'NEUPERT_ALERT';
  message: string;
  flareClassPrediction?: 'C' | 'M' | 'X';
  probability: number;
  features: {
    hardeningRatio: number;
    sxrSlope: number;
    microburstRate: number;
    precursorFlag: boolean;
  };
}

export interface HorizonForecast {
  timeIndex: number;
  timestamp: string;
  horizonMinutes: number; // N
  overallProbability: number; // calibrated P(flare occurring in next N minutes)
  classProbabilities: {
    C: number;
    M: number;
    X: number;
  };
  activeTriggers: string[]; // reasons for the prediction
  neupertRatioForecast: number; // modeled upcoming integrated heating
}

export interface AblationMetric {
  pipeline: 'SXR-only' | 'HXR-only' | 'Fused (SoLEXS + HEL1OS)';
  tpr: number; // True Positive Rate %
  fpr: number; // False Positive Rate %
  meanLeadTimeMinutes: number; // Lead time before peak
}

export interface EvaluationReport {
  tpr: number;
  fpr: number;
  medianLeadTimeMinutes: Record<'C' | 'M' | 'X', number>;
  iqrLeadTimeMinutes: Record<'C' | 'M' | 'X', { q1: number; q3: number }>;
  pipelineProcessingLatencyMs: number; // latency of end-to-end nowcast/forecast trigger
  ablation: AblationMetric[];
}

export interface EventPreset {
  id: string;
  name: string;
  description: string;
  flareClass: 'C' | 'M' | 'X' | 'QUIET';
  qppPeriodSeconds?: number;
}
