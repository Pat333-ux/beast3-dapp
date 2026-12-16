
import {
  Contract,
  formatUnits,
  JsonRpcSigner,
  Provider,
} from "ethers";

export interface LUCRTokenConfig {
  contractAddress: string;
  decimals: number;
  symbol: string;
  chainId: number;
}

export interface LUCRBalance {
  walletAddress: string;
  rawBalance: string;
  formattedBalance: string;
  symbol: string;
  decimals: number;
}

const ERC20_ABI = [
  "function balanceOf(address account) view returns (uint256)",
  "function decimals() view returns (uint8)",
  "function symbol() view returns (string)",
];

class LUCRService {
  private config: LUCRTokenConfig | null = null;

  /**
   * Configure the verified LUCR token deployment.
   * Never supply an unverified or placeholder address.
   */
  configure(config: LUCRTokenConfig): void {
    if (!/^0x[a-fA-F0-9]{40}$/.test(config.contractAddress)) {
      throw new Error("A valid LUCR contract address is required.");
    }

    if (
      !Number.isInteger(config.decimals) ||
      config.decimals < 0 ||
      config.decimals > 255
    ) {
      throw new Error("Invalid LUCR decimal configuration.");
    }

    if (!Number.isInteger(config.chainId) || config.chainId <= 0) {
      throw new Error("Invalid Ethereum chain ID.");
    }

    this.config = config;
  }

  /**
   * Read the LUCR balance of a wallet.
   */
  async getBalance(
    walletAddress: string,
    provider: Provider
  ): Promise<LUCRBalance> {
    const config = this.requireConfig();

    if (!/^0x[a-fA-F0-9]{40}$/.test(walletAddress)) {
      throw new Error("Invalid wallet address.");
    }

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== config.chainId) {
      throw new Error("Wallet is connected to the wrong network.");
    }

    const contract = new Contract(
      config.contractAddress,
      ERC20_ABI,
      provider
    );

    const [balance, decimals, symbol] = await Promise.all([
      contract.balanceOf(walletAddress),
      contract.decimals(),
      contract.symbol(),
    ]);

    const verifiedDecimals = Number(decimals);

    if (verifiedDecimals !== config.decimals) {
      throw new Error("LUCR decimal configuration does not match contract.");
    }

    return {
      walletAddress,
      rawBalance: balance.toString(),
      formattedBalance: formatUnits(balance, verifiedDecimals),
      symbol: String(symbol),
      decimals: verifiedDecimals,
    };
  }

  /**
   * Return the configured token information.
   */
  getConfiguration(): LUCRTokenConfig {
    return { ...this.requireConfig() };
  }

  /**
   * Return a signer for future authorized token operations.
   * This does not initiate a transaction.
   */
  async getSigner(provider: Provider): Promise<JsonRpcSigner> {
    const config = this.requireConfig();

    const network = await provider.getNetwork();

    if (Number(network.chainId) !== config.chainId) {
      throw new Error("Wallet is connected to the wrong network.");
    }

    const signer = await provider.getSigner();

    if (!signer) {
      throw new Error("No authorized wallet signer is available.");
    }

    return signer;
  }

  private requireConfig(): LUCRTokenConfig {
    if (!this.config) {
      throw new Error(
        "LUCR is not configured. Supply a verified contract deployment."
      );
    }

    return this.config;
  }
}

export const lucrService = new LUCRService();
