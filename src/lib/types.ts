export enum MilestoneStatus {
  PENDING = 0,
  SUBMITTED = 1,
  APPROVED = 2,
  DISPUTED = 3,
  AUTO_RELEASED = 4,
  RESOLVED = 5,
  REFUNDED = 6,
}

export type CurrencyType = 'ETH' | 'USDC';

export interface Milestone {
  id: number;
  title: string;
  description: string;
  amount: string; // ETH or USDC string
  status: MilestoneStatus;
  submittedAt: number;
  reviewWindow: number;
  submissionProof: string;
  gitCommitHash?: string; // GitHub Webhook Oracle verified commit
  disputeReason?: string;
  multisigVotes?: {
    client: boolean;
    freelancer: boolean;
    arbiter: boolean;
  };
}

export interface Escrow {
  id: number;
  clientAddress: string;
  freelancerAddress: string;
  arbiterAddress: string; // 3rd multisig key
  title: string;
  description: string;
  totalAmount: string;
  gasSponsorPool: string;
  aaveYieldEarned: string; // Accrued interest from Aave V3 yield pool
  currency: CurrencyType;
  permit2BatchUsed?: boolean; // EIP-2612 Permit2 1-click signature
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
  isPasskeyWebAuthn: boolean; // Native WebAuthn FaceID / TouchID
  passkeyCredentialId?: string;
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
  permit2Signed?: boolean;
}
