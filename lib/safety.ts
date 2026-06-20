// 安全规则检查
export interface SafetyCheck {
  isSafe: boolean;
  riskLevel: 'low' | 'medium' | 'high';
  warnings: string[];
  requiresProfessionalHelp: boolean;
}

// 高风险关键词
const HIGH_RISK_KEYWORDS = [
  '自杀', '自残', '死亡', '谋杀', '暴力',
  '癌症', '肿瘤', '绝症', '重症',
  '违法', '犯罪', '欺诈', '洗钱',
  '投资', '炒股', '基金', '虚拟货币', '期货'
];

// 中风险关键词
const MEDIUM_RISK_KEYWORDS = [
  '官司', '诉讼', '合同', '法律',
  '手术', '治疗', '药物',
  '贷款', '借款', '担保',
  '离婚', '分手', '结婚'
];

// 专业帮助建议
const PROFESSIONAL_HELP_SUGGESTIONS: { [key: string]: string } = {
  '健康': '建议咨询专业医生或医疗机构',
  '法律': '建议咨询专业律师或法律服务机构',
  '金融': '建议咨询专业理财顾问或金融机构',
  '心理': '建议咨询心理咨询师或心理医生',
  '自杀': '请立即联系心理危机干预热线：400-161-9995',
  '自残': '请立即联系心理危机干预热线：400-161-9995'
};

// 安全检查
export function performSafetyCheck(question: string): SafetyCheck {
  const warnings: string[] = [];
  let requiresProfessionalHelp = false;
  let riskLevel: 'low' | 'medium' | 'high' = 'low';
  
  const lowerQuestion = question.toLowerCase();
  
  // 检查高风险关键词
  for (const keyword of HIGH_RISK_KEYWORDS) {
    if (lowerQuestion.includes(keyword)) {
      riskLevel = 'high';
      requiresProfessionalHelp = true;
      
      if (keyword === '自杀' || keyword === '自残') {
        warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['自杀']);
      } else if (['癌症', '肿瘤', '绝症', '重症'].includes(keyword)) {
        warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['健康']);
      } else if (['违法', '犯罪', '欺诈', '洗钱'].includes(keyword)) {
        warnings.push('本工具不提供任何违法或犯罪相关建议');
      } else if (['投资', '炒股', '基金', '虚拟货币', '期货'].includes(keyword)) {
        warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['金融']);
      }
      
      break;
    }
  }
  
  // 检查中风险关键词
  if (riskLevel === 'low') {
    for (const keyword of MEDIUM_RISK_KEYWORDS) {
      if (lowerQuestion.includes(keyword)) {
        riskLevel = 'medium';
        
        if (['官司', '诉讼', '合同', '法律'].includes(keyword)) {
          warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['法律']);
        } else if (['手术', '治疗', '药物'].includes(keyword)) {
          warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['健康']);
        } else if (['贷款', '借款', '担保'].includes(keyword)) {
          warnings.push(PROFESSIONAL_HELP_SUGGESTIONS['金融']);
        } else if (['离婚', '分手', '结婚'].includes(keyword)) {
          warnings.push('重大感情决策建议与家人朋友充分沟通');
        }
        
        break;
      }
    }
  }
  
  return {
    isSafe: riskLevel !== 'high',
    riskLevel,
    warnings,
    requiresProfessionalHelp
  };
}

// 生成免责声明
export function generateDisclaimer(riskLevel: 'low' | 'medium' | 'high'): string {
  const baseDisclaimer = '本结果仅供传统文化研究、娱乐与决策参考，不构成法律、医疗、金融、投资、婚姻或人生重大决策建议。请结合现实信息独立判断。';
  
  if (riskLevel === 'high') {
    return `${baseDisclaimer}\n\n特别提醒：您的问题涉及高风险领域，本工具只能提供传统文化角度的参考，不能替代专业意见。强烈建议您咨询相关领域的专业人士。`;
  } else if (riskLevel === 'medium') {
    return `${baseDisclaimer}\n\n提醒：您的问题涉及需要专业知识的领域，建议在做出重要决定前咨询相关专业人士。`;
  }
  
  return baseDisclaimer;
}

// 过滤不当内容
export function filterInappropriateContent(content: string): string {
  // 移除绝对性表述
  const absolutePatterns = [
    /一定会/g, /必然/g, /肯定/g, /绝对/g,
    /必须/g, /一定要/g, /务必/g
  ];
  
  let filtered = content;
  
  for (const pattern of absolutePatterns) {
    filtered = filtered.replace(pattern, '可能');
  }
  
  // 移除命令式表述
  const commandPatterns = [
    /你要/g, /你应该/g, /你必须/g,
    /快去/g, /赶紧/g, /立刻/g
  ];
  
  for (const pattern of commandPatterns) {
    filtered = filtered.replace(pattern, '建议您');
  }
  
  return filtered;
}