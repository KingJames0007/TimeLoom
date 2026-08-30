# TimeLoom — System Architecture & 5-Feature Breakdown

## Overview

TimeLoom is a self-funding autonomous milestone escrow platform on Ethereum combining time-locked smart contracts, Aave V3 yield pools, ERC-20 USDC Permit2 batching, WebAuthn Passkeys, GitHub CI Oracles, and 2-of-3 Multisig Jury Arbitration.

```mermaid
flowchart TD
    subgraph Client Experience
        Client["Client (WebAuthn Passkey)"] -->|1-Click EIP-2612 Permit2| EscrowVault["TimeLoomEscrow Contract"]
    end

    subgraph Aave V3 Self-Funding Yield Pool
        EscrowVault -->|Deposit Collateral| AaveVault["Aave V3 Pool (aToken)"]
        AaveVault -.->|Skim Interest Yield| PaymasterPool["Escrow Paymaster Gas Pool"]
    end

    subgraph Autonomous Pipeline & 2-of-3 Multisig
        GitHub["GitHub PR Merged Event"] -->|Webhook| Oracle["GitHub CI Oracle"]
        Oracle -->|submitMilestone| EscrowVault

        Dispute{"Dispute Raised?"}
        Dispute -->|Yes| JuryMultisig["2-of-3 Jury Arbitration (Client, Freelancer, Jury)"]
        Dispute -->|No (Deadline Expired)| AutoClaim["claimAutoRelease"]

        AutoClaim -->|UserOperation| EntryPoint["EntryPoint Contract"]
        PaymasterPool -.->|Reimburse Gas Fees| EntryPoint
        EntryPoint -->|Payout USDC / ETH| Freelancer["Freelancer Passkey Smart Account"]
    end
```

---

## Technical Component Architecture

### 1. Aave V3 Self-Funding Yield Pool Engine
* **Idle Collateral Yield**: Milestone funds locked during 1–3 month development contracts are deposited into Aave V3 ($aToken$).
* **Interest Skimming**: The interest generated (`aaveYieldEarned`) automatically streams into the Escrow Paymaster Gas Sponsor Pool.
* **Pitch**: Capital efficiency turns idle client deposits into continuous gas sponsorship for freelancers.

### 2. USDC + EIP-2612 Permit2 1-Click Signature Batching
* **Permit + CreateEscrow**: Removes standard ERC-20 `approve()` transactions. Clients sign a single EIP-712 Permit2 signature that approves and initializes the escrow in one UserOperation.

### 3. Native Passkey / WebAuthn Biometric Accounts
* **P-256 Curve Biometrics**: Freelancers authenticate using FaceID / TouchID / Passkeys.
* **Zero Seed Phrases**: Generates an ERC-4337 Smart Account contract address instantly with $0 balance.

### 4. GitHub Webhook CI/CD Oracle Pipeline
* **Commit-to-Payout Pipeline**: Listens to GitHub PR Merged events on `main`. Automatically invokes `submitMilestone(escrowId, milestoneId, proof, gitCommitHash)`.

### 5. 2-of-3 Multisig Jury Arbitration
* **Multi-Party Consensus**: Disputed milestones require 2-of-3 signed votes from Client, Freelancer, and Independent Jury Arbiter. Prevents single-admin or client slashing abuse.
