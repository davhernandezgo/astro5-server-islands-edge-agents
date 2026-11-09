import type { EdgeRegionCode } from '../types.js';

export interface EdgeNodeTelemetryProps {
  regionCode: EdgeRegionCode;
  locationName: string;
  p50LatencyMs: number;
  p95LatencyMs: number;
  p99LatencyMs: number;
  coldStartRatePct: number;
  cacheHitRatePct: number;
  activeWorkers: number;
  cpuUtilizationPct: number;
  memoryMb: number;
  lastSampledAt: string;
}

export class EdgeNodeTelemetry {
  private props: EdgeNodeTelemetryProps;

  constructor(props: EdgeNodeTelemetryProps) {
    this.props = { ...props };
  }

  get regionCode(): EdgeRegionCode {
    return this.props.regionCode;
  }

  get locationName(): string {
    return this.props.locationName;
  }

  get p50LatencyMs(): number {
    return this.props.p50LatencyMs;
  }

  get p95LatencyMs(): number {
    return this.props.p95LatencyMs;
  }

  get p99LatencyMs(): number {
    return this.props.p99LatencyMs;
  }

  get coldStartRatePct(): number {
    return this.props.coldStartRatePct;
  }

  get cacheHitRatePct(): number {
    return this.props.cacheHitRatePct;
  }

  get activeWorkers(): number {
    return this.props.activeWorkers;
  }

  get cpuUtilizationPct(): number {
    return this.props.cpuUtilizationPct;
  }

  get memoryMb(): number {
    return this.props.memoryMb;
  }

  get lastSampledAt(): string {
    return this.props.lastSampledAt;
  }

  public isHealthy(): boolean {
    return this.props.p99LatencyMs < 45 && this.props.cpuUtilizationPct < 85;
  }

  public toJSON(): EdgeNodeTelemetryProps {
    return { ...this.props };
  }
}
