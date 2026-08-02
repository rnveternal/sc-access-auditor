// Chain registry — add more chains here as needed.
export const CHAINS = {
  ethereum: { id: 1, envVar: "RPC_ETHEREUM", explorer: "https://etherscan.io" },
  bsc: { id: 56, envVar: "RPC_BSC", explorer: "https://bscscan.com" },
  polygon: { id: 137, envVar: "RPC_POLYGON", explorer: "https://polygonscan.com" },
  arbitrum: { id: 42161, envVar: "RPC_ARBITRUM", explorer: "https://arbiscan.io" },
};

export function listChainKeys() {
  return Object.keys(CHAINS);
}
