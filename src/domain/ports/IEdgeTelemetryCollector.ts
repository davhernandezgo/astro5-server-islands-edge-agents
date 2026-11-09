import type { EdgeNodeTelemetry } from '../entities/EdgeNodeTelemetry.js';
import type { EdgeRegionCode } from '../types.js';

export interface IEdgeTelemetryCollector {
  sampleAllNodes(): Promise<EdgeNodeTelemetry[]>;
  getNodeByRegion(region: EdgeRegionCode): Promise<EdgeNodeTelemetry | null>;
  getGlobalAverages(): Promise<{
    avgP99LatencyMs: number;
    avgColdStartRatePct: number;
    avgCacheHitRatePct: number;
    totalWorkers: number;
  }>;
}
