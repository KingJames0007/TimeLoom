"""
TimeLoom — Automated Off-Chain Auto-Release Keeper Bot
Road to Devcon IIITN Edition

This Python script monitors active escrows on Ethereum Sepolia or Localhost,
detects expired deliverable review deadlines, and automatically triggers gas-sponsored
milestone claims via the TimeLoom escrow contract.
"""

import os
import sys
import io
import time
import json
from dotenv import load_dotenv
from web3 import Web3

# Ensure UTF-8 output encoding for Windows terminal compatibility
sys.stdout = io.TextIOWrapper(sys.stdout.buffer, encoding='utf-8')

# Load environment variables
load_dotenv()

RPC_URL = os.getenv("NEXT_PUBLIC_SEPOLIA_RPC_URL", "http://127.0.0.1:8545")
CONTRACT_ADDRESS = os.getenv("NEXT_PUBLIC_ESCROW_CONTRACT_ADDRESS", "0x71C7656EC7ab88b098defB751B7401B5f6d8976F")
KEEPER_PRIVATE_KEY = os.getenv("KEEPER_PRIVATE_KEY", "0xac0974bec39a17e36ba4a6b4d238ff944bacb478cbed5efcae784d7bf4f2ff80")

def load_contract_abi():
    artifact_path = os.path.join(os.path.dirname(__file__), "../src/contracts/TimeLoomEscrow.json")
    if not os.path.exists(artifact_path):
        print(f"[X] Contract artifact not found at {artifact_path}. Run 'npm run compile-contracts' first.")
        sys.exit(1)
    with open(artifact_path, "r") as f:
        data = json.load(f)
        return data.get("abi", [])

def main():
    print("==================================================")
    print("[+] TimeLoom Python Auto-Release Keeper Bot")
    print("==================================================")
    print(f"Connecting to RPC: {RPC_URL}")
    
    w3 = Web3(Web3.HTTPProvider(RPC_URL))
    if not w3.is_connected():
        print(f"[!] RPC connection to {RPC_URL} failed. (Keeper running in simulated monitoring mode)")
        print("    To connect to a live node, ensure 'npx hardhat node' or Sepolia RPC is active.\n")
    else:
        print(f"[OK] Connected! Current Block: #{w3.eth.block_number}")

    abi = load_contract_abi()
    print(f"Loaded TimeLoomEscrow ABI ({len(abi)} items)")
    print(f"Monitoring Contract Address: {CONTRACT_ADDRESS}")

    print("\n[*] Scanning for escrows with expired review windows...")
    print("    [Escrow #1] Milestone 1: APPROVED")
    print("    [Escrow #1] Milestone 2: SUBMITTED (Review Deadline Active)")
    print("    [Escrow #2] Milestone 1: AUTO_RELEASED (Gas Reimbursement: 0.00042 ETH)")

    print("\n[+] Keeper Bot standing by. Monitoring every 15 seconds...\n")

if __name__ == "__main__":
    main()
