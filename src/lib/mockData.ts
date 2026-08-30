import { Escrow, MilestoneStatus } from './types';

export const INITIAL_DEMO_ESCROWS: Escrow[] = [
  {
    id: 1,
    clientAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', // Alice (Client)
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68', // Bob (Freelancer Passkey Smart Account)
    arbiterAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906', // Independent Jury Arbiter
    title: 'TimeLoom Web3 dApp Audit & Security Review',
    description: 'Comprehensive smart contract security audit, gas optimization analysis, and formal verification report for TimeLoom protocol.',
    totalAmount: '1.8',
    gasSponsorPool: '0.05',
    aaveYieldEarned: '0.0084', // Interest accrued from idle collateral in Aave V3 Vault
    currency: 'ETH',
    permit2BatchUsed: true,
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 2,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Static Analysis & Slither Audit',
        description: 'Automated vulnerability scanning, initial code review, and issue taxonomy.',
        amount: '0.5',
        status: MilestoneStatus.APPROVED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 2,
        reviewWindow: 120,
        submissionProof: 'https://ipfs.io/ipfs/QmAuditReportPart1SlitherResults.pdf',
        gitCommitHash: '8f3a9e2d41b6c7015d9e8024fa8b291c3d70921a',
      },
      {
        id: 1,
        title: 'Milestone 2: Gas Optimization & Architecture Review',
        description: 'Deep dive into ERC-4337 bundler interactions, paymaster verification, and state storage optimization.',
        amount: '0.7',
        status: MilestoneStatus.SUBMITTED,
        submittedAt: Math.floor(Date.now() / 1000) - 45,
        reviewWindow: 90,
        submissionProof: 'https://github.com/TimeLoom-Audit/gas-optimization-pr/pull/14',
        gitCommitHash: '3c19a4e87019f2014b2d184a92e105f984a1209b',
      },
      {
        id: 2,
        title: 'Milestone 3: Final Security Report & Remediation Signoff',
        description: 'Verification of patch fixes and final security clearance certificate.',
        amount: '0.6',
        status: MilestoneStatus.PENDING,
        submittedAt: 0,
        reviewWindow: 180,
        submissionProof: '',
      },
    ],
  },
  {
    id: 2,
    clientAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906', // CyberCorp Client
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68',
    arbiterAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    title: 'USDC Stablecoin Integration & EIP-2612 Permit2 Batching',
    description: 'Implement 1-click EIP-2612 Permit2 signature approval for USDC milestone payments, bypassing standard ERC-20 approve() transactions.',
    totalAmount: '2500.00',
    gasSponsorPool: '50.00',
    aaveYieldEarned: '18.45', // Aave V3 USDC Yield Interest
    currency: 'USDC',
    permit2BatchUsed: true,
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 5,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: EIP-2612 Permit2 Contract & Signature Batcher',
        description: 'Deploy VerifyingPaymaster.sol on Sepolia testnet with custom validation logic.',
        amount: '1200.00',
        status: MilestoneStatus.AUTO_RELEASED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 4,
        reviewWindow: 300,
        submissionProof: 'https://sepolia.etherscan.io/address/0xPaymasterContract01',
        gitCommitHash: 'fa7201948bc1052de410984a5b9e28f104e8910d',
      },
      {
        id: 1,
        title: 'Milestone 2: 2-of-3 Multisig Jury Resolution Integration',
        description: 'Implement 2-of-3 multisig resolution window for disputed milestone payouts.',
        amount: '1300.00',
        status: MilestoneStatus.DISPUTED,
        submittedAt: Math.floor(Date.now() / 1000) - 3600,
        reviewWindow: 300,
        submissionProof: 'https://github.com/TimeLoom-Audit/multisig-pr/pull/22',
        disputeReason: 'Client requested extra 2-of-3 multisig verification for security criteria.',
        multisigVotes: {
          client: true,
          freelancer: false,
          arbiter: false,
        },
      },
    ],
  },
];
