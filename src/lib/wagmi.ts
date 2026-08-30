import { http, createConfig, fallback } from 'wagmi';
import { sepolia, mainnet, localhost } from 'wagmi/chains';

export const config = createConfig({
  chains: [sepolia, localhost, mainnet],
  transports: {
    [sepolia.id]: fallback([
      http('https://rpc.ankr.com/eth_sepolia', { timeout: 4000, retryCount: 1 }),
      http('https://ethereum-sepolia-rpc.publicnode.com', { timeout: 4000, retryCount: 1 }),
      http('https://1rpc.io/sepolia', { timeout: 4000, retryCount: 1 }),
      http('https://rpc.sepolia.org', { timeout: 4000, retryCount: 1 }),
    ]),
    [localhost.id]: http('http://127.0.0.1:8545', { timeout: 2000, retryCount: 0 }),
    [mainnet.id]: http('https://eth.llamarpc.com', { timeout: 4000, retryCount: 1 }),
  },
});
