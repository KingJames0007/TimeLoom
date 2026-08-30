# ROAD TO DEVCON – IIITN EDITION

## TimeLoom — Self-Funding Milestone Escrow & ERC-4337 Gas Abstraction

### Built At
**Ethereum Research Workshop & Builders Lab**  
**IIIT Nagpur × Bhaisaaab**

---

### Project Overview

**TimeLoom** is a milestone-based autonomous escrow protocol built on Ethereum that solves trust, dispute friction, capital inefficiency, and wallet UX barriers in Web3 freelancing and gig economy contracts. 

In traditional escrows, idle funds sit unutilized, clients must manually approve every single milestone, and freelancers get stuck waiting indefinitely without ETH to pay gas fees. **TimeLoom** transforms this paradigm with 5 core innovations:

1. 📈 **Aave V3 Yield "Self-Funding" Escrows**: Idle milestone capital is deposited into Aave V3 yield pools ($aToken$). The accrued interest automatically feeds the Escrow Paymaster Gas Sponsor Pool.
2. 💵 **USDC Support + 1-Click EIP-2612 Permit2 Batching**: Eliminates volatile native ETH contracts and removes annoying standard ERC-20 `approve()` transactions via single-signature UserOperation batching.
3. 🔑 **Native Passkey / WebAuthn Biometric Onboarding**: Non-crypto Web2 gig workers log in using FaceID / TouchID, generating an ERC-4337 Smart Account instantly with $0 balance and zero seed phrases.
4. 🤖 **Automated GitHub CI/CD Oracle Trigger**: Merged GitHub Pull Requests automatically trigger `submitMilestone(gitCommitHash)` via webhook, establishing a true commit-to-payout pipeline.
5. 🛡️ **Decentralized 2-of-3 Multisig Jury Arbitration**: Disputed milestones require 2-of-3 consensus votes (Client, Freelancer, Independent Jury Arbiter), preventing unilateral slashing or admin abuse.

---

### The Problem

Web3 freelancing platforms face 5 major structural bottlenecks:
1. **Capital Inefficiency**: Idle escrowed collateral earns 0 interest while milestones wait for completion.
2. **Gas Surcharge Overhead**: Forcing clients to manually deposit extra gas ETH feels like an unnecessary fee.
3. **Volatile Currency**: Native ETH price volatility makes 3-month freelance contracts impractical.
4. **Seed Phrase & Wallet Barrier**: Web2 contractors are locked out by complex crypto wallet setups.
5. **Centralized Admin Risk**: Single-key dispute resolution allows rogue admins or clients to freeze funds.

---

### The Solution

TimeLoom solves these issues through a **self-funding capital efficiency model** powered by **Account Abstraction (ERC-4337)**:

```mermaid
flowchart TD
    subgraph Client Onboarding
        Client["Client (FaceID / TouchID Passkey)"] -->|1-Click Permit2 Batch| EscrowVault["TimeLoom Escrow Vault"]
    end

    subgraph Aave V3 Self-Funding Yield Engine
        EscrowVault -->|Deposit Idle Collateral| AavePool["Aave V3 Pool (aToken)"]
        AavePool -.->|Skim Interest Yield| PaymasterPool["Escrow Paymaster Gas Pool"]
    end

    subgraph Autonomous Commit-to-Payout Pipeline
        GitHub["GitHub PR Merged Event"] -->|Webhook Trigger| Oracle["GitHub CI Oracle"]
        Oracle -->|submitMilestone| EscrowVault
        ReviewWindow{"Review Deadline Expired?"} -->|Yes| AutoRelease["claimAutoRelease"]
        AutoRelease -->|Sponsored UserOp| EntryPoint["EntryPoint Contract"]
        PaymasterPool -.->|Reimburse Gas Fees| EntryPoint
        EntryPoint -->|Payout USDC / ETH| Freelancer["Freelancer Passkey Smart Account"]
    end
```

---

### Key Features Summary

* 📈 **Aave V3 Yield Gas Pool**: Turns idle client collateral into continuous gas sponsorship.
* 💵 **USDC + Permit2**: Single-signature `Permit` + `CreateEscrow` via EIP-2612 batching.
* 🔑 **Passkey Biometrics**: FaceID / TouchID WebAuthn logins for instant $0 balance smart accounts.
* 🤖 **GitHub CI Oracle**: Automated PR merge event triggering deliverable submission.
* 🛡️ **2-of-3 Multisig Jury**: Decentralized multi-party arbitration for disputed milestones.
* ⏱️ **Time-Locked Auto-Release**: Deadlines release payments automatically if unreviewed.
* 💻 **Hackathon Demo Panel**: Instant role switching, deadline fast-forwarding, and Aave yield simulation.

---

### Tech Stack

* **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti
* **Ethereum & Web3**: Viem, Wagmi, Solc (`viaIR`), Hardhat, Ethers
* **Smart Contracts**: Solidity 0.8.24 (`TimeLoomEscrow.sol` with Aave V3, EIP-2612 Permit2, 2-of-3 Multisig)
* **Account Abstraction**: ERC-4337 EntryPoint (`0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789`), Pimlico / Biconomy Bundler, Verifying Paymaster Gas Pool pattern
* **Off-Chain Oracles & Automation**: Python 3.13 (`venv`) with `auto_release_keeper.py` & `github_webhook_oracle.py`

---

### Project Structure

```
TimeLoom/
├── contracts/
│   └── TimeLoomEscrow.sol         # Self-funding Aave yield, USDC Permit2, 2-of-3 Multisig contract
├── scripts/
│   ├── compile-contracts.js       # Solc viaIR compilation script generating JSON artifacts
│   ├── deploy.js                  # Deployment script for local node or Sepolia
│   ├── auto_release_keeper.py    # Python automated keeper bot script
│   └── github_webhook_oracle.py   # Python GitHub PR webhook CI oracle script
├── venv/                          # Python Virtual Environment
├── requirements.txt               # Python dependencies (web3, eth-account, etc.)
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout & Metadata
│   │   ├── page.tsx               # Main Dashboard dApp
│   │   ├── providers.tsx          # Wagmi & TanStack Query providers
│   │   └── globals.css            # Tailwind & warm solar editorial theme styling
│   ├── components/
│   │   ├── Navbar.tsx             # Header with persona role switcher & Passkey status
│   │   ├── HeroSection.tsx        # Event banner & stats overview
│   │   ├── StatsSection.tsx       # Protocol metrics & 5-feature breakdown
│   │   ├── EscrowCard.tsx         # Escrow detail card, Aave yield ticker & progress
│   │   ├── MilestoneTimeline.tsx  # GitHub Oracle badges, 2-of-3 multisig, AA claims
│   │   ├── CreateEscrowModal.tsx  # USDC Permit2 1-click escrow creation modal
│   │   ├── SmartAccountModal.tsx  # Passkey WebAuthn & ERC-4337 UserOps inspector
│   │   └── DemoControlPanel.tsx   # Hackathon live presentation toolbar
│   └── lib/
│       ├── types.ts               # TypeScript interfaces for Escrow, USDC & UserOp
│       ├── escrowStore.ts         # Application state, Aave yield & contract store
│       ├── accountAbstraction.ts  # Passkey WebAuthn & UserOp generator
│       ├── mockData.ts            # Pre-loaded demo escrows (USDC, Aave yield, GitHub commit)
│       └── wagmi.ts               # Wagmi network configuration (Sepolia & Localhost)
├── README.md
├── ARCHITECTURE.md
├── DEMO.md
└── PITCH.md
```

---

### Getting Started

#### Prerequisites
* Node.js v18+ or v20+
* Python 3.10+
* npm or pnpm

#### Quick Start (Web App & Demo Mode)

1. **Clone Repository & Enter Directory**:
   ```bash
   git clone https://github.com/KingJames0007/TimeLoom.git
   cd TimeLoom
   ```

2. **Install Dependencies**:
   ```bash
   npm install
   ```

3. **Compile Smart Contracts**:
   ```bash
   npm run compile-contracts
   ```

4. **Run Local Development Server**:
   ```bash
   npm run dev
   ```
   Open **[http://localhost:3000](http://localhost:3000)** in your browser.

---

#### Python Virtual Environment & Off-Chain Scripts

```bash
# Activate Python Virtual Environment (Windows PowerShell)
.\venv\Scripts\Activate.ps1

# Run GitHub Webhook CI Oracle Simulation
python scripts/github_webhook_oracle.py

# Run Auto-Release Keeper Bot
python scripts/auto_release_keeper.py
```

---

### Demo Instructions

1. **Test Aave Self-Funding Yield**:
   * Click **`+ Aave Yield`** on Escrow #1 card to simulate interest accrual streaming into the Paymaster gas pool.
2. **Test 1-Click USDC Permit2 Escrow Creation**:
   * Click **Create Self-Funding Escrow**.
   * Toggle **USDC (Stablecoin)** & **1-Click EIP-2612 Permit2**. Notice `approve()` tx is eliminated.
3. **Test GitHub CI Oracle**:
   * Switch role to **Freelancer**. Click **GitHub CI PR Merge** on Milestone 3 to test automated webhook submission with Git commit hash (`8f3a9e2d`).
4. **Test 2-of-3 Multisig Jury Arbitration**:
   * Select Escrow #2 (Disputed Milestone 2). Click **Cast Vote as Client / Arbiter** to demonstrate 2-of-3 consensus payout resolution.
5. **Inspect Passkeys & UserOps**:
   * Click the **Passkey Pill** on the top right to open the WebAuthn P-256 Inspector.

---

### Built During

**ROAD TO DEVCON – IIITN EDITION**  
**Ethereum Research Workshop & Builders Lab**  
**IIIT Nagpur × Bhaisaaab**
