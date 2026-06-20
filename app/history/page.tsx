'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { 
  Sparkles, Clock, FileText, Trash2, ExternalLink, 
  Loader2, AlertTriangle, History 
} from 'lucide-react';
import { formatRelativeTime } from '@/lib/utils';

interface ConsultationRecord {
  id: string;
  originalQuestion: string;
  eventType: string;
  selectedMethods: string[];
  summary: string | null;
  status: string;
  createdAt: string;
}

export default function HistoryPage() {
  const [consultations, setConsultations] = useState<ConsultationRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    fetchConsultations();
  }, []);

  const fetchConsultations = async () => {
    try {
      const response = await fetch('/api/consultations?limit=20');
      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || '获取历史记录失败');
      }

      setConsultations(result.data.consultations);
    } catch (err) {
      setError(err instanceof Error ? err.message : '获取历史记录失败');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm('确定要删除这条记录吗？')) {
      return;
    }

    setDeletingId(id);
    try {
      const response = await fetch(`/api/consultations/${id}`, {
        method: 'DELETE'
      });

      if (!response.ok) {
        throw new Error('删除失败');
      }

      // 从列表中移除已删除的记录
      setConsultations(consultations.filter(c => c.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败');
    } finally {
      setDeletingId(null);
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

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'completed':
        return <Badge variant="success">已完成</Badge>;
      case 'analyzing':
        return <Badge variant="info">分析中</Badge>;
      case 'pending':
        return <Badge variant="secondary">待处理</Badge>;
      case 'failed':
        return <Badge variant="destructive">失败</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-12 w-12 text-amber-600 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">加载中...</p>
        </div>
      </div>
    );
  }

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
              <Button variant="ghost" className="text-amber-600">
                历史记录
              </Button>
            </Link>
          </nav>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 max-w-4xl">
        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold mb-2 flex items-center gap-3">
            <History className="h-8 w-8 text-amber-600" />
            历史记录
          </h1>
          <p className="text-muted-foreground">
            查看您之前的问事记录和分析结果
          </p>
        </div>

        {/* Error Message */}
        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertTriangle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {/* Empty State */}
        {consultations.length === 0 && !error && (
          <Card className="border-amber-200">
            <CardContent className="pt-6">
              <div className="text-center py-12">
                <FileText className="h-16 w-16 text-gray-300 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">暂无历史记录</h3>
                <p className="text-muted-foreground mb-6">
                  您还没有问事记录，开始第一次问事吧
                </p>
                <Link href="/consult">
                  <Button className="bg-amber-600 hover:bg-amber-700">
                    开始问事
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Consultations List */}
        {consultations.length > 0 && (
          <div className="space-y-4">
            {consultations.map((consultation) => (
              <Card key={consultation.id} className="border-amber-200 hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-2">
                        {getStatusBadge(consultation.status)}
                        <span className="text-xs text-muted-foreground flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {formatRelativeTime(new Date(consultation.createdAt))}
                        </span>
                      </div>
                      <CardTitle className="text-lg mb-1 line-clamp-2">
                        {consultation.originalQuestion}
                      </CardTitle>
                      <CardDescription className="line-clamp-1">
                        {consultation.summary || '分析结果摘要'}
                      </CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <div className="flex flex-wrap gap-2">
                      {consultation.selectedMethods.map((method) => (
                        <Badge key={method} variant="outline" className="text-xs">
                          {getMethodName(method)}
                        </Badge>
                      ))}
                      <Badge variant="secondary" className="text-xs">
                        {consultation.eventType}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      {consultation.status === 'completed' && (
                        <Link href={`/consult/${consultation.id}`}>
                          <Button size="sm" variant="outline">
                            <ExternalLink className="h-4 w-4 mr-1" />
                            查看详情
                          </Button>
                        </Link>
                      )}
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDelete(consultation.id)}
                        disabled={deletingId === consultation.id}
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                      >
                        {deletingId === consultation.id ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Trash2 className="h-4 w-4" />
                        )}
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Action Button */}
        {consultations.length > 0 && (
          <div className="flex justify-center mt-8">
            <Link href="/consult">
              <Button size="lg" className="bg-amber-600 hover:bg-amber-700">
                <FileText className="mr-2 h-5 w-5" />
                开始新的问事
              </Button>
            </Link>
          </div>
        )}
      </main>
    </div>
  );
}