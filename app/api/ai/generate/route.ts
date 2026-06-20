import { NextRequest, NextResponse } from 'next/server';
import { createDeepSeekClient, getDeepSeekModel, validateDeepSeekConfig } from '@/lib/deepseek';
import { prisma } from '@/lib/prisma';
import { filterInappropriateContent, generateDisclaimer } from '@/lib/safety';
import { z } from 'zod';

// 请求体验证
const generateRequestSchema = z.object({
  consultationId: z.string().optional(),
  originalQuestion: z.string().min(1).max(500),
  classification: z.object({
    eventType: z.string(),
    intent: z.string(),
    timeHorizon: z.string(),
    confidence: z.number(),
    riskLevel: z.enum(['low', 'medium', 'high']),
    suggestedMethods: z.array(z.string()),
    methodReason: z.string(),
    requiredFields: z.array(z.any())
  }),
  selectedMethods: z.array(z.string()),
  userContext: z.record(z.any())
});

// 生成分析结果
export async function POST(request: NextRequest) {
  try {
    // 验证 DeepSeek 配置
    const configValidation = validateDeepSeekConfig();
    if (!configValidation.valid) {
      return NextResponse.json({
        error: '配置错误',
        message: configValidation.error
      }, { status: 500 });
    }
    
    const body = await request.json();
    const validatedData = generateRequestSchema.parse(body);
    
    const {
      originalQuestion,
      classification,
      selectedMethods,
      userContext
    } = validatedData;
    
    // 创建问事记录
    const consultation = await prisma.consultation.create({
      data: {
        originalQuestion,
        eventType: classification.eventType,
        selectedMethods,
        methodReason: classification.methodReason,
        requiredFields: classification.requiredFields,
        userContext,
        status: 'analyzing',
        disclaimer: generateDisclaimer(classification.riskLevel)
      }
    });
    
    // 记录用户消息
    await prisma.aIMessageLog.create({
      data: {
        consultationId: consultation.id,
        role: 'user',
        content: JSON.stringify({
          question: originalQuestion,
          context: userContext,
          methods: selectedMethods
        })
      }
    });
    
    // 生成分析的系统提示词
    const systemPrompt = generateAnalysisPrompt(classification, selectedMethods);
    
    // 用户消息
    const userMessage = generateUserMessage(originalQuestion, classification, selectedMethods, userContext);
    
    try {
      // 调用 DeepSeek API
      const client = createDeepSeekClient();
      const model = getDeepSeekModel();
      
      const response = await client.chat.completions.create({
        model: model,
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userMessage }
        ],
        temperature: 0.7,
        response_format: { type: "json_object" }
      });
      
      const content = response.choices[0].message.content;
      if (!content) {
        throw new Error('AI 返回空内容');
      }
      
      // 解析 AI 响应
      const aiResponse = JSON.parse(content);
      
      // 过滤不当内容
      const filteredResponse = {
        ...aiResponse,
        symbolicAnalysis: filterInappropriateContent(aiResponse.symbolicAnalysis || ''),
        symbolicAnalysisPlain: filterInappropriateContent(aiResponse.symbolicAnalysisPlain || ''),
        trendJudgment: filterInappropriateContent(aiResponse.trendJudgment || ''),
        actionSuggestions: (aiResponse.actionSuggestions || []).map((s: string) => filterInappropriateContent(s)),
        riskPoints: (aiResponse.riskPoints || []).map((p: string) => filterInappropriateContent(p))
      };
      
      // 确保包含免责声明
      filteredResponse.disclaimer = generateDisclaimer(classification.riskLevel);
      
      // 更新问事记录
      await prisma.consultation.update({
        where: { id: consultation.id },
        data: {
          result: filteredResponse,
          summary: generateSummary(filteredResponse),
          status: 'completed'
        }
      });
      
      // 记录 AI 响应
      await prisma.aIMessageLog.create({
        data: {
          consultationId: consultation.id,
          role: 'assistant',
          content: content,
          tokens: response.usage?.total_tokens
        }
      });
      
      return NextResponse.json({
        success: true,
        data: {
          consultationId: consultation.id,
          result: filteredResponse
        }
      });
      
    } catch (aiError) {
      console.error('AI 生成失败:', aiError);
      
      // 更新问事记录为失败状态
      await prisma.consultation.update({
        where: { id: consultation.id },
        data: {
          status: 'failed'
        }
      });
      
      throw aiError;
    }
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: '请求参数错误',
        details: error.errors
      }, { status: 400 });
    }
    
    console.error('生成分析 API 错误:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '分析生成失败，请稍后重试'
    }, { status: 500 });
  }
}

// 生成分析提示词
function generateAnalysisPrompt(classification: any, selectedMethods: string[]): string {
  const methodDescriptions: { [key: string]: string } = {
    'qimen': '奇门遁甲：从时空格局角度分析行动的时机、方位和策略',
    'liuren': '大六壬：从事物发展角度预测结果走向和人际关系',
    'taiyi': '太乙神数：从宏观周期角度分析大趋势和环境因素'
  };
  
  const methodsDescription = selectedMethods.map(method => methodDescriptions[method]).join('；');
  
  return `你是一个中国传统术数文化分析助手，熟悉奇门遁甲、大六壬、太乙神数。你需要基于用户提供的问题和背景，生成结构化的参考分析。

使用方法：${methodsDescription}

重要原则：
- 本工具用于传统文化、娱乐和决策参考
- 不得声称可以确定预测未来
- 不得给出医疗、法律、金融投资等高风险领域的确定性建议
- 必须结合现实信息给出可执行建议
- 必须包含风险提醒和现实验证方法
- 语气要客观、理性，避免绝对化表述
- 建议要具体可执行，避免空洞抽象

请以JSON格式返回分析结果，格式如下：
{
  "title": "分析标题",
  "summary": "简要总结",
  "eventType": "事件类型",
  "selectedMethods": ["使用的方法，必须使用全中文名称：奇门遁甲、大六壬、太乙神数"],
  "methodReason": "选择该方法的原因",
  "symbolicAnalysis": "象意分析，从传统文化角度解读象征意义，使用专业术语",
  "symbolicAnalysisPlain": "白话解析，用通俗易懂的自然语言解释上面的象意分析，让没有术数基础的人也能理解",
  "trendJudgment": "趋势判断，分析可能的发展方向",
  "riskPoints": ["风险点1", "风险点2"],
  "actionSuggestions": ["建议1", "建议2"],
  "realityChecks": ["验证方法1", "验证方法2"],
  "confidenceLevel": "低|中|高",
  "disclaimer": "免责声明"
}

重要：symbolicAnalysisPlain 必须是独立的白话解析段落，不能只是重复 symbolicAnalysis。要用日常语言解释术数术语的含义，让普通读者能理解分析的核心意思。`;
}

// 生成用户消息
function generateUserMessage(
  question: string,
  classification: any,
  selectedMethods: string[],
  userContext: any
): string {
  const methodNames: { [key: string]: string } = {
    'qimen': '奇门遁甲',
    'liuren': '大六壬',
    'taiyi': '太乙神数'
  };

  return `请基于以下信息提供分析：

原始问题：${question}

事件类型：${classification.eventType}
用户意图：${classification.intent}
时间范围：${classification.timeHorizon}
置信度：${classification.confidence}

使用方法：${selectedMethods.map(m => methodNames[m] || m).join('、')}

用户提供的背景信息：
${Object.entries(userContext).map(([key, value]) => `${key}: ${value}`).join('\n')}

请提供客观、理性的分析，给出具体可行的建议，并指出相关的风险点和验证方法。`;
}

// 生成摘要
function generateSummary(result: any): string {
  if (result.summary) {
    return result.summary;
  }
  
  return `基于${result.selectedMethods.join('、')}方法分析，${result.trendJudgment.substring(0, 50)}...`;
}