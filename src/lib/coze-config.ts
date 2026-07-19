import { Config } from 'coze-coding-dev-sdk';

export function getCozeConfig(): Config {
  const apiKey = process.env.COZE_WORKLOAD_IDENTITY_API_KEY;
  const baseUrl = process.env.COZE_INTEGRATION_BASE_URL;
  const modelBaseUrl = process.env.COZE_INTEGRATION_MODEL_BASE_URL;

  if (!apiKey) {
    throw new Error('COZE_WORKLOAD_IDENTITY_API_KEY is not configured');
  }
  if (!baseUrl) {
    throw new Error('COZE_INTEGRATION_BASE_URL is not configured');
  }
  if (!modelBaseUrl) {
    throw new Error('COZE_INTEGRATION_MODEL_BASE_URL is not configured');
  }

  return new Config({
    apiKey,
    baseUrl,
    modelBaseUrl,
  });
}