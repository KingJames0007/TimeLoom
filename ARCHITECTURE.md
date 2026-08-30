# TimeLoom — System Architecture & ERC-4337 Integration

## Overview

TimeLoom is an autonomous milestone-based escrow platform designed for Ethereum. It combines time-locked smart contracts with ERC-4337 Account Abstraction to deliver a zero-friction freelancing experience.

```mermaid
flowchart TD
    subgraph Client Experience
        Client[Client EOA / Passkey] -->|1. Deposit Funds + Gas Pool| EscrowContract[TimeLoomEscrow.sol]
    </div>

    subgraph Freelancer Account Abstraction
        FreelancerEOA[Freelancer Signer Key] -->|2. Sign UserOp| SmartAccount[Freelancer ERC-4337 Smart Account]
        SmartAccount -->|3. Submit Deliverable Proof| EscrowContract
    end

    subgraph Auto-Release & Gas Sponsorship Flow
        ReviewDeadline{Review Deadline Expired?}
        ReviewDeadline -->|No| ClientReview[Client Approve or Dispute]
        ReviewDeadline -->|Yes| AutoClaim[Execute claimAutoRelease]

        AutoClaim -->|4. UserOperation| Bundler[ERC-4337 Bundler]
        Bundler -->|5. Validate UserOp| EntryPoint[EntryPoint Contract 0x5FF1...2789]
        EscrowGasPool[Escrow Paymaster Sponsor Pool] -.->|6. Sponsor Gas Fees| EntryPoint
        EntryPoint -->|7. Payout Milestone ETH| SmartAccount
    end
```

---

## Component Breakdown

### 1. Smart Contract Layer (`contracts/TimeLoomEscrow.sol`)
* **Role**: Acts as the immutable escrow vault and on-chain Paymaster gas sponsor pool.
* **Key Mechanisms**:
  * `createEscrow`: Holds milestone funds and isolates a gas sponsor pool.
  * `submitMilestone`: Records IPFS proof and starts review deadline clock (`block.timestamp + reviewWindow`).
  * `claimAutoRelease`: Verifies `block.timestamp >= submittedAt + reviewWindow` without active disputes. Transfers milestone ETH to freelancer and reimburses gas caller from `gasSponsorPool`.
  * `raiseDispute`: Pauses auto-release execution until resolved by Arbiter.

### 2. Smart Account Layer (ERC-4337)
* **Separation of EOA Signer vs. Smart Account**:
  * **EOA Signer**: Used exclusively to sign standard `UserOperations` (EIP-712 / Secp256k1). Holds 0 ETH balance.
  * **Smart Account Contract**: Programmable wallet that receives milestone ETH payouts and calls contract functions.
* **UserOperation Structure**:
  * `sender`: Smart Account contract address.
  * `callData`: Encodings for `submitMilestone` or `claimAutoRelease`.
  * `paymasterAndData`: Specifies escrow gas sponsorship.

### 3. Account Abstraction Infrastructure
* **EntryPoint (`0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789`)**: Canonical ERC-4337 contract managing UserOperation validation and gas accounting.
* **Bundler (Pimlico / Biconomy)**: Monitors mempool for UserOperations, batches them, and executes them on Ethereum Sepolia testnet.
* **Paymaster**: The `TimeLoomEscrow` contract sponsors gas for freelancers claiming earned milestone payments.

---

## State Machine Diagram

```
 [ PENDING ]
      │
      ▼ (submitMilestone)
 [ SUBMITTED ] ──────► Review Window Clock Running
      │                      │
      ├──────────────────────┼──────────────────────┐
      │ (approveMilestone)   │ (Deadline Expired)   │ (raiseDispute)
      ▼                      ▼                      ▼
 [ APPROVED ]       [ AUTO_RELEASED ]         [ DISPUTED ]
      │                      │                      │
      └──────────────────────┴──────────┬───────────┘
                                        │ (resolveDispute)
                                        ▼
                                 [ RESOLVED ]
```
