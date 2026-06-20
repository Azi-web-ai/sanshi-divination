import OpenAI from 'openai';

// 创建 DeepSeek API 客户端
export function createDeepSeekClient() {
  return new OpenAI({
    apiKey: process.env.DEEPSEEK_API_KEY || '',
    baseURL: process.env.DEEPSEEK_BASE_URL || 'https://api.deepseek.com',
  });
}

// 获取模型名称
export function getDeepSeekModel(): string {
  return process.env.DEEPSEEK_MODEL || 'deepseek-chat';
}

// 验证 API 配置
export function validateDeepSeekConfig(): { valid: boolean; error?: string } {
  if (!process.env.DEEPSEEK_API_KEY) {
    return { valid: false, error: 'DEEPSEEK_API_KEY 环境变量未设置' };
  }
  if (!process.env.DEEPSEEK_BASE_URL) {
    return { valid: false, error: 'DEEPSEEK_BASE_URL 环境变量未设置' };
  }
  if (!process.env.DEEPSEEK_MODEL) {
    return { valid: false, error: 'DEEPSEEK_MODEL 环境变量未设置' };
  }
  return { valid: true };
}