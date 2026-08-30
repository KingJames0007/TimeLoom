# 🗺️ TimeLoom Interactive Walkthrough

Welcome to the TimeLoom repository! This guide will walk you through pulling the code, getting the application running locally, and exactly how to test every single feature and button in the UI.

---

## 🛠️ 1. Installation & Setup

TimeLoom is built on Next.js 14 and requires zero backend dependencies to run the UI demo.

```bash
# 1. Clone the repository
git clone https://github.com/YourUsername/TimeLoom.git
cd TimeLoom

# 2. Install dependencies
npm install

# 3. Start the Next.js development server
npm run dev
```

Open your browser and navigate to **`http://localhost:3000`**.

> **Note:** The UI uses a local, simulated mock-state (`escrowStore.ts`) so you do not need to connect a MetaMask wallet or configure testnet RPCs to try the dApp.

*(Optional)* If you want to mathematically verify the Smart Contract functionality on a local blockchain:
```bash
# In Terminal 1: Start local node
cd hardhat-node
npm install
npx hardhat node

# In Terminal 2: Run the Viem smart contract test suite
node scripts/test-smart-contract.mjs
```

---

## 🎮 2. Global Controls (Bottom Control Panel)

Pinned to the bottom of the screen is the **Hackathon Demo Control Panel**. It allows you to freely manipulate time and state.

* **💻 Role Switcher (Freelancer / Client / Arbiter)**: TimeLoom relies on specific roles. Use these buttons to simulate being a different participant in the escrow. Your role dictates which buttons you are allowed to click on the milestones!
* **⏩ Expire Deadlines (Fast Forward)**: Clicking this instantly expires the "Review Window" on any submitted milestones. This allows you to test the **Auto-Release** functionality without waiting 7 days.
* **↻ Reset Demo Data**: Completely resets your browser's local storage to the default "clean slate" data so you can restart the walkthrough from scratch.

---

## 🖱️ 3. Feature & Button Walkthrough

Here is a step-by-step breakdown of every button you can click on the dashboard and what it does.

### 🔑 The Passkey WebAuthn Inspector (Top Right)
Look at the navigation bar in the top right.
* **Button:** `Passkey WebAuthn (0x...)`
* **What it does:** TimeLoom removes seed-phrase friction by using ERC-4337 Smart Accounts generated via biometric passkeys (FaceID/TouchID). Clicking this pill opens the **Smart Account Inspector**. Here you can see the simulated P-256 Curve Credential ID and a ledger of gasless `UserOperations` that have been executed on your behalf by the Paymaster.

### ➕ Create Self-Funding Escrow
Located on the main dashboard.
* **Button:** `Create Self-Funding Escrow`
* **What it does:** Opens the escrow deployment modal.
* **Feature to Test:** Toggle the Currency to **USDC**. You will see a checkbox for **"Batch with 1-Click EIP-2612 Permit2"**. TimeLoom batches the traditional two-step `approve()` and `deposit()` transactions into a single gasless signature payload!

### 📈 Escrow Cards & The Aave Yield Pool
Look at **Escrow #1**.
* **Button:** `+ Aave Yield`
* **What it does:** In traditional escrows, locked collateral is "dead capital." TimeLoom routes idle funds into Aave V3. Clicking this button simulates time passing and yield accruing. The yield generated forms the **Gas Sponsor Pool**, which is used to pay relayer keeper bots for automated milestone releases!

### 🤖 Milestone 1: GitHub CI Webhook Oracle
Switch your role to **Freelancer**.
* **Button:** `Simulate GitHub CI PR Merge` (on Escrow 1, Milestone 1)
* **What it does:** Instead of freelancers manually submitting proofs of work, TimeLoom integrates with GitHub webhooks. Clicking this simulates a PR being merged into `main`. The smart contract instantly verifies the `gitCommitHash` and marks the milestone as submitted, saving the freelancer time.

### ⏱️ Auto-Release vs Client Approval
Once a milestone is submitted, the review window countdown begins.
* **Button:** `Approve` (Only visible as **Client**)
    * Releasing funds explicitly.
* **Button:** `Claim Auto-Release` (Only visible as **Freelancer**)
    * First, click **Fast Forward Deadlines** in the bottom control panel to simulate the review window expiring. Once the timer hits `0s`, the freelancer can click `Claim Auto-Release`. The keeper bot fee is automatically subtracted from the Aave Yield Pool, meaning the freelancer pays zero gas!

### ⚖️ Milestone 2: 2-of-3 Multisig Jury Arbitration
Scroll down to **Escrow #2**. Notice that Milestone 2 is currently in a **DISPUTED** state.
* **Button:** `Cast Vote (2-of-3 Multisig)`
* **What it does:** TimeLoom uses a decentralized jury system. The Freelancer has already voted "Yes" (release funds).
    * Switch to **Client** and vote "No" (refuse funds).
    * Switch to **Arbiter** and vote "Yes" (release funds).
* **Result:** Because `Total Votes >= 2` for releasing funds, the dispute is instantly resolved on-chain, and the funds are unlocked for the freelancer.
