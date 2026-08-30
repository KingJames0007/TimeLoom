import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import solc from 'solc';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function compile() {
  console.log('Compiling TimeLoomEscrow.sol with optimizer & viaIR...');
  const contractPath = path.join(__dirname, '../contracts/TimeLoomEscrow.sol');
  const source = fs.readFileSync(contractPath, 'utf8');

  const input = {
    language: 'Solidity',
    sources: {
      'TimeLoomEscrow.sol': {
        content: source,
      },
    },
    settings: {
      viaIR: true,
      optimizer: {
        enabled: true,
        runs: 200,
      },
      outputSelection: {
        '*': {
          '*': ['abi', 'evm.bytecode'],
        },
      },
    },
  };

  const output = JSON.parse(solc.compile(JSON.stringify(input)));

  if (output.errors) {
    const hasError = output.errors.some((err) => err.severity === 'error');
    output.errors.forEach((err) => {
      console[err.severity === 'error' ? 'error' : 'warn'](err.formattedMessage);
    });
    if (hasError) {
      process.exit(1);
    }
  }

  const contract = output.contracts['TimeLoomEscrow.sol']['TimeLoomEscrow'];
  const artifactsDir = path.join(__dirname, '../src/contracts');

  if (!fs.existsSync(artifactsDir)) {
    fs.mkdirSync(artifactsDir, { recursive: true });
  }

  const artifactData = {
    abi: contract.abi,
    bytecode: contract.evm.bytecode.object,
  };

  fs.writeFileSync(
    path.join(artifactsDir, 'TimeLoomEscrow.json'),
    JSON.stringify(artifactData, null, 2)
  );

  console.log('Successfully compiled TimeLoomEscrow.sol -> src/contracts/TimeLoomEscrow.json');
}

compile().catch((err) => {
  console.error(err);
  process.exit(1);
});
