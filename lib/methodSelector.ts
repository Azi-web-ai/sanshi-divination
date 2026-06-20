import { MethodSelection } from './classifier';

// 根据分类结果选择方法
export function selectMethods(classification: any): MethodSelection {
  const { eventType, timeHorizon, confidence } = classification;
  
  // 基于事件类型的方法选择
  const actionKeywords = ['行动', '决策', '谈判', '出行', '择时', '求职', '合作', '创业', '签约'];
  const outcomeKeywords = ['结果', '预测', '能不能', '会不会', '后续', '发展', '联系'];
  const trendKeywords = ['趋势', '大势', '行业', '市场', '周期', '未来'];
  
  const isActionType = actionKeywords.some(keyword => eventType.includes(keyword));
  const isOutcomeType = outcomeKeywords.some(keyword => eventType.includes(keyword));
  const isTrendType = trendKeywords.some(keyword => eventType.includes(keyword));
  
  // 长期趋势判断
  const isLongTerm = timeHorizon === '长期' || timeHorizon.includes('年');
  
  // 方法选择逻辑
  if (isTrendType && isLongTerm) {
    // 长期趋势问题：优先太乙神数
    return {
      methods: ['taiyi'],
      reason: '问题涉及长期趋势判断，适合使用太乙神数分析大周期和宏观趋势'
    };
  } else if (isActionType) {
    // 行动决策问题：优先奇门遁甲
    return {
      methods: ['qimen'],
      reason: '问题涉及行动决策和时机选择，适合使用奇门遁甲分析行动策略'
    };
  } else if (isOutcomeType) {
    // 结果预测问题：优先大六壬
    return {
      methods: ['liuren'],
      reason: '问题涉及结果预测和发展趋势，适合使用大六壬分析事情走向'
    };
  } else if (isLongTerm && isActionType) {
    // 长期趋势下的具体行动：太乙 + 奇门
    return {
      methods: ['taiyi', 'qimen'],
      reason: '问题既涉及长期趋势又需要具体行动策略，使用太乙神数判断大势，奇门遁甲分析行动时机'
    };
  } else if (isLongTerm && isOutcomeType) {
    // 宏观趋势 + 具体事件成败：太乙 + 大六壬
    return {
      methods: ['taiyi', 'liuren'],
      reason: '问题涉及宏观趋势和具体结果，使用太乙神数分析大环境，大六壬预测具体事件走向'
    };
  } else if (confidence > 0.8) {
    // 高置信度的重大问题：三式合参
    return {
      methods: ['qimen', 'liuren', 'taiyi'],
      reason: '问题较为重要且复杂，使用三式合参可以从多个角度全面分析'
    };
  } else {
    // 默认使用奇门遁甲
    return {
      methods: ['qimen'],
      reason: '基于问题特点，选择奇门遁甲作为主要分析方法'
    };
  }
}

// 方法名称映射
export function getMethodName(method: string): string {
  const methodNames: { [key: string]: string } = {
    'qimen': '奇门遁甲',
    'liuren': '大六壬',
    'taiyi': '太乙神数'
  };
  return methodNames[method] || method;
}

// 获取方法描述
export function getMethodDescription(method: string): string {
  const descriptions: { [key: string]: string } = {
    'qimen': '奇门遁甲擅长分析时空格局，适用于行动决策、时机选择、方位判断等问题',
    'liuren': '大六壬擅长预测事物发展走向，适用于结果判断、人际关系、事件进展等问题',
    'taiyi': '太乙神数擅长分析宏观周期和天时大势，适用于趋势预测、行业分析、长期规划等问题'
  };
  return descriptions[method] || '';
}