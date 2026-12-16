
/// <reference types="vite/client" />

/**
 * BEAST 3.0 Environment Variable Definitions
 *
 * Provides type safety for frontend configuration.
 *
 * Never place passwords, private keys, API secrets,
 * database credentials, or signing keys in VITE_ variables.
 *
 * VITE_ variables are exposed to browser code.
 */

interface ImportMetaEnv {
  readonly VITE_BEAST_API_URL?: string;

  readonly VITE_BEAST_ENVIRONMENT?: 
    | "development"
    | "staging"
    | "production";

  readonly VITE_BEAST_APP_NAME?: string;

  readonly VITE_BEAST_VERSION?: string;

  readonly VITE_ETHEREUM_CHAIN_ID?: string;

  readonly VITE_LUCR_CONTRACT_ADDRESS?: string;

  readonly VITE_ENABLE_WALLET_CONNECT?: string;

  readonly VITE_ENABLE_GOVERNANCE?: string;

  readonly VITE_ENABLE_RESOURCE_SERVICES?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
