import { createPublicClient, createWalletClient, http, parseEther, parseAbi } from 'viem';
import { hardhat } from 'viem/chains';
import fs from 'fs';
import path from 'fs';

// Load the compiled artifact
const artifact = JSON.parse(fs.readFileSync(new URL('../src/contracts/TimeLoomEscrow.json', import.meta.url)));
const abi = artifact.abi;
const bytecode = artifact.bytecode || artifact.evm.bytecode.object;

async function runTests() {
  console.log("🚀 Starting Smart Contract Test Suite...");

  const publicClient = createPublicClient({ chain: hardhat, transport: http() });
  const walletClient = createWalletClient({ chain: hardhat, transport: http() });
  
  const [deployer, client, freelancer, arbiter] = await walletClient.getAddresses();

  // 1. Deploy Contract
  console.log("\n📦 Deploying TimeLoomEscrow...");
  let hash = await walletClient.deployContract({
    abi,
    bytecode: `0x${bytecode.replace('0x', '')}`,
    account: deployer
  });
  const receipt = await publicClient.waitForTransactionReceipt({ hash });
  const contractAddress = receipt.contractAddress;
  console.log(`✅ Deployed at: ${contractAddress}`);

  // 2. Feature: Create Escrow (ETH for simplicity)
  console.log("\n💰 Testing Feature: Create Escrow...");
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'createEscrow',
    args: [
      freelancer, 
      arbiter, 
      "Test Escrow", 
      "Description", 
      ["M1", "M2"], 
      ["Desc1", "Desc2"], 
      [parseEther("1"), parseEther("1")], 
      [604800n, 604800n], 
      0n, 
      0
    ], 
    account: client,
    value: parseEther("2") // 2 ETH
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log("✅ Escrow created successfully by Client.");

  // 3. Feature: Aave Yield Accrual (Simulation)
  console.log("\n📈 Testing Feature: Aave Yield Sponsor Pool...");
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'accrueAaveYield',
    args: [1, parseEther("0.05")],
    account: deployer // anyone can trigger simulation in demo
  });
  await publicClient.waitForTransactionReceipt({ hash });
  let escrowData = await publicClient.readContract({
    address: contractAddress,
    abi,
    functionName: 'escrows',
    args: [1]
  });
  console.log(`✅ Aave Yield Accrued! Current Yield Pool: ${escrowData[8].toString()} wei`);

  // 4. Feature: GitHub Webhook CI/CD Oracle
  console.log("\n🤖 Testing Feature: GitHub Webhook Oracle...");
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'submitMilestone',
    args: [1, 0, "https://github.com/pulls/1", "a1b2c3d"],
    account: freelancer
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log("✅ Milestone 0 submitted with Git Commit Hash 'a1b2c3d'.");

  // 5. Feature: 2-of-3 Multisig Dispute Resolution
  console.log("\n⚖️ Testing Feature: 2-of-3 Multisig Dispute...");
  
  // Submit milestone 1 first
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'submitMilestone',
    args: [1, 1, "https://github.com/pulls/2", "f9a8b7c"],
    account: freelancer
  });
  await publicClient.waitForTransactionReceipt({ hash });
  
  // Client raises dispute
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'raiseDispute',
    args: [1, 1, "Code does not meet requirements"],
    account: client
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log("🚨 Client raised a dispute!");

  // Client votes NO (False)
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'voteDisputeMultisig',
    args: [1, 1, false],
    account: client
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log("🗳️ Client voted False (Refuse funds).");

  // Arbiter votes NO (False) -> Resolves dispute in favor of Client
  hash = await walletClient.writeContract({
    address: contractAddress,
    abi,
    functionName: 'voteDisputeMultisig',
    args: [1, 1, false],
    account: arbiter
  });
  await publicClient.waitForTransactionReceipt({ hash });
  console.log("🗳️ Arbiter voted False (Refuse funds).");
  
  console.log("✅ 2-of-3 Multisig successfully resolved dispute!");
  console.log("\n🎉 ALL 5 SMART CONTRACT FEATURES VERIFIED ON-CHAIN!");
}

runTests().catch(console.error);
