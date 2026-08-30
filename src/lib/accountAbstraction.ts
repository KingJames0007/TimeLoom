import { SmartAccountInfo, UserOperationLog } from './types';

export const ENTRYPOINT_ADDRESS = '0x5FF137D4b0FDCD49DcA30c7CF57E578a026d2789'; // ERC-4337 v0.6 EntryPoint
export const MOCK_PAYMASTER_ADDRESS = '0x4337000000000000000000000000000000000043';
export const MOCK_BUNDLER_URL = 'https://api.pimlico.io/v2/sepolia/rpc?apikey=DEMO_KEY';
export const AAVE_V3_POOL_SEPOLIA = '0x6Ae43d3271ff6888e7Fc43Fd7321a503ff738951';

export function getSmartAccountAddress(eoaAddress: string): string {
  if (!eoaAddress) return '0x0000000000000000000000000000000000000000';
  const prefix = eoaAddress.slice(0, 10);
  const suffix = eoaAddress.slice(-6);
  return `${prefix}AA4337${suffix}`.toLowerCase();
}

export function createSmartAccountInfo(eoaOwner: string, isPasskey: boolean = true): SmartAccountInfo {
  return {
    eoaOwner,
    smartAccountAddress: getSmartAccountAddress(eoaOwner),
    entryPointAddress: ENTRYPOINT_ADDRESS,
    bundlerUrl: MOCK_BUNDLER_URL,
    paymasterAddress: MOCK_PAYMASTER_ADDRESS,
    isSponsored: true,
    sessionKeyActive: true,
    sessionKeyExpiry: Math.floor(Date.now() / 1000) + 86400 * 7,
    isPasskeyWebAuthn: isPasskey,
    passkeyCredentialId: 'webauthn:credential:faceid_touchid_p256_curve_9a82c',
  };
}

export function generateUserOperationLog(
  sender: string,
  targetMethod: string,
  isSponsored: boolean = true,
  permit2Signed: boolean = false
): UserOperationLog {
  const nonceHex = '0x' + Math.floor(Math.random() * 1000).toString(16);
  const randomHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');
  const txHash = '0x' + Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join('');

  return {
    hash: randomHash,
    sender,
    nonce: nonceHex,
    initCode: '0x',
    callData: `0x${targetMethod.slice(0, 8)}...${Math.floor(Math.random() * 1000000).toString(16)}`,
    callGasLimit: '0x186a0',
    verificationGasLimit: '0x249f0',
    preVerificationGas: '0xc350',
    maxFeePerGas: '0x77359400',
    maxPriorityFeePerGas: '0x3b9aca00',
    paymasterAndData: isSponsored ? `${MOCK_PAYMASTER_ADDRESS}0000000000000000000000000000000000000000` : '0x',
    status: isSponsored ? 'SPONSORED' : 'EXECUTED',
    timestamp: Math.floor(Date.now() / 1000),
    txHash,
    targetMethod,
    permit2Signed,
  };
}
