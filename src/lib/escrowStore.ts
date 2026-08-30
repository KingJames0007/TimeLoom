import { INITIAL_DEMO_ESCROWS } from './mockData';
import { Escrow, MilestoneStatus, UserOperationLog, CurrencyType } from './types';
import { generateUserOperationLog, getSmartAccountAddress } from './accountAbstraction';

export type UserRole = 'CLIENT' | 'FREELANCER' | 'ARBITER';

class EscrowStore {
  private escrows: Escrow[] = [];
  private userOps: UserOperationLog[] = [];
  private activeRole: UserRole = 'FREELANCER';
  private currentClientAddress = '0x71C7656EC7ab88b098defB751B7401B5f6d8976F';
  private currentFreelancerAddress = '0x3C44CdD46a935571ed359B6252119A21A1aA7B68';
  private currentArbiterAddress = '0x90F79bf6EB2c4f870365E785982E1f101E93b906';
  private listeners: Set<() => void> = new Set();
  private isInitialized = false;

  constructor() {
    // Delay initialization until explicitly called by React to avoid SSR hydration mismatches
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
      try {
        const saved = localStorage.getItem('timeloom_escrows');
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed) && parsed.length > 0) {
            this.escrows = parsed;
          } else {
            // If empty array, force reset to demo data
            this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
            this.save();
          }
        } else {
          this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
          this.save();
        }
      } catch {
        this.escrows = JSON.parse(JSON.stringify(INITIAL_DEMO_ESCROWS));
        this.save();
      }

      try {
        const savedOps = localStorage.getItem('timeloom_userops');
        if (savedOps) {
          this.userOps = JSON.parse(savedOps);
        }
      } catch {
        this.userOps = [];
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

  public getCurrentArbiterAddress(): string {
    return this.currentArbiterAddress;
  }

  public getFreelancerSmartAccount(): string {
    return getSmartAccountAddress(this.currentFreelancerAddress);
  }

  public createEscrow(
    title: string,
    description: string,
    freelancerAddress: string,
    milestones: { title: string; description: string; amount: string; reviewWindowMinutes: number }[],
    gasSponsorPool: string,
    currency: CurrencyType = 'ETH',
    permit2Batch: boolean = true
  ): Escrow {
    const totalAmount = milestones.reduce((sum, m) => sum + parseFloat(m.amount || '0'), 0).toFixed(2);
    const newId = this.escrows.length > 0 ? Math.max(...this.escrows.map((e) => e.id)) + 1 : 1;

    const newEscrow: Escrow = {
      id: newId,
      clientAddress: this.currentClientAddress,
      freelancerAddress,
      arbiterAddress: this.currentArbiterAddress,
      title,
      description,
      totalAmount,
      gasSponsorPool,
      aaveYieldEarned: currency === 'ETH' ? '0.0025' : '12.50',
      currency,
      permit2BatchUsed: permit2Batch,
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
      `createEscrow[Permit2+Batch]("${title}", ${milestones.length} milestones)`,
      false,
      permit2Batch
    );
    this.userOps.unshift(userOp);

    this.save();
    return newEscrow;
  }

  public submitMilestone(escrowId: number, milestoneId: number, proof: string, gitCommitHash?: string) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    milestone.status = MilestoneStatus.SUBMITTED;
    milestone.submittedAt = Math.floor(Date.now() / 1000);
    milestone.submissionProof = proof;
    if (gitCommitHash) {
      milestone.gitCommitHash = gitCommitHash;
    }

    const smartAcc = getSmartAccountAddress(escrow.freelancerAddress);
    const userOp = generateUserOperationLog(
      smartAcc,
      `submitMilestone(escrow: ${escrowId}, milestone: ${milestoneId}${gitCommitHash ? `, git: ${gitCommitHash.slice(0, 7)}` : ''})`,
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
      `claimAutoRelease(escrow: ${escrowId}, milestone: ${milestoneId}) [Gas Sponsored by Aave Yield]`,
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
    milestone.multisigVotes = {
      client: false,
      freelancer: false,
      arbiter: false,
    };

    const sender = this.activeRole === 'CLIENT' ? escrow.clientAddress : getSmartAccountAddress(escrow.freelancerAddress);
    const userOp = generateUserOperationLog(sender, `raiseDispute(escrow: ${escrowId}, reason: "${reason}")`, false);
    this.userOps.unshift(userOp);

    this.save();
  }

  public voteMultisig(escrowId: number, milestoneId: number, role: UserRole) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone || milestone.status !== MilestoneStatus.DISPUTED) return;

    if (!milestone.multisigVotes) {
      milestone.multisigVotes = { client: false, freelancer: false, arbiter: false };
    }

    if (role === 'CLIENT') milestone.multisigVotes.client = true;
    if (role === 'FREELANCER') milestone.multisigVotes.freelancer = true;
    if (role === 'ARBITER') milestone.multisigVotes.arbiter = true;

    const totalVotes =
      (milestone.multisigVotes.client ? 1 : 0) +
      (milestone.multisigVotes.freelancer ? 1 : 0) +
      (milestone.multisigVotes.arbiter ? 1 : 0);

    if (totalVotes >= 2) {
      milestone.status = MilestoneStatus.RESOLVED;
      this.checkCompletion(escrow);
    }

    const userOp = generateUserOperationLog(
      role === 'ARBITER' ? escrow.arbiterAddress : role === 'CLIENT' ? escrow.clientAddress : getSmartAccountAddress(escrow.freelancerAddress),
      `voteDispute2of3Multisig(escrow: ${escrowId}, role: ${role}, totalVotes: ${totalVotes}/3)`,
      false
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public simulateAaveYieldAccrual(escrowId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const addYield = escrow.currency === 'ETH' ? 0.0012 : 5.50;
    const currentYield = parseFloat(escrow.aaveYieldEarned || '0') + addYield;
    const currentPool = parseFloat(escrow.gasSponsorPool || '0') + addYield;

    escrow.aaveYieldEarned = currentYield.toFixed(4);
    escrow.gasSponsorPool = currentPool.toFixed(2);

    const userOp = generateUserOperationLog(
      '0xAaveV3PoolProtocolVault0000000000000',
      `accrueAaveV3Yield(escrow: ${escrowId}, interest: +${addYield} ${escrow.currency}) -> Gas Sponsor Pool`,
      true
    );
    this.userOps.unshift(userOp);

    this.save();
  }

  public triggerGitHubCIOracle(escrowId: number, milestoneId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    const gitHash = '8f3a9e2d41b6c7015d9e8024fa8b291c3d70921a';
    this.submitMilestone(
      escrowId,
      milestoneId,
      'https://github.com/TimeLoom-Protocol/smart-contracts/pull/14 (GitHub Webhook Verified)',
      gitHash
    );
  }

  public fastForwardDeadline(escrowId: number, milestoneId: number) {
    const escrow = this.escrows.find((e) => e.id === escrowId);
    if (!escrow) return;

    const milestone = escrow.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    if (milestone.status === MilestoneStatus.PENDING) {
      milestone.status = MilestoneStatus.SUBMITTED;
      milestone.submissionProof = 'https://github.com/TimeLoom-Demo/deliverable/pull/14';
      milestone.gitCommitHash = '8f3a9e2d41b6c7015d9e8024fa8b291c3d70921a';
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
