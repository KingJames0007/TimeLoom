import { Escrow, MilestoneStatus } from './types';

export const INITIAL_DEMO_ESCROWS: Escrow[] = [
  {
    id: 1,
    clientAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F', // Alice (Client)
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68', // Bob (Freelancer Smart Account)
    title: 'TimeLoom Web3 dApp Audit & Security Review',
    description: 'Comprehensive smart contract security audit, gas optimization analysis, and formal verification report for TimeLoom protocol.',
    totalAmount: '1.8',
    gasSponsorPool: '0.05',
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 2, // 2 days ago
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Static Analysis & Slither Audit',
        description: 'Automated vulnerability scanning, initial code review, and issue taxonomy.',
        amount: '0.5',
        status: MilestoneStatus.APPROVED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 2,
        reviewWindow: 120, // 2 mins for demo
        submissionProof: 'https://ipfs.io/ipfs/QmAuditReportPart1SlitherResults.pdf',
      },
      {
        id: 1,
        title: 'Milestone 2: Gas Optimization & Architecture Review',
        description: 'Deep dive into ERC-4337 bundler interactions, paymaster verification, and state storage optimization.',
        amount: '0.7',
        status: MilestoneStatus.SUBMITTED,
        submittedAt: Math.floor(Date.now() / 1000) - 45, // Submitted 45 seconds ago (Review deadline approaching!)
        reviewWindow: 90, // 90 seconds deadline (auto-release ready in 45s!)
        submissionProof: 'https://github.com/TimeLoom-Audit/gas-optimization-pr/pull/14',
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
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68', // Bob Smart Account
    title: 'Account Abstraction Paymaster Integration',
    description: 'Implement ERC-4337 Verifying Paymaster smart contract with signature-based gas sponsorship rules.',
    totalAmount: '2.5',
    gasSponsorPool: '0.1',
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 5,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Paymaster Contract & Hardhat Tests',
        description: 'Deploy VerifyingPaymaster.sol on Sepolia testnet with custom validation logic.',
        amount: '1.2',
        status: MilestoneStatus.AUTO_RELEASED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 4,
        reviewWindow: 300,
        submissionProof: 'https://sepolia.etherscan.io/address/0xPaymasterContract01',
      },
      {
        id: 1,
        title: 'Milestone 2: Frontend Bundler Integration & UserOp Signer',
        description: 'Connect frontend to Pimlico bundler RPC with gasless tx modal UI.',
        amount: '1.3',
        status: MilestoneStatus.PENDING,
        submittedAt: 0,
        reviewWindow: 300,
        submissionProof: '',
      },
    ],
  },
];
