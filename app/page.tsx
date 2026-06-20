import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Sparkles, BookOpen, Clock, Shield } from "lucide-react";

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-white to-orange-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4 flex justify-between items-center">
          <div className="flex items-center space-x-2">
            <Sparkles className="h-6 w-6 text-amber-600" />
            <h1 className="text-xl font-bold text-gray-800">三式问事助手</h1>
          </div>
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

      {/* Hero Section */}
      <section className="container mx-auto px-4 py-16 text-center">
        <div className="max-w-3xl mx-auto">
          <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
            三式问事助手
          </h2>
          <p className="text-xl text-gray-600 mb-6">
            基于奇门遁甲、大六壬、太乙神数的 AI 决策参考工具
          </p>
          <p className="text-gray-500 mb-8">
            融合中国传统术数智慧与现代 AI 技术，为您的决策提供多角度参考
          </p>
          <Link href="/consult">
            <Button size="lg" className="bg-amber-600 hover:bg-amber-700 text-white">
              开始问事
            </Button>
          </Link>
        </div>
      </section>

      {/* Features Section */}
      <section className="container mx-auto px-4 py-12">
        <div className="grid md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-amber-600" />
                三式合参
              </CardTitle>
              <CardDescription>
                奇门遁甲、大六壬、太乙神数，三种方法各有侧重，智能匹配您的问题
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-amber-600" />
                即时响应
              </CardTitle>
              <CardDescription>
                随时提问，快速获得分析参考，支持多种问题类型和时间维度
              </CardDescription>
            </CardHeader>
          </Card>

          <Card className="border-amber-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5 text-amber-600" />
                科学参考
              </CardTitle>
              <CardDescription>
                结合现实情况，提供可执行建议，强调理性判断和风险防范
              </CardDescription>
            </CardHeader>
          </Card>
        </div>
      </section>

      {/* How it works */}
      <section className="container mx-auto px-4 py-12 bg-white/50">
        <div className="max-w-3xl mx-auto">
          <h3 className="text-2xl font-bold text-center mb-8">使用流程</h3>
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold">1</div>
              <div>
                <h4 className="font-semibold">输入问题</h4>
                <p className="text-gray-600">用自然语言描述您想了解的问题</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold">2</div>
              <div>
                <h4 className="font-semibold">智能匹配</h4>
                <p className="text-gray-600">系统自动判断问题类型，推荐适合的术数方法</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold">3</div>
              <div>
                <h4 className="font-semibold">补充信息</h4>
                <p className="text-gray-600">根据推荐方法，补充必要的背景信息</p>
              </div>
            </div>
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 w-8 h-8 bg-amber-600 text-white rounded-full flex items-center justify-center font-bold">4</div>
              <div>
                <h4 className="font-semibold">获得参考</h4>
                <p className="text-gray-600">获得结构化的分析报告，包含趋势判断和行动建议</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Disclaimer */}
      <section className="container mx-auto px-4 py-12">
        <Alert variant="warning">
          <AlertDescription>
            <strong>重要声明：</strong>本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。
          </AlertDescription>
        </Alert>
      </section>

      {/* Footer */}
      <footer className="border-t bg-white mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-gray-500">
          <p>© 2024 三式问事助手 - 传统文化与现代科技的结合</p>
        </div>
      </footer>
    </div>
  );
}