'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Label } from '@/components/ui/label';
import { Sparkles, Clock, AlertTriangle, CheckCircle, ArrowRight, Loader2 } from 'lucide-react';

export default function ConsultPage() {
  const router = useRouter();
  const [step, setStep] = useState<'input' | 'analyzing' | 'form' | 'generating'>('input');
  const [question, setQuestion] = useState('');
  const [classification, setClassification] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});
  const [error, setError] = useState('');

  // 提交问题进行分类
  const handleSubmitQuestion = async () => {
    if (!question.trim()) {
      setError('请输入您的问题');
      return;
    }

    setLoading(true);
    setError('');

    try {
      const response = await fetch('/api/ai/classify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ question })
      });

      const result = await response.json();

      if (!response.ok) {
        if (result.error === '安全问题') {
          setError(result.warnings?.join('\n') || '您的问题涉及敏感内容');
          return;
        }
        throw new Error(result.message || '分类失败');
      }

      setClassification(result.data);
      setStep('analyzing');
      
      // 短暂延迟后进入表单步骤
      setTimeout(() => {
        setStep('form');
      }, 1500);

    } catch (err) {
      setError(err instanceof Error ? err.message : '网络错误，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  // 处理表单提交
  const handleSubmitForm = async () => {
    // 验证必填字段
    const requiredFields = classification?.requiredFields?.filter((field: any) => field.required) || [];
    for (const field of requiredFields) {
      if (!formData[field.name]?.trim()) {
        setError(`请填写：${field.label}`);
        return;
      }
    }

    setLoading(true);
    setError('');
    setStep('generating');

    try {
      const response = await fetch('/api/ai/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          originalQuestion: question,
          classification,
          selectedMethods: classification.suggestedMethods,
          userContext: formData
        })
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '生成失败');
      }

      // 跳转到结果页面
      router.push(`/consult/${result.data.consultationId}`);

    } catch (err) {
      setError(err instanceof Error ? err.message : '生成失败，请稍后重试');
      setStep('form');
      setLoading(false);
    }
  };

  // 渲染表单字段
  const renderFormField = (field: any) => {
    switch (field.type) {
      case 'textarea':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Textarea
              id={field.name}
              placeholder={field.description}
              value={formData[field.name] || ''}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
              rows={4}
            />
            <p className="text-xs text-muted-foreground">{field.description}</p>
          </div>
        );

      case 'select':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <select
              id={field.name}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              value={formData[field.name] || ''}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            >
              <option value="">请选择</option>
              {field.options?.map((option: string) => (
                <option key={option} value={option}>{option}</option>
              ))}
            </select>
            <p className="text-xs text-muted-foreground">{field.description}</p>
          </div>
        );

      case 'datetime':
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={field.name}
              type="datetime-local"
              value={formData[field.name] || ''}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">{field.description}</p>
          </div>
        );

      default: // text
        return (
          <div key={field.name} className="space-y-2">
            <Label htmlFor={field.name}>
              {field.label}
              {field.required && <span className="text-red-500 ml-1">*</span>}
            </Label>
            <Input
              id={field.name}
              type={field.type}
              placeholder={field.description}
              value={formData[field.name] || ''}
              onChange={(e) => setFormData({ ...formData, [field.name]: e.target.value })}
            />
            <p className="text-xs text-muted-foreground">{field.description}</p>
          </div>
        );
    }
  };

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

      <main className="container mx-auto px-4 py-8 max-w-3xl">
        {/* Step 1: 输入问题 */}
        {step === 'input' && (
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="h-5 w-5 text-amber-600" />
                请输入您的问题
              </CardTitle>
              <CardDescription>
                用自然语言描述您想了解的问题，系统将自动为您匹配适合的分析方法
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <Textarea
                placeholder="例如：我这次面试能不能通过？这个项目未来三个月是否适合推进？"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                rows={6}
                className="text-base"
              />
              
              {error && (
                <Alert variant="destructive">
                  <AlertTriangle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
              
              <div className="flex justify-end">
                <Button 
                  onClick={handleSubmitQuestion}
                  disabled={loading}
                  className="bg-amber-600 hover:bg-amber-700"
                >
                  {loading ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      分析中...
                    </>
                  ) : (
                    <>
                      开始分析
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </>
                  )}
                </Button>
              </div>
              
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <h4 className="font-semibold text-blue-800 mb-2">💡 提问建议</h4>
                <ul className="text-sm text-blue-700 space-y-1">
                  <li>• 具体明确：描述清楚您想了解的核心问题</li>
                  <li>• 提供背景：如果情况复杂，可以多描述一些背景信息</li>
                  <li>• 避免多重问题：一次问一个核心问题，效果更好</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 2: 分析中 */}
        {step === 'analyzing' && classification && (
          <Card className="border-amber-200">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 text-amber-600 animate-spin mx-auto" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">正在分析您的问题</h3>
                  <p className="text-muted-foreground">
                    识别事件类型、匹配合适的分析方法...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Step 3: 填写补充信息 */}
        {step === 'form' && classification && (
          <div className="space-y-6">
            {/* 分析结果 */}
            <Card className="border-amber-200">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CheckCircle className="h-5 w-5 text-green-600" />
                  问题分析完成
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-muted-foreground">事件类型</p>
                    <p className="font-semibold">{classification.eventType}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">时间范围</p>
                    <p className="font-semibold">{classification.timeHorizon}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">置信度</p>
                    <p className="font-semibold">{(classification.confidence * 100).toFixed(0)}%</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">风险等级</p>
                    <Badge variant={
                      classification.riskLevel === 'high' ? 'destructive' :
                      classification.riskLevel === 'medium' ? 'warning' : 'default'
                    }>
                      {classification.riskLevel === 'high' ? '高风险' :
                       classification.riskLevel === 'medium' ? '中风险' : '低风险'}
                    </Badge>
                  </div>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">使用方法</p>
                  <div className="flex flex-wrap gap-2">
                    {classification.suggestedMethods.map((method: string) => (
                      <Badge key={method} variant="secondary">
                        {method === 'qimen' || method === '奇门遁甲' ? '奇门遁甲' :
                         method === 'liuren' || method === '大六壬' ? '大六壬' :
                         method === 'taiyi' || method === '太乙神数' ? '太乙神数' : method}
                      </Badge>
                    ))}
                  </div>
                  <p className="text-sm text-muted-foreground mt-2">{classification.methodReason}</p>
                </div>

                {classification.safetyCheck?.warnings?.length > 0 && (
                  <Alert variant="warning">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>
                      {classification.safetyCheck.warnings.map((warning: string, i: number) => (
                        <div key={i}>{warning}</div>
                      ))}
                    </AlertDescription>
                  </Alert>
                )}
              </CardContent>
            </Card>

            {/* 补充信息表单 */}
            <Card className="border-amber-200">
              <CardHeader>
                <CardTitle>请补充必要信息</CardTitle>
                <CardDescription>
                  为了提供更准确的分析，请填写以下信息
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {classification.requiredFields?.map(renderFormField)}
                
                {error && (
                  <Alert variant="destructive">
                    <AlertTriangle className="h-4 w-4" />
                    <AlertDescription>{error}</AlertDescription>
                  </Alert>
                )}
                
                <div className="flex justify-end gap-3">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep('input')}
                    disabled={loading}
                  >
                    返回
                  </Button>
                  <Button 
                    onClick={handleSubmitForm}
                    disabled={loading}
                    className="bg-amber-600 hover:bg-amber-700"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        生成中...
                      </>
                    ) : (
                      <>
                        生成参考建议
                        <ArrowRight className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </CardContent>
            </Card>

            {/* 免责声明 */}
            <Alert variant="warning">
              <AlertDescription className="text-xs">
                {classification.disclaimer}
              </AlertDescription>
            </Alert>
          </div>
        )}

        {/* Step 4: 生成中 */}
        {step === 'generating' && (
          <Card className="border-amber-200">
            <CardContent className="pt-6">
              <div className="text-center space-y-4">
                <Loader2 className="h-12 w-12 text-amber-600 animate-spin mx-auto" />
                <div>
                  <h3 className="text-lg font-semibold mb-2">正在生成分析建议</h3>
                  <p className="text-muted-foreground">
                    基于三式方法进行深度分析，请稍候...
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </main>
    </div>
  );
}