import { createDeepSeekClient, getDeepSeekModel } from './deepseek';

// 问题分类接口
export interface QuestionClassification {
  eventType: string;      // 事件类型
  intent: string;         // 意图
  timeHorizon: string;    // 时间范围
  confidence: number;     // 置信度
  riskLevel: 'low' | 'medium' | 'high'; // 风险等级
  suggestedMethods: string[]; // 建议使用的方法
  methodReason: string;   // 方法选择理由
  requiredFields: any[];  // 需要收集的字段
}

// 方法选择接口
export interface MethodSelection {
  methods: Array<'qimen' | 'liuren' | 'taiyi'>;
  reason: string;
}

// 事件类型定义
const EVENT_TYPES = {
  ACTION: '行动决策',     // 该怎么做、什么时候做
  OUTCOME: '结果预测',     // 会不会成、后续发展
  TREND: '趋势判断',      // 行业趋势、大势
  RELATIONSHIP: '人际关系', // 感情、合作
  CAREER: '事业求职',     // 面试、工作
  HEALTH: '健康安全',     // 疾病、安全
  LEGAL: '法律诉讼',     // 官司、合同
  FINANCIAL: '金融投资',  // 投资、买卖
  OTHER: '其他'
};

// 方法定义
const METHODS = {
  QIMEN: '奇门遁甲',
  LIUREN: '大六壬', 
  TAIYI: '太乙神数'
};

// 高风险关键词检测
function detectHighRiskKeywords(question: string): 'low' | 'medium' | 'high' {
  const highRiskKeywords = [
    '自杀', '自残', '死亡', '谋杀', '暴力',
    '癌症', '肿瘤', '绝症', '重症',
    '违法', '犯罪', '欺诈', '洗钱',
    '投资', '炒股', '基金', '虚拟货币', '期货',
    '离婚', '分手', '结婚'
  ];
  
  const mediumRiskKeywords = [
    '官司', '诉讼', '合同', '法律',
    '手术', '治疗', '药物',
    '贷款', '借款', '担保'
  ];
  
  const lowerQuestion = question.toLowerCase();
  
  for (const keyword of highRiskKeywords) {
    if (lowerQuestion.includes(keyword)) {
      return 'high';
    }
  }
  
  for (const keyword of mediumRiskKeywords) {
    if (lowerQuestion.includes(keyword)) {
      return 'medium';
    }
  }
  
  return 'low';
}

// 分类问题
export async function classifyQuestion(question: string): Promise<QuestionClassification> {
  const client = createDeepSeekClient();
  const model = getDeepSeekModel();
  
  const riskLevel = detectHighRiskKeywords(question);
  
  const systemPrompt = `你是一个中国传统术数问事助手，熟悉奇门遁甲、大六壬、太乙神数的适用场景。你的任务不是直接预测，而是根据用户的问题判断事件类型、时间范围、适合使用的方法，以及需要补充的信息。

你必须遵守：
- 不得宣称结果绝对准确
- 不得制造迷信恐吓
- 不得替用户做重大决定
- 高风险问题必须提醒用户寻求专业人士
- 输出必须是 JSON

事件类型包括：
- 行动决策：该怎么做、什么时候做、往哪个方向走、是否适合行动、谈判、出行、择时、求职、合作、创业、签约
- 结果预测：这件事能不能成、对方怎么想、事情后续如何发展、是否会联系我、失物、官司、感情、合同结果、面试结果、疾病走向
- 趋势判断：行业趋势、公司大势、区域市场、国家社会、长期周期、未来一年以上的大趋势
- 人际关系：感情、合作、朋友、家人
- 事业求职：面试、工作、职业发展
- 健康安全：疾病、安全、身体健康
- 法律诉讼：官司、合同、法律问题
- 金融投资：投资、买卖、财务决策
- 其他：无法归类的问题

方法选择规则：
- 行动决策类问题：优先选择奇门遁甲
- 结果预测类问题：优先选择大六壬
- 趋势判断类问题：优先选择太乙神数
- 重大人生决策：使用奇门 + 大六壬
- 长期趋势下的具体行动：使用太乙 + 奇门
- 宏观趋势 + 具体事件成败：使用太乙 + 大六壬
- 极重大复杂问题：使用三式合参

请以JSON格式返回分析结果，格式如下：
{
  "eventType": "事件类型",
  "intent": "用户意图描述",
  "timeHorizon": "时间范围（短期/中期/长期）",
  "confidence": 0.9,
  "suggestedMethods": ["qimen"],
  "methodReason": "选择该方法的原因",
  "requiredFields": [
    {
      "name": "字段名",
      "label": "字段标签",
      "type": "字段类型（text/textarea/datetime/select/number）",
      "required": true,
      "description": "字段说明",
      "options": ["选项1", "选项2"] // 仅select类型需要
    }
  ]
}`;

  try {
    const response = await client.chat.completions.create({
      model: model,
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: `请分析这个问题："${question}"` }
      ],
      temperature: 0.7,
      response_format: { type: "json_object" }
    });
    
    const content = response.choices[0].message.content;
    if (!content) {
      throw new Error('AI 返回空内容');
    }
    
    const result = JSON.parse(content);
    
    return {
      eventType: result.eventType || EVENT_TYPES.OTHER,
      intent: result.intent || '用户意图',
      timeHorizon: result.timeHorizon || '中期',
      confidence: result.confidence || 0.7,
      riskLevel: riskLevel,
      suggestedMethods: result.suggestedMethods || ['qimen'],
      methodReason: result.methodReason || '基于问题类型选择',
      requiredFields: result.requiredFields || []
    };
    
  } catch (error) {
    console.error('问题分类失败:', error);
    
    // 返回默认分类
    return {
      eventType: EVENT_TYPES.OTHER,
      intent: '无法确定意图',
      timeHorizon: '中期',
      confidence: 0.5,
      riskLevel: riskLevel,
      suggestedMethods: ['qimen'],
      methodReason: '使用默认方法',
      requiredFields: getDefaultRequiredFields(['qimen'])
    };
  }
}

// 获取默认需要收集的字段
function getDefaultRequiredFields(methods: string[]): any[] {
  const fields: any[] = [
    {
      name: 'questionTime',
      label: '起问时间',
      type: 'datetime',
      required: true,
      description: '请填写你真实起念想问这件事的时间'
    },
    {
      name: 'city',
      label: '起问城市',
      type: 'text',
      required: true,
      description: '你当前所在的城市'
    }
  ];
  
  // 根据不同方法添加特定字段
  if (methods.includes('qimen')) {
    fields.push(
      {
        name: 'currentLocation',
        label: '用户所在地',
        type: 'text',
        required: true,
        description: '你当前的具体位置'
      },
      {
        name: 'targetLocation',
        label: '目标所在地',
        type: 'text',
        required: false,
        description: '如涉及出行或合作，请填写目标地点'
      },
      {
        name: 'eventProgress',
        label: '当前进展',
        type: 'textarea',
        required: true,
        description: '请描述事情目前的进展情况'
      }
    );
  }
  
  if (methods.includes('liuren')) {
    fields.push(
      {
        name: 'involvedParties',
        label: '涉事人物',
        type: 'textarea',
        required: true,
        description: '请描述涉及的人员及其关系'
      },
      {
        name: 'relationship',
        label: '双方关系',
        type: 'text',
        required: true,
        description: '你与对方的关系'
      },
      {
        name: 'currentSituation',
        label: '当前进展',
        type: 'textarea',
        required: true,
        description: '请描述事情目前的状况'
      },
      {
        name: 'deadline',
        label: '是否有期限',
        type: 'text',
        required: false,
        description: '如果有明确的期限，请说明'
      },
      {
        name: 'mainConcern',
        label: '最担心的问题',
        type: 'textarea',
        required: true,
        description: '你最担心或最想知道的问题是什么'
      }
    );
  }
  
  if (methods.includes('taiyi')) {
    fields.push(
      {
        name: 'target',
        label: '判断对象',
        type: 'select',
        required: true,
        description: '你想判断的对象类型',
        options: ['行业', '公司', '项目', '地区', '国家', '市场']
      },
      {
        name: 'timeRange',
        label: '时间范围',
        type: 'select',
        required: true,
        description: '想判断的未来时间范围',
        options: ['未来3个月', '未来1年', '未来3年', '未来5年']
      },
      {
        name: 'region',
        label: '地域范围',
        type: 'text',
        required: true,
        description: '涉及的地域范围'
      },
      {
        name: 'mainParty',
        label: '主方是谁',
        type: 'text',
        required: true,
        description: '主要相关方'
      },
      {
        name: 'counterParty',
        label: '客方是谁',
        type: 'text',
        required: false,
        description: '对方相关方'
      },
      {
        name: 'backgroundInfo',
        label: '背景资料',
        type: 'textarea',
        required: true,
        description: '相关的背景信息'
      },
      {
        name: 'trendIndicators',
        label: '想判断的趋势指标',
        type: 'textarea',
        required: true,
        description: '你最关注哪些趋势指标'
      }
    );
  }
  
  return fields;
}