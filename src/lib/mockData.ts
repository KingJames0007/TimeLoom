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
    aaveYieldEarned: '0', // Start at 0 for the live demo!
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
        status: MilestoneStatus.PENDING, // Ready for GitHub CI Oracle Demo
        submittedAt: 0,
        reviewWindow: 120,
        submissionProof: '',
        gitCommitHash: '',
      },
      {
        id: 1,
        title: 'Milestone 2: Gas Optimization & Architecture Review',
        description: 'Deep dive into ERC-4337 bundler interactions, paymaster verification, and state storage optimization.',
        amount: '0.7',
        status: MilestoneStatus.PENDING,
        submittedAt: 0,
        reviewWindow: 90,
        submissionProof: '',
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
    aaveYieldEarned: '0', // Start at 0 for the demo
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
        disputeReason: 'Client claims code failed security audit; Freelancer claims scope creep.',
        multisigVotes: {
          client: false, // Client refused payment
          freelancer: true, // Freelancer wants payment
          arbiter: false, // Ready for Arbiter demo
        },
      },
    ],
  },
  {
    id: 3,
    clientAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68',
    arbiterAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    title: 'DeFi Liquidity Pool Frontend',
    description: 'React UI for staking and withdrawing from the new liquidity pools.',
    totalAmount: '0.8',
    gasSponsorPool: '0.01',
    aaveYieldEarned: '0',
    currency: 'ETH',
    permit2BatchUsed: false,
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 3,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Connect Wallet & Stake UI',
        description: 'Complete the staking interface with Web3Modal integration.',
        amount: '0.8',
        status: MilestoneStatus.SUBMITTED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 1, // Submitted 1 day ago
        reviewWindow: 604800, // 7 days review window
        submissionProof: 'https://github.com/TimeLoom-Demo/defi-frontend/pull/3',
        gitCommitHash: 'e4d909c290d0fb1ca068ffaddf22cbd0ae41a00a',
      },
    ],
  },
  {
    id: 4,
    clientAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68',
    arbiterAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    title: 'Zero-Knowledge Proof Circuit Integration',
    description: 'Implement snarkjs verifier for private transactions.',
    totalAmount: '3.5',
    gasSponsorPool: '0.1',
    aaveYieldEarned: '0',
    currency: 'ETH',
    permit2BatchUsed: true,
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 10,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Circuit Generation Scripts',
        description: 'Automate circom compilation and witness generation.',
        amount: '3.5',
        status: MilestoneStatus.SUBMITTED,
        submittedAt: Math.floor(Date.now() / 1000) - 10, // Submitted 10 seconds ago
        reviewWindow: 259200, // 3 days
        submissionProof: 'https://ipfs.io/ipfs/QmZkProofReportData',
        gitCommitHash: '',
      },
    ],
  },
  {
    id: 5,
    clientAddress: '0x90F79bf6EB2c4f870365E785982E1f101E93b906',
    freelancerAddress: '0x3C44CdD46a935571ed359B6252119A21A1aA7B68',
    arbiterAddress: '0x71C7656EC7ab88b098defB751B7401B5f6d8976F',
    title: 'Cross-Chain Bridge Smart Contracts',
    description: 'Solidity contracts for locking and minting wrapped assets across EVM chains.',
    totalAmount: '12000.00',
    gasSponsorPool: '150.00',
    aaveYieldEarned: '0',
    currency: 'USDC',
    permit2BatchUsed: true,
    isCompleted: false,
    createdAt: Math.floor(Date.now() / 1000) - 86400 * 20,
    milestones: [
      {
        id: 0,
        title: 'Milestone 1: Ethereum Vault Contract',
        description: 'Vault to lock USDC with LayerZero message passing.',
        amount: '6000.00',
        status: MilestoneStatus.AUTO_RELEASED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 15,
        reviewWindow: 604800,
        submissionProof: 'https://etherscan.io/address/0xVault',
        gitCommitHash: '',
      },
      {
        id: 1,
        title: 'Milestone 2: Arbitrum Minter Contract',
        description: 'Minting logic upon receiving cross-chain payload.',
        amount: '6000.00',
        status: MilestoneStatus.SUBMITTED,
        submittedAt: Math.floor(Date.now() / 1000) - 86400 * 2,
        reviewWindow: 604800,
        submissionProof: 'https://github.com/TimeLoom-Demo/bridge/pull/44',
        gitCommitHash: '5e7a9b0c2d3e4f5a6b7c8d9e0f1a2b3c4d5e6f7a',
      }
    ],
  }
];
