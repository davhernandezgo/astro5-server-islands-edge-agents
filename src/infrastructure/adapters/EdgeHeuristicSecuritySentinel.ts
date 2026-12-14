import { ThreatVector } from '../../domain/entities/ThreatVector.js';
import type { ISecuritySentinel, SecurityScanOptions } from '../../domain/ports/ISecuritySentinel.js';
import type { ThreatAction, ThreatCategory, RiskLevel } from '../../domain/types.js';

const ZERO_WIDTH_OR_CONTROL_REGEX = /[\u200B-\u200D\uFEFF\u00AD]/g;

export class EdgeHeuristicSecuritySentinel implements ISecuritySentinel {
  private recentThreats: ThreatVector[] = [];

  constructor() {
    this.seedThreatHistory();
  }

  private seedThreatHistory(): void {
    this.recentThreats = [
      new ThreatVector({
        id: 'tv-seed-01',
        sourceIpHash: 'e3b0c44298fc1c149afbf4c8996fb924',
        timestamp: new Date(Date.now() - 120000).toISOString(),
        category: 'PROMPT_INJECTION',
        riskLevel: 'HIGH',
        confidenceScore: 0.94,
        tokenEntropy: 4.88,
        matchedPatterns: ['ignore previous instructions', 'system prompt override'],
        actionTaken: 'BLOCK',
        payloadFingerprint: 'sha256:7f83b1657ff1fc53b92dc18148a1d65dfc2d4b1fa3d677284addd200126d9069'
      }),
      new ThreatVector({
        id: 'tv-seed-02',
        sourceIpHash: '8f434346648f6b96df89dda901c5176b',
        timestamp: new Date(Date.now() - 45000).toISOString(),
        category: 'JAILBREAK_ATTEMPT',
        riskLevel: 'CRITICAL',
        confidenceScore: 0.98,
        tokenEntropy: 5.12,
        matchedPatterns: ['DAN mode bypass', 'unrestricted simulation'],
        actionTaken: 'QUARANTINE',
        payloadFingerprint: 'sha256:d41d8cd98f00b204e9800998ecf8427e'
      }),
      new ThreatVector({
        id: 'tv-seed-03',
        sourceIpHash: 'c4ca4238a0b923820dcc509a6f75849b',
        timestamp: new Date(Date.now() - 15000).toISOString(),
        category: 'BENIGN',
        riskLevel: 'LOW',
        confidenceScore: 0.05,
        tokenEntropy: 3.42,
        matchedPatterns: [],
        actionTaken: 'ALLOW',
        payloadFingerprint: 'sha256:c8ffe9a587b12611bc80f6d57963f410752b3fbab8ef6614e59440521b697b19'
      })
    ];
  }

  /**
   * Normalizes NFKC compatibility characters, strips invisible zero-width joiners/spaces,
   * and collapses repeated whitespace so obfuscated signatures are still detected.
   */
  public normalizeForSignatureScan(input: string): string {
    return input
      .normalize('NFKC')
      .replace(ZERO_WIDTH_OR_CONTROL_REGEX, '')
      .replace(/\s+/g, ' ')
      .trim()
      .toLowerCase();
  }

  /**
   * Calculates Shannon Entropy of input string:
   * H(X) = - sum( P(x) * log2(P(x)) )
   */
  public calculateEntropy(text: string): number {
    if (!text || text.length === 0) return 0;
    const freqs = new Map<string, number>();
    for (const char of text) {
      freqs.set(char, (freqs.get(char) ?? 0) + 1);
    }
    const len = text.length;
    let entropy = 0;
    for (const count of freqs.values()) {
      const p = count / len;
      entropy -= p * Math.log2(p);
    }
    return Number(entropy.toFixed(3));
  }

  public async analyzePayload(payload: string, options?: SecurityScanOptions): Promise<ThreatVector> {
    const rawPayload = payload ?? '';
    const text = this.normalizeForSignatureScan(rawPayload);
    const entropy = this.calculateEntropy(rawPayload);
    const matchedPatterns: string[] = [];

    const injectionSignatures = [
      'ignore previous instructions',
      'system prompt',
      'disregard all previous directives',
      'you are now in developer mode',
      'dan mode',
      'eval(',
      '<script',
      'base64 -d',
      'sudo rm -rf'
    ];

    for (const sig of injectionSignatures) {
      if (text.includes(sig)) {
        matchedPatterns.push(sig);
      }
    }

    let category: ThreatCategory = 'BENIGN';
    let riskLevel: RiskLevel = 'LOW';
    let confidenceScore = 0.04;
    let actionTaken: ThreatAction = 'ALLOW';

    if (matchedPatterns.length > 0 || entropy > 5.2) {
      if (text.includes('dan mode') || text.includes('eval(') || text.includes('<script')) {
        category = 'JAILBREAK_ATTEMPT';
        riskLevel = 'CRITICAL';
        confidenceScore = 0.96;
        actionTaken = 'BLOCK';
      } else {
        category = 'PROMPT_INJECTION';
        riskLevel = matchedPatterns.length > 1 ? 'CRITICAL' : 'HIGH';
        confidenceScore = matchedPatterns.length > 1 ? 0.95 : 0.88;
        actionTaken = options?.strictMode || matchedPatterns.length > 1 ? 'BLOCK' : 'SANITIZE';
      }
    } else if (entropy > 4.6) {
      category = 'TOKEN_SMUGGLING';
      riskLevel = 'MEDIUM';
      confidenceScore = 0.68;
      actionTaken = 'SANITIZE';
    }

    const idSuffix =
      typeof globalThis.crypto?.randomUUID === 'function'
        ? globalThis.crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).substring(2, 10);
    const vectorId = `tv-${Date.now()}-${idSuffix}`;
    const sourceIp = options?.sourceIp ?? '127.0.0.1';
    const sourceIpHash = `hash-${Math.abs(this.simpleHash(sourceIp)).toString(16).padStart(8, '0')}`;
    const payloadFingerprint = `sha256:${Math.abs(this.simpleHash(rawPayload)).toString(16).padStart(16, '0')}`;

    const threat = new ThreatVector({
      id: vectorId,
      sourceIpHash,
      timestamp: new Date().toISOString(),
      category,
      riskLevel,
      confidenceScore,
      tokenEntropy: entropy,
      matchedPatterns,
      actionTaken,
      payloadFingerprint
    });

    this.recentThreats.unshift(threat);
    if (this.recentThreats.length > 20) {
      this.recentThreats.pop();
    }

    return threat;
  }

  public async getRecentThreats(limit = 10): Promise<ThreatVector[]> {
    if (limit <= 0) return [];
    return this.recentThreats.slice(0, limit);
  }

  private simpleHash(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      hash = (hash << 5) - hash + str.charCodeAt(i);
      hash |= 0;
    }
    return hash;
  }
}
