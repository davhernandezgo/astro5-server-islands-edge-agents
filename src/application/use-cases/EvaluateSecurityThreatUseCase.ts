import type { ISecuritySentinel, SecurityScanOptions } from '../../domain/ports/ISecuritySentinel.js';
import type { IEventStreamPublisher } from '../../domain/ports/IEventStreamPublisher.js';
import type { ThreatVector } from '../../domain/entities/ThreatVector.js';
import type { SecuritySentinelViewDto } from '../dto/AgentDto.js';

export class EvaluateSecurityThreatUseCase {
  constructor(
    private readonly securitySentinel: ISecuritySentinel,
    private readonly eventPublisher: IEventStreamPublisher
  ) {}

  public async evaluate(payload: string, options?: SecurityScanOptions): Promise<ThreatVector> {
    const vector = await this.securitySentinel.analyzePayload(payload, options);

    if (vector.isBlocked() || vector.riskLevel === 'HIGH' || vector.riskLevel === 'CRITICAL') {
      this.eventPublisher.publish({
        type: 'THREAT_ALERT',
        message: `Threat detected [${vector.category}]: Risk ${vector.riskLevel} (${Math.round(vector.confidenceScore * 100)}% conf). Action: ${vector.actionTaken}`,
        data: {
          category: vector.category,
          riskLevel: vector.riskLevel,
          confidenceScore: vector.confidenceScore,
          actionTaken: vector.actionTaken,
          fingerprint: vector.payloadFingerprint
        }
      });
    }

    return vector;
  }

  public async getView(limit = 10): Promise<SecuritySentinelViewDto> {
    const threats = await this.securitySentinel.getRecentThreats(limit);
    const blockedThreatsTotal = threats.filter((t) => t.isBlocked()).length;
    const criticalAlertCount = threats.filter((t) => t.riskLevel === 'CRITICAL' || t.riskLevel === 'HIGH').length;

    const averageTokenEntropy =
      threats.length > 0
        ? Number((threats.reduce((sum, t) => sum + t.tokenEntropy, 0) / threats.length).toFixed(2))
        : 3.5;

    return {
      activeThreatVectors: threats.map((t) => t.toJSON()),
      blockedThreatsTotal,
      criticalAlertCount,
      averageTokenEntropy
    };
  }
}
