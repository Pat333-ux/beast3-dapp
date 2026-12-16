
/**
 * BEAST 3.0 DApp
 * Google Cloud API Integration
 *
 * Connects the frontend to BEAST backend services
 * deployed on Google Cloud Run.
 *
 * Credentials and privileged operations remain
 * on the secured backend.
 */

import { API_CONFIG } from "../config/constants";

export interface CloudApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export class CloudApiService {
  private readonly baseUrl = API_CONFIG.baseUrl;

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<CloudApiResponse<T>> {
    const response = await fetch(
      `${this.baseUrl}${endpoint}`,
      {
        ...options,
        headers: {
          "Content-Type": "application/json",
          ...options.headers
        }
      }
    );

    if (!response.ok) {
      throw new Error(
        `BEAST Cloud API error: ${response.status}`
      );
    }

    return await response.json() as CloudApiResponse<T>;
  }

  async healthCheck() {
    return this.request<{
      status: string;
      service: string;
      version?: string;
    }>("/health");
  }

  async getPlatformStatus() {
    return this.request<{
      status: string;
      environment: string;
    }>("/platform/status");
  }

  async getMember(reference: string) {
    return this.request<{
      id: string;
      status: string;
    }>(
      `/members/${encodeURIComponent(reference)}`
    );
  }

  async getGovernanceProposals() {
    return this.request<{
      proposals: unknown[];
    }>("/governance/proposals");
  }

  async getResourceStatus(reference: string) {
    return this.request<{
      status: string;
    }>(
      `/resources/${encodeURIComponent(reference)}`
    );
  }
}

export const cloudApiService = new CloudApiService();
