import type { RiskLevel, ThreatAction, ThreatCategory } from '../types.js';

export interface ThreatVectorProps {
  id: string;
  sourceIpHash: string;
  timestamp: string;
  category: ThreatCategory;
  riskLevel: RiskLevel;
  confidenceScore: number;
  tokenEntropy: number;
  matchedPatterns: string[];
  actionTaken: ThreatAction;
  payloadFingerprint: string;
}

export class ThreatVector {
  private props: ThreatVectorProps;

  constructor(props: ThreatVectorProps) {
    if (props.confidenceScore < 0 || props.confidenceScore > 1) {
      throw new Error('Confidence score must be in range [0, 1].');
    }
    this.props = { ...props };
  }

  get id(): string {
    return this.props.id;
  }

  get sourceIpHash(): string {
    return this.props.sourceIpHash;
  }

  get timestamp(): string {
    return this.props.timestamp;
  }

  get category(): ThreatCategory {
    return this.props.category;
  }

  get riskLevel(): RiskLevel {
    return this.props.riskLevel;
  }

  get confidenceScore(): number {
    return this.props.confidenceScore;
  }

  get tokenEntropy(): number {
    return this.props.tokenEntropy;
  }

  get matchedPatterns(): string[] {
    return [...this.props.matchedPatterns];
  }

  get actionTaken(): ThreatAction {
    return this.props.actionTaken;
  }

  get payloadFingerprint(): string {
    return this.props.payloadFingerprint;
  }

  public isBlocked(): boolean {
    return this.props.actionTaken === 'BLOCK' || this.props.actionTaken === 'QUARANTINE';
  }

  public toJSON(): ThreatVectorProps {
    return { ...this.props };
  }
}
