import { NextRequest, NextResponse } from 'next/server';
import { prisma } from '@/lib/prisma';
import { z } from 'zod';

// 获取单个问事记录
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    const consultation = await prisma.consultation.findUnique({
      where: { id },
      include: {
        aiMessageLogs: {
          orderBy: { createdAt: 'asc' }
        }
      }
    });
    
    if (!consultation) {
      return NextResponse.json({
        error: '未找到记录'
      }, { status: 404 });
    }
    
    return NextResponse.json({
      success: true,
      data: consultation
    });
    
  } catch (error) {
    console.error('获取问事记录失败:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '获取记录失败'
    }, { status: 500 });
  }
}

// 更新问事记录
export async function PATCH(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    const body = await request.json();
    
    const consultation = await prisma.consultation.update({
      where: { id },
      data: body
    });
    
    return NextResponse.json({
      success: true,
      data: consultation
    });
    
  } catch (error) {
    console.error('更新问事记录失败:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '更新记录失败'
    }, { status: 500 });
  }
}

// 删除问事记录
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { id } = params;
    
    await prisma.consultation.delete({
      where: { id }
    });
    
    return NextResponse.json({
      success: true,
      message: '删除成功'
    });
    
  } catch (error) {
    console.error('删除问事记录失败:', error);
    
    return NextResponse.json({
      error: '服务器错误',
      message: '删除记录失败'
    }, { status: 500 });
  }
}