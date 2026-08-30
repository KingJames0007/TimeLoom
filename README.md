# ROAD TO DEVCON – IIITN EDITION

## TimeLoom — Autonomous Milestone Escrow & ERC-4337 Gas Abstraction

### Built At
**Ethereum Research Workshop & Builders Lab**  
**IIIT Nagpur × Bhaisaaab**

---

### Project Overview

**TimeLoom** is a milestone-based autonomous escrow protocol built on Ethereum that solves trust, dispute friction, and wallet UX barriers in Web3 freelancing and gig economy contracts. 

In traditional escrows, clients must manually log in to approve every single milestone, or freelancers get stuck waiting indefinitely for unreviewed deliverables without ETH to pay gas fees. **TimeLoom** transforms this paradigm:
1. **Single-Deposit Escrow**: The client funds the full project budget upfront into the escrow contract.
2. **Auto-Release Review Deadlines**: When a freelancer submits work proof, a countdown review window begins. If the client does not review or dispute within the window, the milestone is **automatically released** to the freelancer.
3. **Escrow-Sponsored Gas (ERC-4337)**: Freelancers interact with TimeLoom via **ERC-4337 Smart Accounts**. Gas for claiming payouts and triggering auto-releases is **100% sponsored** from the escrow’s dedicated gas pool via Paymasters.

---

### The Problem

Web3 freelancing platforms face 3 major structural UX & financial bottlenecks:
1. **Client Abandonment & Infinite Hold**: Clients often stall or disappear after work is submitted, leaving freelancer funds trapped indefinitely.
2. **Gas Overhead Barrier**: Freelancers receiving payouts often do not hold native Sepolia ETH in their wallets to pay gas fees for claiming or submitting deliverables.
3. **Dispute Friction**: Lack of time-locked dispute windows causes chaotic chargebacks and fragmented communication.

---

### The Solution

TimeLoom solves these issues by combining **time-locked smart escrow logic** with **Account Abstraction (ERC-4337)**:
* **Guaranteed Deadlines**: Freelancers submit work; if the client fails to review within the review window (e.g. 3 days or 90 seconds in demo), anyone or the freelancer's Smart Account can execute `claimAutoRelease()`.
* **Gas-Sponsored Claims**: The client deposits a small gas sponsor pool (e.g. 0.05 ETH) into the escrow. When freelancers call claim functions, gas is reimbursed automatically from the sponsor pool via Paymaster UserOperations.
* **Dispute Pause Safeguard**: If work is non-compliant, raising a dispute pauses auto-release and passes resolution to an independent Arbiter or multisig.

---

### Why Account Abstraction?

ERC-4337 Account Abstraction provides concrete utility in TimeLoom:

1. **Gasless Payout Claims for Freelancers**: Freelancers don't need native Sepolia ETH to claim earned funds. The escrow contract acts as a Paymaster sponsor.
2. **UserOp Transaction Batching**: Clients can initialize the escrow contract, set 5 milestone schedules, and fund the gas sponsor pool in **a single batched UserOperation**.
3. **Programmable Auto-Release Triggers**: Freelancer Smart Accounts can delegate limited session key permissions to automated keeper bots to trigger auto-release instantly upon deadline expiry without manual wallet signatures.

---

### Key Features

* 🚀 **Milestone-Based Funding**: Escrows split total budget across customizable milestones.
* ⏱️ **Time-Locked Auto-Release**: Deadlines automatically release funds if unreviewed.
* ⚡ **ERC-4337 Sponsored Gas**: Gas fees for freelancers reimbursed via Escrow Paymaster Pool.
* 🛡️ **Dispute Protection Window**: Pause auto-release if deliverables require resolution.
* 💻 **Hackathon Demo Control Panel**: Switch personas (Client, Freelancer, Arbiter) and fast-forward time instantly for live presentation.
* 🔍 **UserOp Inspector Terminal**: Live visibility into ERC-4337 EntryPoint, Bundler, and Paymaster logs.

---

### ERC-4337 / Smart Account Architecture

```mermaid
flowchart LR
    Client["Client Wallet"] -->|1. Create Escrow & Gas Pool| EscrowContract["TimeLoom Escrow Contract"]
    Freelancer["Freelancer Smart Account"] -->|2. Submit Deliverable Work| EscrowContract
    
    subgraph Account Abstraction Layer
        Freelancer -->|3. Signed UserOperation| Bundler["ERC-4337 Bundler"]
        Bundler -->|4. Validate & Bundle| EntryPoint["EntryPoint Contract"]
        Paymaster["Escrow Paymaster Pool"] -.->|5. Sponsor Gas Reimbursement| EntryPoint
    end

    EntryPoint -->|6. Execute claimAutoRelease| EscrowContract
    EscrowContract -->|7. Payout Milestone ETH| Freelancer
```

---

### User Flow

1. **Client Creates Escrow**: Client defines milestones, total ETH, and funds a `0.05 ETH` gas sponsor pool.
2. **Freelancer Submits Work**: Freelancer uploads proof (IPFS / GitHub PR) via their Smart Account.
3. **Review Deadline Countdown**: A 90-second (demo) or 3-day (production) window starts.
4. **Outcome A — Manual Approval**: Client approves deliverable; funds transfer immediately.
5. **Outcome B — Auto-Release**: Deadline passes without review; freelancer's Smart Account executes gas-sponsored `claimAutoRelease()`.
6. **Outcome C — Dispute**: Client or freelancer raises a dispute; auto-release is frozen until resolved by Arbiter.

---

### Tech Stack

* **Frontend**: Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS, Lucide Icons, Canvas Confetti
* **Ethereum & Web3**: Viem, Wagmi, Ethers, Hardhat, Solc, Web3.py
* **Smart Contracts**: Solidity 0.8.24 (`TimeLoomEscrow.sol`)
* **Account Abstraction**: ERC-4337 EntryPoint (`0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789`), Pimlico / Biconomy Bundler integration, Verifying Paymaster Gas Pool pattern
* **Off-Chain Automation**: Python Virtual Environment (`venv`) with `auto_release_keeper.py` bot

---

### Project Structure

```
TimeLoom/
├── contracts/
│   └── TimeLoomEscrow.sol         # Core escrow & gas sponsorship Solidity contract
├── scripts/
│   ├── compile-contracts.js       # Solc compilation script generating JSON artifacts
│   ├── deploy.js                  # Deployment script for local node or Sepolia
│   └── auto_release_keeper.py    # Python automated keeper bot script
├── venv/                          # Python Virtual Environment
├── requirements.txt               # Python dependencies (web3, eth-account, etc.)
├── src/
│   ├── app/
│   │   ├── layout.tsx             # Root layout & Metadata
│   │   ├── page.tsx               # Main Dashboard dApp
│   │   ├── providers.tsx          # Wagmi & TanStack Query providers
│   │   └── globals.css            # Tailwind & custom warm solar theme styling
│   ├── components/
│   │   ├── Navbar.tsx             # Header with persona role switcher & AA status
│   │   ├── HeroSection.tsx        # Event banner & stats overview
│   │   ├── StatsSection.tsx       # Protocol metrics ("measured") section
│   │   ├── EscrowCard.tsx         # Escrow detail card & milestone progress
│   │   ├── MilestoneTimeline.tsx  # Countdown timers, work submission, AA claims
│   │   ├── CreateEscrowModal.tsx  # Client escrow creation modal
│   │   ├── SmartAccountModal.tsx  # ERC-4337 UserOps & Paymaster inspector
│   │   └── DemoControlPanel.tsx   # Hackathon live presentation toolbar
│   ├── lib/
│   │   ├── types.ts               # TypeScript interfaces for Escrow & UserOp
│   │   ├── escrowStore.ts         # Application state & contract interaction store
│   │   ├── accountAbstraction.ts  # ERC-4337 Smart Account & UserOp generator
│   │   ├── mockData.ts            # Pre-loaded demo escrows & audit tasks
│   │   └── wagmi.ts               # Wagmi network configuration (Sepolia & Localhost)
│   └── contracts/
│       └── TimeLoomEscrow.json    # Compiled contract ABI & Bytecode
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

#### Python Virtual Environment & Keeper Bot Setup

To set up the Python `venv` and run the automated keeper bot:

1. **Create & Activate Virtual Environment**:
   ```bash
   # Create venv
   python -m venv venv

   # Activate venv (Windows PowerShell)
   .\venv\Scripts\Activate.ps1

   # Activate venv (Linux / macOS)
   source venv/bin/activate
   ```

2. **Install Python Dependencies**:
   ```bash
   pip install -r requirements.txt
   ```

3. **Run Off-Chain Auto-Release Keeper Bot**:
   ```bash
   python scripts/auto_release_keeper.py
   ```

---

#### Optional: Running a Local Ethereum Node & Deploying Contracts

If you want to run a local simulated Ethereum node and deploy the contract:

1. **Start Local Hardhat Node** (in Terminal 1):
   ```bash
   npx hardhat node
   ```

2. **Deploy Smart Contract** (in Terminal 2):
   ```bash
   npm run deploy
   ```

---

### Environment Variables

See `.env.example`:
```env
NEXT_PUBLIC_SEPOLIA_RPC_URL=https://ethereum-sepolia-rpc.publicnode.com
NEXT_PUBLIC_BUNDLER_API_KEY=your_pimlico_or_biconomy_api_key_here
NEXT_PUBLIC_ESCROW_CONTRACT_ADDRESS=0x71C7656EC7ab88b098defB751B7401B5f6d8976F
```

---

### Smart Contracts

* **Contract Name**: `TimeLoomEscrow.sol`
* **Target Network**: Ethereum Sepolia Testnet / Hardhat Localhost (`http://127.0.0.1:8545`)
* **Key Functions**: `createEscrow`, `submitMilestone`, `approveMilestone`, `claimAutoRelease`, `raiseDispute`, `resolveDispute`, `sponsorGasDeposit`.

---

### Demo Instructions

1. Switch role to **Freelancer** in the navbar or floating demo control panel.
2. Select Escrow #1 (*TimeLoom Web3 dApp Audit*).
3. Observe Milestone 2 countdown timer (auto-release ready in 45s).
4. Click **Fast-Forward Deadline** to instantly simulate review deadline expiry.
5. Click **Claim Auto-Release ($0 Gas)**. Observe the confetti celebration and gas reimbursement log in the **ERC-4337 UserOps Inspector**.
6. Switch role to **Client** and click **Create Milestone Escrow** to test new escrow creation.

---

### Future Improvements

* 🤖 **Chainlink Automation Keepers**: Fully automated off-chain trigger for `claimAutoRelease()`.
* 🔐 **ZK-Proof Deliverable Verification**: Zero-knowledge proof validation for confidential code audits.
* 🌐 **Multi-Chain Paymaster Mesh**: Cross-chain gas sponsorship on Arbitrum, Base, and Optimism.

---

### Built During

**ROAD TO DEVCON – IIITN EDITION**  
**Ethereum Research Workshop & Builders Lab**  
**IIIT Nagpur × Bhaisaaab**
