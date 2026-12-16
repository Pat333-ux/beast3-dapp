
/**
 * BEAST 3.0 DApp
 * Ethereum Wallet Service
 *
 * Handles MetaMask detection, wallet connectivity,
 * account retrieval, network identification,
 * and EIP-1193 provider events.
 */

import { BrowserProvider } from "ethers";

export interface EthereumProvider {
  request(args: {
    method: string;
    params?: unknown[] | Record<string, unknown>;
  }): Promise<unknown>;

  on(
    event: string,
    listener: (...args: unknown[]) => void
  ): void;

  removeListener(
    event: string,
    listener: (...args: unknown[]) => void
  ): void;
}

declare global {
  interface Window {
    ethereum?: EthereumProvider;
  }
}

export interface WalletConnectionResult {
  address: string;
  chainId: number;
  connected: boolean;
  provider: BrowserProvider;
}

export class WalletService {
  private provider: EthereumProvider | null = null;

  /**
   * Detect an injected Ethereum wallet.
   */
  detectWallet(): boolean {
    this.provider = window.ethereum ?? null;
    return this.provider !== null;
  }

  /**
   * Retrieve the injected wallet provider.
   */
  getProvider(): EthereumProvider {
    if (!this.detectWallet() || !this.provider) {
      throw new Error(
        "No Ethereum wallet detected. Please install MetaMask."
      );
    }

    return this.provider;
  }

  /**
   * Request wallet account access.
   */
  async connectWallet(): Promise<WalletConnectionResult> {
    const ethereum = this.getProvider();

    const accounts = await ethereum.request({
      method: "eth_requestAccounts"
    }) as string[];

    if (!accounts.length) {
      throw new Error("No wallet account was authorized.");
    }

    const chainId = await ethereum.request({
      method: "eth_chainId"
    }) as string;

    const provider = new BrowserProvider(ethereum);

    return {
      address: accounts[0],
      chainId: Number.parseInt(chainId, 16),
      connected: true,
      provider
    };
  }

  /**
   * Retrieve already-authorized wallet accounts.
   */
  async getAccounts(): Promise<string[]> {
    const ethereum = this.getProvider();

    return await ethereum.request({
      method: "eth_accounts"
    }) as string[];
  }

  /**
   * Retrieve the currently selected network.
   */
  async getChainId(): Promise<number> {
    const ethereum = this.getProvider();

    const chainId = await ethereum.request({
      method: "eth_chainId"
    }) as string;

    return Number.parseInt(chainId, 16);
  }

  /**
   * Subscribe to wallet account changes.
   */
  onAccountsChanged(
    callback: (accounts: string[]) => void
  ): void {
    this.getProvider().on(
      "accountsChanged",
      (...args: unknown[]) => {
        callback(args[0] as string[]);
      }
    );
  }

  /**
   * Subscribe to network changes.
   */
  onChainChanged(
    callback: (chainId: number) => void
  ): void {
    this.getProvider().on(
      "chainChanged",
      (...args: unknown[]) => {
        callback(
          Number.parseInt(args[0] as string, 16)
        );
      }
    );
  }

  /**
   * Remove wallet event listeners.
   */
  removeListener(
    event: string,
    listener: (...args: unknown[]) => void
  ): void {
    this.getProvider().removeListener(event, listener);
  }

  /**
   * Disconnect application-level wallet access.
   *
   * This does not revoke MetaMask permissions.
   */
  disconnectWallet(): void {
    this.provider = null;
  }
}

export const walletService = new WalletService();
