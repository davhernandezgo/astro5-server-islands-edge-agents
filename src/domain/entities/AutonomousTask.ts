export interface TaskStep {
  stepNumber: number;
  description: string;
  status: 'PENDING' | 'DONE';
  executionTimeMs?: number;
}

export interface AutonomousTaskProps {
  taskId: string;
  title: string;
  initiator: string;
  assignedAgentId: string;
  status: 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED';
  steps: TaskStep[];
  finalOutput?: string;
  startedAt: string;
  completedAt?: string;
}

export class AutonomousTask {
  private props: AutonomousTaskProps;

  constructor(props: AutonomousTaskProps) {
    if (!props.taskId) {
      throw new Error('Task ID cannot be empty.');
    }
    this.props = {
      ...props,
      steps: [...props.steps]
    };
  }

  get taskId(): string {
    return this.props.taskId;
  }

  get title(): string {
    return this.props.title;
  }

  get initiator(): string {
    return this.props.initiator;
  }

  get assignedAgentId(): string {
    return this.props.assignedAgentId;
  }

  get status(): 'PENDING' | 'IN_PROGRESS' | 'COMPLETED' | 'FAILED' {
    return this.props.status;
  }

  get steps(): TaskStep[] {
    return [...this.props.steps];
  }

  get finalOutput(): string | undefined {
    return this.props.finalOutput;
  }

  get startedAt(): string {
    return this.props.startedAt;
  }

  get completedAt(): string | undefined {
    return this.props.completedAt;
  }

  public completeStep(stepNumber: number, executionTimeMs: number): void {
    const step = this.props.steps.find((s) => s.stepNumber === stepNumber);
    if (step) {
      step.status = 'DONE';
      step.executionTimeMs = executionTimeMs;
    }

    const allDone = this.props.steps.every((s) => s.status === 'DONE');
    if (allDone) {
      this.props.status = 'COMPLETED';
      this.props.completedAt = new Date().toISOString();
    } else {
      this.props.status = 'IN_PROGRESS';
    }
  }

  public finishWithOutput(output: string): void {
    this.props.finalOutput = output;
    this.props.status = 'COMPLETED';
    this.props.completedAt = new Date().toISOString();
  }

  public toJSON(): AutonomousTaskProps {
    return {
      ...this.props,
      steps: [...this.props.steps]
    };
  }
}
