'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Sparkles, ArrowLeft, Clock, AlertTriangle, CheckCircle, 
  TrendingUp, Shield, Lightbulb, Target, FileText 
} from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface ConsultationResult {
  id: string;
  originalQuestion: string;
  eventType: string;
  selectedMethods: string[];
  methodReason: string;
  result: {
    title: string;
    summary: string;
    eventType: string;
    selectedMethods: string[];
    methodReason: string;
    symbolicAnalysis: string;
    symbolicAnalysisPlain?: string;
    trendJudgment: string;
    riskPoints: string[];
    actionSuggestions: string[];
    realityChecks: string[];
    confidenceLevel: string;
    disclaimer: string;
  };
  createdAt: string;
  status: string;
}

export default function ResultPage({ params }: { params: { id: string } }) {
  const router = useRouter();
  const [consultation, setConsultation] = useState<ConsultationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchConsultation();
  }, [params.id]);

  const fetchConsultation = async () => {
    try {
      const response = await fetch(`/api/consultations/${params.id}`);
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '获取记录失败');
      }

      setConsultation(result.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取记录失败');
    } finally {
      setLoading(false);
    }
  };

  const getMethodName = (method: string) => {
    const names: { [key: string]: string } = {
      'qimen': '奇门遁甲',
      'liuren': '大六壬',
      'taiyi': '太乙神数',
      '奇门遁甲': '奇门遁甲',
      '大六壬': '大六壬',
      '太乙神数': '太乙神数',
    };
    return names[method] || method;
  };

  const getConfidenceColor = (level: string) => {
    switch (level) {
      case '高': return 'bg-green-100 text-green-800 border-green-200';
      case '中': return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case '低': return 'bg-gray-100 text-gray-800 border-gray-200';
      default: return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-amber-600 mx-auto mb-4"></div>
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center">
        <Card className="max-w-md border-red-200">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <AlertTriangle className="h-12 w-12 text-red-600 mx-auto" />
              <div>
                <h3 className="text-lg font-semibold mb-2">加载失败</h3>
                <p className="text-muted-foreground mb-4">{error}</p>
                <div className="flex justify-center gap-3">
                  <Button variant="outline" onClick={() => router.push('/')}>
                    返回首页
                  </Button>
                  <Button onClick={fetchConsultation}>
                    重试
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const { result } = consultation;

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <Link href="/" className="flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-amber-600" />
            <span className="text-xl font-bold text-gray-800">三式问事助手</span>
          </Link>
          <nav className="flex space-x-4">
            <Link href="/consult">
              <Button variant="ghost">开始问事</Button>
            </Link>
            <Link href="/history">
              <Button variant="ghost">历史记录</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Back Button */}
        <Button variant="ghost" onClick={() => router.push('/consult')} className="mb-6">
          <ArrowLeft className="mr-2 h-4 w-4" />
          返回问事
        </Button>

        {/* Status Indicator */}
        <div className="flex items-center gap-2 mb-6">
          <CheckCircle className="h-5 w-5 text-green-600" />
          <span className="text-sm text-muted-foreground">
            分析完成 · {formatRelativeTime(new Date(consultation.createdAt))}
          </span>
        </div>

        {/* Main Result Card */}
        <Card className="border-amber-200 mb-6">
          <CardHeader>
            <div className="flex items-start justify-between">
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{result.title}</CardTitle>
                <CardDescription className="text-base">
                  {result.summary}
                </CardDescription>
              </div>
              <Badge className={getConfidenceColor(result.confidenceLevel)}>
                置信度：{result.confidenceLevel}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Original Question */}
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
              <div className="flex items-start gap-3">
                <FileText className="h-5 w-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="text-sm font-medium text-amber-800 mb-1">原始问题</p>
                  <p className="text-gray-700">{consultation.originalQuestion}</p>
                </div>
              </div>
            </div>

            {/* Methods Used */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Sparkles className="h-4 w-4 text-amber-600" />
                使用方法
              </h3>
              <div className="flex flex-wrap gap-2 mb-3">
                {result.selectedMethods.map((method) => (
                  <Badge key={method} variant="secondary">
                    {getMethodName(method)}
                  </Badge>
                ))}
              </div>
              <p className="text-sm text-muted-foreground">{result.methodReason}</p>
            </div>

            {/* Symbolic Analysis */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <Target className="h-4 w-4 text-amber-600" />
                象意分析
              </h3>
              <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {result.symbolicAnalysis}
                </p>
              </div>
              {result.symbolicAnalysisPlain && (
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-lg p-4">
                  <p className="text-sm font-medium text-amber-800 mb-2">📖 白话解析</p>
                  <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                    {result.symbolicAnalysisPlain}
                  </p>
                </div>
              )}
            </div>

            {/* Trend Judgment */}
            <div>
              <h3 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-amber-600" />
                趋势判断
              </h3>
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <p className="text-gray-700 leading-relaxed whitespace-pre-line">
                  {result.trendJudgment}
                </p>
              </div>
            </div>

            {/* Risk Points */}
            {result.riskPoints && result.riskPoints.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4 text-red-600" />
                  风险点
                </h3>
                <div className="space-y-2">
                  {result.riskPoints.map((point, index) => (
                    <Alert key={index} variant="warning">
                      <AlertTriangle className="h-4 w-4" />
                      <AlertDescription>{point}</AlertDescription>
                    </Alert>
                  ))}
                </div>
              </div>
            )}

            {/* Action Suggestions */}
            {result.actionSuggestions && result.actionSuggestions.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Lightbulb className="h-4 w-4 text-amber-600" />
                  行动建议
                </h3>
                <div className="space-y-3">
                  {result.actionSuggestions.map((suggestion, index) => (
                    <div key={index} className="flex items-start gap-3 bg-green-50 border border-green-200 rounded-lg p-4">
                      <div className="flex-shrink-0 w-6 h-6 bg-green-600 text-white rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <p className="text-gray-700 leading-relaxed">{suggestion}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Reality Checks */}
            {result.realityChecks && result.realityChecks.length > 0 && (
              <div>
                <h3 className="font-semibold mb-3 flex items-center gap-2">
                  <Clock className="h-4 w-4 text-amber-600" />
                  现实验证方法
                </h3>
                <div className="space-y-2">
                  {result.realityChecks.map((check, index) => (
                    <div key={index} className="flex items-start gap-3 bg-purple-50 border border-purple-200 rounded-lg p-4">
                      <CheckCircle className="h-5 w-5 text-purple-600 flex-shrink-0 mt-0.5" />
                      <p className="text-gray-700 leading-relaxed">{check}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Disclaimer */}
        <Alert variant="warning">
          <AlertTriangle className="h-4 w-4" />
          <AlertDescription className="text-sm">
            {result.disclaimer}
          </AlertDescription>
        </Alert>

        {/* Action Buttons */}
        <div className="flex justify-center gap-4 mt-6">
          <Link href="/consult">
            <Button variant="outline" size="lg">
              再问一个问题
            </Button>
          </Link>
          <Link href="/history">
            <Button size="lg" className="bg-amber-600 hover:bg-amber-700">
              查看历史记录
            </Button>
          </Link>
        </div>
      </main>
    </div>
  );
}