import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';

// 获取问事记录列表
export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const limit = parseInt(searchParams.get('limit') || '20');
    const offset = parseInt(searchParams.get('offset') || '0');
    const userId = searchParams.get('userId');
    
    const where = userId ? { userId } : {};
    
    const consultations = await prisma.consultation.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      take: limit,
      skip: offset,
      select: {
        id: true,
        originalQuestion: true,
        eventType: true,
        selectedMethods: true,
        summary: true,
        status: true,
        createdAt: true,
        updatedAt: true
      }
    });
    
    const total = await prisma.consultation.count({ where });
    
    return NextResponse.json({
      success: true,
      data: {
        consultations,
        pagination: {
          total,
          limit,
          offset,
          hasMore: offset + limit < total
        }
      }
    });
    
  } catch (error) {
    console.error('获取问事列表失败:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '获取列表失败'
    }, { status: 500 });
  }
}

// 创建问事记录
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    
    const consultation = await prisma.consultation.create({
      data: {
        originalQuestion: body.originalQuestion,
        eventType: body.eventType,
        selectedMethods: body.selectedMethods || [],
        methodReason: body.methodReason,
        requiredFields: body.requiredFields || {},
        userContext: body.userContext || {},
        userId: body.userId
      }
    });
    
    return NextResponse.json({
      success: true,
      data: consultation
    }, { status: 201 });
    
  } catch (error) {
    console.error('创建问事记录失败:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '创建记录失败'
    }, { status: 500 });
  }
}