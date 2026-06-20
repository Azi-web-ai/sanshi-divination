import { NextRequest, NextResponse } from 'next/server';
import { classifyQuestion } from '@/lib/classifier';
import { performSafetyCheck, generateDisclaimer } from '@/lib/safety';
import { z } from 'zod';

// 请求体验证
const classifyRequestSchema = z.object({
  question: z.string().min(1).max(500),
});

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    // 验证请求体
    const validatedData = classifyRequestSchema.parse(body);
    
    // 安全检查
    const safetyCheck = performSafetyCheck(validatedData.question);
    
    if (!safetyCheck.isSafe) {
      return NextResponse.json({
        error: '安全问题',
        warnings: safetyCheck.warnings,
        requiresProfessionalHelp: safetyCheck.requiresProfessionalHelp
      }, { status: 400 });
    }
    
    // 分类问题
    const classification = await classifyQuestion(validatedData.question);
    
    // 生成免责声明
    const disclaimer = generateDisclaimer(safetyCheck.riskLevel);
    
    return NextResponse.json({
      success: true,
      data: {
        ...classification,
        safetyCheck: {
          riskLevel: safetyCheck.riskLevel,
          warnings: safetyCheck.warnings,
          requiresProfessionalHelp: safetyCheck.requiresProfessionalHelp
        },
        disclaimer
      }
    });
    
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json({
        error: '请求参数错误',
        details: error.errors
      }, { status: 400 });
    }
    
    console.error('分类 API 错误:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '问题分类失败，请稍后重试'
    }, { status: 500 });
  }
}

// GET 方法用于健康检查
export async function GET() {
  return NextResponse.json({
    status: 'ok',
    message: '问题分类 API 运行正常'
  });
}