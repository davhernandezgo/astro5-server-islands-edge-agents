import { EdgeNodeTelemetry } from '../../domain/entities/EdgeNodeTelemetry.js';
import type { IEdgeTelemetryCollector } from '../../domain/ports/IEdgeTelemetryCollector.js';
import type { EdgeRegionCode } from '../../domain/types.js';
import { REGION_METADATA } from '../../domain/types.js';

export class EdgeTelemetryCollectorAdapter implements IEdgeTelemetryCollector {
  private cachedNodes: Map<EdgeRegionCode, EdgeNodeTelemetry> = new Map();

  constructor() {
    this.refreshTelemetry();
  }

  private refreshTelemetry(): void {
    const regions: EdgeRegionCode[] = ['iad', 'fra', 'sfo', 'sin', 'gru', 'nrt'];
    const baselines: Record<EdgeRegionCode, { p50: number; p95: number; p99: number; cold: number; cache: number }> = {
      iad: { p50: 3, p95: 7, p99: 12, cold: 0.8, cache: 96.4 },
      fra: { p50: 4, p95: 9, p99: 16, cold: 1.1, cache: 95.8 },
      sfo: { p50: 2, p95: 6, p99: 10, cold: 0.5, cache: 98.2 },
      sin: { p50: 6, p95: 14, p99: 22, cold: 1.4, cache: 94.1 },
      gru: { p50: 9, p95: 19, p99: 29, cold: 1.9, cache: 92.5 },
      nrt: { p50: 5, p95: 11, p99: 18, cold: 0.9, cache: 96.0 }
    };

    for (const r of regions) {
      const b = baselines[r];
      const meta = REGION_METADATA[r];
      const jitter = (Math.random() - 0.5) * 2;

      this.cachedNodes.set(
        r,
        new EdgeNodeTelemetry({
          regionCode: r,
          locationName: `${meta.name} ${meta.flag}`,
          p50LatencyMs: Math.max(1, Math.round(b.p50 + jitter)),
          p95LatencyMs: Math.max(3, Math.round(b.p95 + jitter * 1.5)),
          p99LatencyMs: Math.max(5, Math.round(b.p99 + jitter * 2)),
          coldStartRatePct: Number((b.cold + Math.random() * 0.3).toFixed(2)),
          cacheHitRatePct: Number((b.cache + (Math.random() - 0.5) * 0.8).toFixed(2)),
          activeWorkers: 120 + Math.floor(Math.random() * 80),
          cpuUtilizationPct: 24 + Math.floor(Math.random() * 30),
          memoryMb: 128,
          lastSampledAt: new Date().toISOString()
        })
      );
    }
  }

  public async sampleAllNodes(): Promise<EdgeNodeTelemetry[]> {
    this.refreshTelemetry();
    return Array.from(this.cachedNodes.values());
  }

  public async getNodeByRegion(region: EdgeRegionCode): Promise<EdgeNodeTelemetry | null> {
    return this.cachedNodes.get(region) ?? null;
  }

  public async getGlobalAverages(): Promise<{
    avgP99LatencyMs: number;
    avgColdStartRatePct: number;
    avgCacheHitRatePct: number;
    totalWorkers: number;
  }> {
    const nodes = Array.from(this.cachedNodes.values());
    const count = nodes.length;

    const avgP99LatencyMs = Math.round(nodes.reduce((acc, n) => acc + n.p99LatencyMs, 0) / count);
    const avgColdStartRatePct = Number(
      (nodes.reduce((acc, n) => acc + n.coldStartRatePct, 0) / count).toFixed(2)
    );
    const avgCacheHitRatePct = Number(
      (nodes.reduce((acc, n) => acc + n.cacheHitRatePct, 0) / count).toFixed(2)
    );
    const totalWorkers = nodes.reduce((acc, n) => acc + n.activeWorkers, 0);

    return {
      avgP99LatencyMs,
      avgColdStartRatePct,
      avgCacheHitRatePct,
      totalWorkers
    };
  }
}
