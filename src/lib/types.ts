export enum MilestoneStatus {
  PENDING = 0,
  SUBMITTED = 1,
  APPROVED = 2,
  DISPUTED = 3,
  AUTO_RELEASED = 4,
  RESOLVED = 5,
  REFUNDED = 6,
}

export interface Milestone {
  id: number;
  title: string;
  description: string;
  amount: string; // ETH string, e.g. "0.5"
  status: MilestoneStatus;
  submittedAt: number; // Unix timestamp in seconds
  reviewWindow: number; // Duration in seconds (e.g., 60s for demo, 259200 for 3 days)
  submissionProof: string;
  disputeReason?: string;
}

export interface Escrow {
  id: number;
  clientAddress: string;
  freelancerAddress: string;
  title: string;
  description: string;
  totalAmount: string; // ETH string
  gasSponsorPool: string; // ETH string
  isCompleted: boolean;
  createdAt: number;
  milestones: Milestone[];
}

export interface SmartAccountInfo {
  eoaOwner: string;
  smartAccountAddress: string;
  entryPointAddress: string;
  bundlerUrl: string;
  paymasterAddress: string;
  isSponsored: boolean;
  sessionKeyActive: boolean;
  sessionKeyExpiry?: number;
}

export interface UserOperationLog {
  hash: string;
  sender: string;
  nonce: string;
  initCode: string;
  callData: string;
  callGasLimit: string;
  verificationGasLimit: string;
  preVerificationGas: string;
  maxFeePerGas: string;
  maxPriorityFeePerGas: string;
  paymasterAndData: string;
  status: 'PENDING' | 'BUNDLED' | 'EXECUTED' | 'SPONSORED';
  timestamp: number;
  txHash?: string;
  targetMethod: string;
}
