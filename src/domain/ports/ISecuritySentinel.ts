import type { ThreatVector } from '../entities/ThreatVector.js';

export interface SecurityScanOptions {
  sourceIp?: string;
  maxTokenEntropy?: number;
  strictMode?: boolean;
}

export interface ISecuritySentinel {
  analyzePayload(payload: string, options?: SecurityScanOptions): Promise<ThreatVector>;
  getRecentThreats(limit?: number): Promise<ThreatVector[]>;
}
