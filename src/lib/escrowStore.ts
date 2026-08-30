import { INITIAL_DEMO_ESCROWS } from './mockData';
import { Escrow, MilestoneStatus, UserOperationLog } from './types';
import { generateUserOperationLog, getSmartAccountAddress } from './accountAbstraction';

export type UserRole = 'CLIENT' | 'FREELANCER' | 'ARBITER';

class EscrowStore {
  private escrows: Escrow[] = [];
  private userOps: UserOperationLog[] = [];
  private activeRole: UserRole = 'FREELANCER';
  private currentClientAddress = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
  private currentFreelancerAddress = '0x3C44CdD46a935571ed359B6252119A21A1aA7B68';
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    if (typeof window !== 'undefined') {
      this.loadFromStorage();
    }
  }

  public ensureInitialized() {
    if (!this.isInitialized && typeof window !== 'undefined') {
      this.loadFromStorage();
      this.isInitialized = true;
      this.notify();
    }
  }

  private loadFromStorage() {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('timeloom_escrows');
      if (saved) {
        try {
          this.escrows = JSON.parse(saved);
        } catch {
          this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
        }
      } else {
        this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
      }

      const savedOps = localStorage.getItem('timeloom_userops');
      if (savedOps) {
        try {
          this.userOps = JSON.parse(savedOps);
        } catch {
          this.userOps = [];
        }
      }
    } else {
      this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
    }
  }

  private save() {
    if (typeof window !== 'undefined') {
      localStorage.setItem('timeloom_escrows', JSON.stringify(this.escrows));
      localStorage.setItem('timeloom_userops', JSON.stringify(this.userOps));
    }
    this.notify();
  }

  public subscribe(listener: () => void) {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  }

  private notify() {
    this.listeners.forEach((l) => l());
  }

  public getEscrows(): Escrow[] {
    if (!this.escrows || this.escrows.length === 0) {
      this.loadFromStorage();
    }
    return [...this.escrows];
  }

  public getUserOps(): UserOperationLog[] {
    return [...this.userOps];
  }

  public getActiveRole(): UserRole {
    return this.activeRole;
  }

  public setActiveRole(role: UserRole) {
    this.activeRole = role;
    this.notify();
  }

  public getCurrentClientAddress(): string {
    return this.currentClientAddress;
  }

  public getCurrentFreelancerAddress(): string {
    return this.currentFreelancerAddress;
  }

  public getFreelancerSmartAccount(): string {
    return getSmartAccountAddress(this.currentFreelancerAddress);
  }

  public createEscrow(
    title: string,
    description: string,
    freelancerAddress: string,
    milestones: { title: string; description: string; amount: string; reviewWindowMinutes: number }[],
    gasSponsorPool: string
  ): Escrow {
    const totalAmount = milestones.reduce((sum, m) => sum + parseFloat(m.amount || '0'), 0).toFixed(4);
    const newId = this.escrows.length > 0 ? Math.max(...this.escrows.map((e) => e.id)) + 1 : 1;

    const newEscrow: Escrow = {
      id: newId,
      clientAddress: this.currentClientAddress,
      freelancerAddress,
      title,
      description,
      totalAmount,
      gasSponsorPool,
      isCompleted: false,
      createdAt: Math.floor(Date.now() / 1000),
      milestones: milestones.map((m, idx) => ({
        id: idx,
        title: m.title,
        description: m.description,
        amount: m.amount,
        status: MilestoneStatus.PENDING,
        submittedAt: 0,
        reviewWindow: m.reviewWindowMinutes * 60,
        submissionProof: '',
      })),
    };

    this.escrows.unshift(newEscrow);

    const userOp = generateUserOperationLog(
      this.currentClientAddress,
      `createEscrow("${title}", ${milestones.length} milestones)`,
      false
    );
    this.userOps.unshift(userOp);

    this.save();
    return newEscrow;
  }

  public submitMilestone(escrowId: number, milestoneId: number, proof: string) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.SUBMITTED;
    milestone.submittedAt = Math.floor(Date.now() / 1000);
    milestone.submissionProof = proof;

    const smartAcc = getSmartAccountAddress(escrow.freelancerAddress);
    const userOp = generateUserOperationLog(
      smartAcc,
      `submitMilestone(escrow: ${escrowId}, milestone: ${milestoneId})`,
      true
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public approveMilestone(escrowId: number, milestoneId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.APPROVED;

    this.checkCompletion(escrow);

    const userOp = generateUserOperationLog(
      escrow.clientAddress,
      `approveMilestone(escrow: ${escrowId}, milestone: ${milestoneId})`,
      false
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public autoReleaseMilestone(escrowId: number, milestoneId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.AUTO_RELEASED;

    this.checkCompletion(escrow);

    const smartAcc = getSmartAccountAddress(escrow.freelancerAddress);
    const userOp = generateUserOperationLog(
      smartAcc,
      `claimAutoRelease(escrow: ${escrowId}, milestone: ${milestoneId}) [Gas Reimbursement: 0.00042 ETH]`,
      true
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public raiseDispute(escrowId: number, milestoneId: number, reason: string) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.DISPUTED;
    milestone.disputeReason = reason;

    const sender = this.activeRole === 'CLIENT' ? escrow.clientAddress : getSmartAccountAddress(escrow.freelancerAddress);
    const userOp = generateUserOperationLog(sender, `raiseDispute(escrow: ${escrowId}, reason: "${reason}")`, false);
    this.userOps.unshift(userOp);

    this.save();
  }

  public resolveDispute(escrowId: number, milestoneId: number, decision: 'FREELANCER' | 'CLIENT' | 'SPLIT') {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.RESOLVED;
    if (decision === 'CLIENT') {
      milestone.status = MilestoneStatus.REFUNDED;
    }

    this.checkCompletion(escrow);

    const userOp = generateUserOperationLog(
      '0xArbiterAddress000000000000000000000000',
      `resolveDispute(escrow: ${escrowId}, decision: ${decision})`,
      false
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public fastForwardDeadline(escrowId: number, milestoneId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    // If milestone is pending, auto-submit work first so deadline expiry works instantly!
    if (milestone.status === MilestoneStatus.PENDING) {
      milestone.status = MilestoneStatus.SUBMITTED;
      milestone.submissionProof = 'https://github.com/TimeLoom-Demo/deliverable/pull/1';
    }

    if (milestone.status === MilestoneStatus.SUBMITTED) {
      milestone.submittedAt = Math.floor(Date.now() / 1000) - milestone.reviewWindow - 10;
      this.save();
    }
  }

  public resetDemoData() {
    this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
    this.userOps = [];
    this.save();
  }

  private checkCompletion(escrow: Escrow) {
    const allFinished = escrow.milestones.every((m) =>
      [MilestoneStatus.APPROVED, MilestoneStatus.AUTO_RELEASED, MilestoneStatus.RESOLVED, MilestoneStatus.REFUNDED].includes(
        m.status
      )
    );
    if (allFinished) {
      escrow.isCompleted = true;
    }
  }
}

export const escrowStore = new EscrowStore();
