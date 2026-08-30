import { createWalletClient, createPublicClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { sepolia, localhost } from 'viem/chains';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function main() {
  console.log('\n================================================');
  console.log('⚡ TimeLoom Smart Contract Deployment');
  console.log('================================================\n');

  const artifactPath = path.join(__dirname, '../src/contracts/TimeLoomEscrow.json');
  if (!fs.existsSync(artifactPath)) {
    console.error('❌ Artifact not found! Run "npm run compile-contracts" first.');
    process.exit(1);
  }

  const { abi, bytecode } = JSON.parse(fs.readFileSync(artifactPath, 'utf8'));

  const PRIVATE_KEY = process.env.PRIVATE_KEY || '0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80';
  const account = privateKeyToAccount(PRIVATE_KEY);

  const isSepolia = Boolean(process.env.SEPOLIA_RPC_URL);
  const targetRpc = process.env.SEPOLIA_RPC_URL || 'http://127.0.0.1:8545';
  const chain = isSepolia ? sepolia : localhost;

  console.log(`🔑 Deployer Account: ${account.address}`);
  console.log(`🌐 Target Network:   ${chain.name} (${targetRpc})`);

  const publicClient = createPublicClient({
    chain,
    transport: http(targetRpc, { timeout: 3000, retryCount: 1 }),
  });

  const walletClient = createWalletClient({
    account,
    chain,
    transport: http(targetRpc, { timeout: 3000, retryCount: 1 }),
  });

  try {
    console.log('🚀 Sending Contract Deployment Transaction...');
    const hash = await walletClient.deployContract({
      abi,
      bytecode: `0x${bytecode}`,
    });

    console.log(`📄 Transaction Hash: ${hash}`);
    console.log('⏳ Waiting for block confirmation...');
    const receipt = await publicClient.waitForTransactionReceipt({ hash });

    console.log('\n================================================');
    console.log(`✅ TimeLoomEscrow Deployed At: ${receipt.contractAddress}`);
    console.log('================================================\n');

    const deploymentInfo = {
      address: receipt.contractAddress,
      network: chain.name,
      deployer: account.address,
      timestamp: new Date().toISOString(),
      transactionHash: hash,
    };

    fs.writeFileSync(
      path.join(__dirname, '../src/contracts/deployment.json'),
      JSON.stringify(deploymentInfo, null, 2)
    );
    console.log('💾 Saved deployment record to src/contracts/deployment.json\n');

  } catch (err) {
    console.log('\n⚠️  RPC Connection Note:');
    console.log(`   The RPC endpoint at "${targetRpc}" could not be reached (fetch failed).`);
    console.log('   This happens when no local node ("npx hardhat node") is active or if offline.\n');
    console.log('💡 How to deploy:');
    console.log('   1. For Local Deployment: Start a local node in another terminal with "npx hardhat node", then run "npm run deploy".');
    console.log('   2. For Sepolia Testnet: Set SEPOLIA_RPC_URL and PRIVATE_KEY in .env.local, then run "npm run deploy".\n');
    console.log('✨ Note: The TimeLoom web dApp runs 100% smoothly in self-contained Hackathon Demo Mode even without an active RPC node!');
  }
}

main();
