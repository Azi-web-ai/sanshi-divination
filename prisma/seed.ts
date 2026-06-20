import { PrismaClient } from '@prisma/client'

const prisma = new PrismaClient()

async function main() {
  console.log('开始填充数据库...')

  // 创建示例用户
  const user = await prisma.user.upsert({
    where: { email: 'demo@example.com' },
    update: {},
    create: {
      email: 'demo@example.com',
      name: '演示用户',
    },
  })
  console.log('创建用户:', user)

  // 创建示例问事记录
  const consultation1 = await prisma.consultation.create({
    data: {
      userId: user.id,
      originalQuestion: '我这次面试能不能通过？',
      eventType: '事业求职',
      selectedMethods: ['qimen'],
      methodReason: '问题涉及求职面试结果，适合使用奇门遁甲分析',
      requiredFields: {
        fields: [
          {
            name: 'questionTime',
            label: '起问时间',
            type: 'datetime',
            required: true
          },
          {
            name: 'companyName',
            label: '公司名称',
            type: 'text',
            required: true
          }
        ]
      },
      userContext: {
        questionTime: '2024-01-15T10:30:00',
        cityName: '北京',
        companyName: '某科技公司',
        position: '前端工程师',
        interviewRound: '二面'
      },
      result: {
        title: '面试成功几率分析',
        summary: '基于奇门遁甲分析，面试成功几率较高',
        eventType: '事业求职',
        selectedMethods: ['qimen'],
        methodReason: '使用奇门遁甲分析面试时机和格局',
        symbolicAnalysis: '从奇门格局来看，此时问事，天盘值符落宫有利，显示时机较好。面试方与你五行相生，沟通顺畅。但需注意细节，避免因小失大。',
        trendJudgment: '整体趋势积极，成功几率约 70%。建议保持自信，同时做好充分准备。',
        riskPoints: [
          '可能面临技术细节的深入考察',
          '竞争者实力不容小觑',
          '薪资谈判可能出现分歧'
        ],
        actionSuggestions: [
          '深入复习技术知识，特别是项目经验部分',
          '准备常见面试问题的答案',
          '了解公司背景和业务，展现诚意',
          '准备好薪资谈判的底线和期望'
        ],
        realityChecks: [
          '面试后及时总结，记录问题和自己的表现',
          '关注公司后续反馈的速度和内容',
          '与面试官保持适当的跟进联系'
        ],
        confidenceLevel: '中',
        disclaimer: '本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。'
      },
      summary: '面试成功几率较高，建议做好充分准备',
      status: 'completed',
      disclaimer: '本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。'
    }
  })
  console.log('创建问事记录:', consultation1)

  const consultation2 = await prisma.consultation.create({
    data: {
      originalQuestion: '这个项目未来三个月是否适合推进？',
      eventType: '行动决策',
      selectedMethods: ['qimen', 'taiyi'],
      methodReason: '问题涉及具体行动决策和时间规划，使用奇门遁甲和太乙神数综合分析',
      requiredFields: {
        fields: [
          {
            name: 'projectDescription',
            label: '项目描述',
            type: 'textarea',
            required: true
          },
          {
            name: 'currentProgress',
            label: '当前进展',
            type: 'textarea',
            required: true
          }
        ]
      },
      userContext: {
        questionTime: '2024-01-20T14:00:00',
        cityName: '上海',
        projectDescription: '一个新的电商平台项目',
        currentProgress: '已完成需求分析，正在进行技术选型',
        teamSize: '5人',
        budget: '50万'
      },
      result: {
        title: '项目推进建议分析',
        summary: '综合分析建议谨慎推进，注意风险控制',
        eventType: '行动决策',
        selectedMethods: ['qimen', 'taiyi'],
        methodReason: '使用奇门遁甲分析行动策略，太乙神数判断时间周期',
        symbolicAnalysis: '从奇门格局分析，项目当前处于起始阶段，虽有生机但需谨慎布局。太乙神数显示未来三个月为动荡期，适合规划但不适合大规模投入。',
        trendJudgment: '未来三个月整体呈谨慎乐观态势，前期适合筹备和测试，中期可能遇到挑战，后期有望趋于稳定。',
        riskPoints: [
          '市场竞争激烈，需做好差异化定位',
          '技术实现可能超出预期时间',
          '资金压力可能在中期显现',
          '团队协作效率需要提升'
        ],
        actionSuggestions: [
          '制定详细的项目计划和时间节点',
          '控制初期投入，采用小步快跑的方式',
          '加强市场调研，明确竞争优势',
          '建立风险预警机制，及时调整策略'
        ],
        realityChecks: [
          '每月评估项目进展和预算使用情况',
          '密切关注市场动态和竞争对手',
          '定期收集团队反馈，优化协作流程',
          '设置关键指标，量化项目成效'
        ],
        confidenceLevel: '中',
        disclaimer: '本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。'
      },
      summary: '建议谨慎推进，注意风险控制',
      status: 'completed',
      disclaimer: '本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。'
    }
  })
  console.log('创建问事记录:', consultation2)

  // 创建 AI 消息日志
  await prisma.aIMessageLog.create({
    data: {
      consultationId: consultation1.id,
      role: 'user',
      content: JSON.stringify({
        question: '我这次面试能不能通过？',
        context: {
          questionTime: '2024-01-15T10:30:00',
          cityName: '北京',
          companyName: '某科技公司'
        }
      })
    }
  })

  await prisma.aIMessageLog.create({
    data: {
      consultationId: consultation1.id,
      role: 'assistant',
      content: JSON.stringify({
        title: '面试成功几率分析',
        summary: '基于奇门遁甲分析，面试成功几率较高',
        symbolicAnalysis: '从奇门格局来看，此时问事，天盘值符落宫有利...',
        trendJudgment: '整体趋势积极，成功几率约 70%...',
        confidenceLevel: '中'
      }),
      tokens: 1250
    }
  })

  console.log('数据库填充完成！')
  console.log('演示用户邮箱: demo@example.com')
  console.log('创建了 2 条示例问事记录')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })