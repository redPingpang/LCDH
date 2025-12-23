
import { ProcessNode, NodeType, TriggerType, BusinessScenario, ParameterConfig, ComponentDefinition, CustomerContext } from './types';

export const MOCK_INTERFACES = [
    { 
        id: 'api_001', 
        name: '查询账户冻结状态', 
        url: '/api/v1/account/status', 
        method: 'GET', 
        inputs: [{name:'userId', type:'String', required: true, description: '用户ID'}], 
        outputs: [{name:'isFrozen', type:'Boolean', description: '是否冻结'}] 
    },
    { 
        id: 'api_002', 
        name: '校验会员开通时长', 
        url: '/api/v1/vip/duration', 
        method: 'POST', 
        inputs: [{name:'phone', type:'String', required: true, description: '手机号'}], 
        outputs: [{name:'days', type:'Number', description: '开通天数'}] 
    },
    { 
        id: 'api_003', 
        name: '查询优惠券使用记录', 
        url: '/api/v1/coupon/usage', 
        method: 'GET', 
        inputs: [{name:'orderId', type:'String', required: true, description: '订单号'}], 
        outputs: [{name:'amount', type:'Number', description: '已用金额'}] 
    },
    {
        id: 'api_refund_calc',
        name: '获取退款核算详情',
        url: '/api/v1/vip/refund/calculate',
        method: 'POST',
        inputs: [{name: 'orderId', type: 'String', required: true}],
        outputs: [
            {name: 'fee_paid', type: 'Number', description: '实付金额'},
            {name: 'voucher_used', type: 'Number', description: '已用券金额'},
            {name: 'refund_amt', type: 'Number', description: '应退金额'},
            {name: 'history_list', type: 'Array', description: '使用明细列表'}
        ]
    },
    {
        id: 'api_transfer_limit',
        name: '获取账户限额配置',
        url: '/api/v1/account/limits',
        method: 'GET',
        inputs: [{name: 'cardNo', type: 'String', required: true}],
        outputs: [
            {name: 'limit_non_counter', type: 'Object', description: '非柜面限额'},
            {name: 'limit_electronic', type: 'Object', description: '电子渠道限额'},
            {name: 'limit_sms', type: 'Object', description: '短信限额'},
            {name: 'limit_face', type: 'Object', description: '人脸识别限额'},
            {name: 'limit_usb', type: 'Object', description: 'UKey限额'},
            {name: 'status_ic', type: 'String', description: 'IC卡状态'}
        ]
    }
];

export const MOCK_BUSINESS_PAGES = [
    { id: 'page_trans_query', title: '交易明细查询', url: '/biz/transaction/list' },
    { id: 'page_order_detail', title: '订单详情管理', url: '/biz/order/detail' },
    { id: 'page_cust_profile', title: '客户全景视图', url: '/biz/customer/profile' },
    { id: 'page_refund_audit', title: '退款审批工作台', url: '/biz/refund/audit' },
    { id: 'page_card_manage', title: '卡片状态管理', url: '/biz/card/management' }
];

export const MOCK_WORK_ORDERS = [
    { id: 'wo_loss', title: '信用卡挂失补卡工单', url: '/wo/create?type=loss' },
    { id: 'wo_risk', title: '交易争议/伪卡风险上报', url: '/wo/create?type=risk' },
    { id: 'wo_urgent', title: '加急制卡申请单', url: '/wo/create?type=urgent' },
    { id: 'wo_refund', title: '会员退款审批单', url: '/wo/create?type=refund' },
    { id: 'wo_complaint', title: '客户投诉处理工单', url: '/wo/create?type=complaint' }
];

export const PRESET_INTENTS = [
    '会员退款', '信用卡挂失', '资料修改', '查询限额', '生活缴费', 
    '账单查询', '分期办理', '积分兑换', '人工服务', '密码重置',
    '挂失补卡', '额度调整', '活动咨询', '投诉建议'
];

export const MOCK_CUSTOMERS: Partial<CustomerContext>[] = [
    {
        name: '王美玲',
        phone: '138****8888',
        level: 'SVIP 3',
        isFrozen: false,
        daysOpen: 3,
        hasUsedCoupons: false,
        couponValue: 12,
        identityVerified: false,
        cardStatus: 'Normal',
        email: 'wang_ml@163.com',
        address: '上海市浦东新区张江...',
        paymentRegion: 'Beijing',
        targetApp: '12306'
    },
    {
        name: '李强',
        phone: '150****1234',
        level: '普通会员',
        isFrozen: true,
        daysOpen: 20,
        hasUsedCoupons: true,
        couponValue: 6,
        identityVerified: true,
        cardStatus: 'Frozen',
        email: 'li_qiang_88@gmail.com',
        address: '北京市朝阳区...',
        paymentRegion: 'Qingdao',
        targetApp: 'Luckin'
    },
    {
        name: '张伟',
        phone: '139****9876',
        level: 'SVIP 1',
        isFrozen: false,
        daysOpen: 8,
        hasUsedCoupons: true,
        couponValue: 75, // > 72 (Scenario check)
        identityVerified: false,
        cardStatus: 'Lost',
        email: 'zhang_wei@qq.com',
        address: '深圳市南山区...',
        paymentRegion: 'Henan',
        targetApp: 'Taobao'
    },
    {
        name: '陈静',
        phone: '186****5555',
        level: 'SVIP 2',
        isFrozen: false,
        daysOpen: 1,
        hasUsedCoupons: false,
        couponValue: 0,
        identityVerified: true,
        cardStatus: 'Normal',
        email: 'chen_jing@outlook.com',
        address: '广州市天河区...',
        paymentRegion: 'Shandong',
        targetApp: 'Vipshop'
    }
];

export const INITIAL_COMPONENTS: ComponentDefinition[] = [
    { 
        id: 'comp_1', 
        name: '退款核算表', 
        key: 'REFUND_CALC_TABLE', 
        description: '展示会员费、已用券金额及预计退款金额的计算明细表',
        style: 'REFUND_CALC_STYLE',
        properties: [
            { name: 'membershipFee', type: 'Number', description: '会员实付费用', requiredByStyle: true },
            { name: 'usedVouchers', type: 'Number', description: '已使用优惠券总额', requiredByStyle: true },
            { name: 'estimatedRefund', type: 'Number', description: '计算后的预计退款', requiredByStyle: true },
            { name: 'usageHistory', type: 'Array', description: '具体的券使用记录列表', requiredByStyle: true }
        ],
        dataSource: {
            apiId: 'api_refund_calc',
            fieldMapping: {
                'membershipFee': 'fee_paid',
                'usedVouchers': 'voucher_used',
                'estimatedRefund': 'refund_amt',
                'usageHistory': 'history_list'
            }
        },
        previewData: `{
  "membershipFee": 62.00,
  "usedVouchers": 12.00,
  "estimatedRefund": 50.00,
  "usageHistory": [
    { "id": "V001", "name": "62VIP回本券-5月", "amount": 6.00, "date": "2024-05-02" },
    { "id": "V002", "name": "62VIP回本券-6月", "amount": 6.00, "date": "2024-06-05" }
  ]
}`
    },
    { 
        id: 'comp_2', 
        name: '限额查询表', 
        key: 'TRANSFER_LIMIT_TABLE', 
        description: '展示各类渠道（非柜面、电子、短信等）的转账限额详情列表',
        style: 'TRANSFER_LIMIT_STYLE',
        properties: [
            { name: 'nonCounter', type: 'Object', description: '非柜面渠道对象', requiredByStyle: true },
            { name: 'electronic', type: 'Object', description: '电子渠道对象', requiredByStyle: true },
            { name: 'sms', type: 'Object', description: '短信渠道对象', requiredByStyle: true },
            { name: 'face', type: 'Object', description: '人脸识别对象', requiredByStyle: true },
            { name: 'usbKey', type: 'Object', description: 'USB Key对象', requiredByStyle: true },
            { name: 'icCard', type: 'String', description: 'IC卡开通状态', requiredByStyle: true }
        ],
        dataSource: {
            apiId: 'api_transfer_limit',
            fieldMapping: {
                'nonCounter': 'limit_non_counter',
                'electronic': 'limit_electronic',
                'sms': 'limit_sms',
                'face': 'limit_face',
                'usbKey': 'limit_usb',
                'icCard': 'status_ic'
            }
        },
        previewData: `{
  "nonCounter": { "single": 1000000, "daily": 1000000, "remaining": 500000 },
  "electronic": { "single": 1000000, "daily": 1000000, "remaining": 800000 },
  "sms": { "single": 50000, "daily": 50000, "remaining": 20000 },
  "face": { "single": 500000, "daily": 500000, "remaining": 0 },
  "icCard": "未开通",
  "usbKey": { "single": 500000, "daily": 500000, "remaining": 500000 }
}`
    },
];

// Shared Node Data (formerly PDF_BASED_NODES in Admin)
export const SHARED_NODES: ProcessNode[] = [
  {
    id: 'node_1',
    title: '尝试挽留客户',
    description: '识别退款意图，发送权益说明尝试挽留',
    type: NodeType.INTERACTION,
    // Removed redundant INTENT trigger. The scenario start implies this node runs first.
    triggers: [], 
    scripts: [
      { id: 's1', label: '价值挽留', content: '云闪付APP 62会员是面向高端用户推出的回馈服务，您每个月可领6元回本券，一年可领72元回本券，回本券的价值已经能完全覆盖62VIP的开通费用，建议您保留62VIP会员身份，继续体验我们的超值服务吧！' }
    ],
    knowledge: [{ id: 'k1', title: '62会员权益说明书', url: '#' }],
    mockIntents: [
        { label: '客户接受挽留', value: '听起来不错，那我再用用看吧，不退了。', action: 'next' },
        { label: '不接受挽留', value: '还是不太想用，麻烦帮我退了吧。', action: 'next' }
    ]
  },
  {
    id: 'node_2',
    title: '客户意愿确认',
    description: '确认客户是否接受挽留',
    type: NodeType.INTERACTION,
    triggers: [{ type: TriggerType.INTENT, value: '客户接受挽留' }],
    branches: [
        {
            id: 'b_retention_success',
            condition: { type: 'INTENT', value: '客户接受挽留', operator: '=' },
            targetNodeId: 'node_7'
        }
    ],
    scripts: [
      { id: 's2_1', label: '接受挽留', content: '好的，很高兴您继续使用我们的服务。', condition: { type: 'INTENT', value: '客户接受挽留', operator: '=' } },
      { id: 's2_2', label: '坚持退款', content: '麻烦您提供您开通会员需要退款的云闪付注册手机号。', condition: { type: 'INTENT', value: '不接受挽留', operator: '=' } }
    ],
    knowledge: [],
    mockIntents: [
        { label: '客户接受挽留', value: '好的，那我再用用看，不退了。', action: 'next' },
        { label: '坚持退款', value: '不用了，还是帮我退了吧。手机号是 13812345678', action: 'next' }
    ]
  },
  {
    id: 'node_3',
    title: '规则校验：时效与状态',
    description: '校验7天无理由退款及账户状态',
    type: NodeType.SYSTEM_CHECK,
    triggers: [
      { 
        type: TriggerType.SYSTEM, 
        value: 'check_duration',
        systemConfig: {
            actionType: 'API',
            mode: 'template',
            interfaceId: 'api_002',
            interfaceName: '校验会员开通时长',
            url: '/api/v1/vip/duration',
            method: 'POST',
            inputs: [{name:'phone', type:'String', required: true, description: '手机号'}],
            outputs: [{name:'days', type:'Number', description: '开通天数'}]
        }
      },
      { 
        type: TriggerType.SYSTEM, 
        value: 'check_frozen',
        systemConfig: {
            actionType: 'API',
            mode: 'template',
            interfaceId: 'api_001',
            interfaceName: '查询账户冻结状态',
            url: '/api/v1/account/status',
            method: 'GET',
            inputs: [{name:'userId', type:'String', required: true, description: '用户ID'}],
            outputs: [{name:'isFrozen', type:'Boolean', description: '是否冻结'}]
        } 
      }
    ],
    scripts: [
      { 
        id: 's3_1', 
        label: '超过7天拒绝', 
        content: '您好，协议规定购买会员超过7天无法办理退款的哦~',
        condition: { type: 'VARIABLE', variableId: 'daysOpen', operator: '>', value: '7' }
      },
      { 
        id: 's3_2', 
        label: '黄名单/冻结', 
        content: '经系统核实，您的账户状态异常，暂时无法办理退款业务。',
        condition: { type: 'VARIABLE', variableId: 'isFrozen', operator: '=', value: 'true' }
      }
    ],
    knowledge: [{ id: 'k2', title: '会员退款管理规定', url: '#' }],
    branches: [
      {
        id: 'b1',
        condition: { type: 'VARIABLE', variableId: 'daysOpen', operator: '>', value: '7' },
        targetNodeId: 'node_7'
      },
      {
        id: 'b2',
        condition: { type: 'VARIABLE', variableId: 'isFrozen', operator: '=', value: 'true' },
        targetNodeId: 'node_7'
      }
    ]
  },
  {
    id: 'node_4',
    title: '订单类型分流',
    description: '判断是在线支付还是券码兑换',
    type: NodeType.SYSTEM_CHECK,
    triggers: [
        { 
            type: TriggerType.SYSTEM, 
            value: 'check_order_type',
            systemConfig: {
                actionType: 'PAGE_QUERY',
                mode: 'custom',
                interfaceName: '查询订单详情页',
                url: '/api/v1/order/type',
                method: 'GET',
                inputs: [{name: 'orderId', type: 'String', required: true, description: '订单编号'}],
                outputs: [{name: 'type', type: 'String', description: 'ONLINE or GIFT'}],
                guideContent: '请核实订单支付类型',
                businessPages: ['page_order_detail']
            }
        }
    ],
    scripts: [],
    knowledge: []
  },
  {
    id: 'node_5',
    title: '券码/赠送单处理',
    description: '引导登记信息，线下处理',
    type: NodeType.INTERACTION,
    triggers: [{ type: TriggerType.SYSTEM, value: 'type_gift_card' }],
    scripts: [
      { id: 's5_1', label: '登记引导', content: '您好，为了更好地处理您的问题，我们需要记录您的信息帮您转递对应单位核实，后续不排除会有相关单位直接与您联系反馈，您看可以吗？' },
      { id: 's5_2', label: '时效告知', content: '已为您进行登记，后台处理时限一般是五个工作日，若在第五个工作日还未有处理结果，会以短信形式阶段性反馈。' }
    ],
    knowledge: [],
    mockIntents: [
      { label: '同意登记', value: '好的，那就麻烦帮我登记一下吧。', action: 'next' },
      { label: '拒绝登记', value: '太麻烦了，我不想登记，没有别的办法吗？', action: 'finish' }
    ]
  },
  {
    id: 'node_6',
    title: '权益核算 (在线支付)',
    description: '核算回本券使用情况，计算退款金额',
    type: NodeType.SYSTEM_CHECK,
    resultComponent: 'REFUND_CALC_TABLE',
    triggers: [
        { 
            type: TriggerType.SYSTEM, 
            value: 'calc_refund_amount',
            systemConfig: {
                actionType: 'API',
                mode: 'template',
                interfaceId: 'api_003',
                interfaceName: '查询优惠券使用记录',
                url: '/api/v1/coupon/usage',
                method: 'GET',
                inputs: [{name:'orderId', type:'String', required: true, description: '订单号'}],
                outputs: [{name:'amount', type:'Number', description: '已用金额'}]
            }
        }
    ],
    scripts: [
      { 
          id: 's6_1', 
          label: '未使用权益(全额)', 
          content: '好的，已为您申请全额退款。一般情况下，退款到账时间为1-2个工作日。',
          condition: { type: 'VARIABLE', variableId: 'hasUsedCoupons', operator: '=', value: 'false' }
      },
      { 
          id: 's6_2', 
          label: '引导删券', 
          content: '麻烦您先删除已经领取的票券，删除后告知一下，这边进行核实。路径：我的-奖励-我的票券-左滑删除。',
          condition: { type: 'VARIABLE', variableId: 'hasUsedCoupons', operator: '=', value: 'false' }
      },
      { 
          id: 's6_3', 
          label: '部分退款确认', 
          content: '经核实您之前已使用过回本券，退款时将扣除已使用金额，实际退款金额为{amount}元，您看可以吗？',
          condition: { type: 'VARIABLE', variableId: 'hasUsedCoupons', operator: '=', value: 'true' }
      },
      { 
          id: 's6_4', 
          label: '权益>支付(拒退)', 
          content: '抱歉，由于您使用的权益金额已超过支付金额，无法为您办理退款，请您谅解。',
          condition: { type: 'VARIABLE', variableId: 'couponValue', operator: '>', value: '72' } 
      }
    ],
    knowledge: [],
    mockIntents: [
       { label: '确认退款金额', value: '好的，可以，退吧。', action: 'next' },
       { label: '已删除票券', value: '我已经删除了，你再看看。', action: 'next' }
    ]
  },
  {
    id: 'node_7',
    title: '最终处理与结单',
    description: '提交退款申请或升级投诉',
    type: NodeType.INTERACTION,
    triggers: [{ type: TriggerType.MANUAL, value: 'finalize' }],
    scripts: [
      { id: 's7_1', label: '升级投诉安抚', content: '这边尝试为您进行全额退款申请（特批），退款到账时间为1-2个工作日，请您后续关注。' },
      { id: 's7_2', label: '挽留成功结单', content: '好的，很高兴您继续使用我们的服务。' }
    ],
    knowledge: []
  }
];

export const CREDIT_CARD_LOSS_NODES: ProcessNode[] = [
  {
    id: 'cc_node_1',
    title: '身份验证',
    description: '核实来电客户身份信息',
    type: NodeType.INTERACTION,
    // Removed redundant INTENT trigger.
    triggers: [], 
    scripts: [
      { id: 's1', label: '身份核对', content: '为了保障您的账户安全，请告诉我您的全名和身份证后四位。' }
    ],
    knowledge: [],
    mockIntents: [
        { label: '提供信息', value: '我是李明，身份证后四位是 1234', action: 'next' }
    ]
  },
  {
    id: 'cc_node_2',
    title: '查询名下信用卡',
    description: '系统自动查询客户名下所有有效信用卡',
    type: NodeType.SYSTEM_CHECK,
    triggers: [
      {
        type: TriggerType.SYSTEM,
        value: 'query_cards',
        systemConfig: {
            actionType: 'PAGE_QUERY',
            mode: 'custom',
            url: '/api/v1/cards/list',
            method: 'GET',
            guideContent: '1. 请打开【卡片状态管理】确认卡片状态。\n2. 如需核对卡号，请辅助打开【交易明细查询】。',
            inputs: [{name:'userId', type:'String'}],
            outputs: [{name:'cards', type:'Array'}],
            businessPages: ['page_card_manage', 'page_trans_query']
        }
      }
    ],
    scripts: [
      { id: 's2_1', label: '确认卡片', content: '查询到您名下有一张尾号 8888 的白金卡和一张尾号 6666 的普卡，请问是哪一张丢失了？' }
    ],
    knowledge: [],
    mockIntents: [
        { label: '尾号8888', value: '是尾号 8888 那张。', action: 'next' }
    ]
  },
  {
    id: 'cc_node_3',
    title: '挂失确认',
    description: '确认挂失并冻结卡片',
    type: NodeType.INTERACTION,
    triggers: [{ type: TriggerType.INTENT, value: '客户确认挂失' }],
    scripts: [
      { id: 's3_1', label: '挂失提示', content: '挂失后该卡将立即无法使用，且挂失操作不可撤销，补卡费 50 元将从新卡中扣除，确认挂失吗？' }
    ],
    knowledge: [{ id: 'k_cc_1', title: '信用卡挂失收费标准', url: '#' }],
    mockIntents: [
        { label: '确认挂失', value: '确认，赶紧挂失吧。', action: 'next' }
    ]
  },
  {
    id: 'cc_node_4',
    title: '执行挂失',
    description: '调用核心系统进行封锁',
    type: NodeType.SYSTEM_CHECK,
    triggers: [
        {
            type: TriggerType.SYSTEM,
            value: 'recommend_wo',
            systemConfig: {
                actionType: 'WORK_ORDER',
                mode: 'custom',
                guideContent: '挂失成功后，请填写补卡工单；如有风险交易，请填写风险上报单。',
                workOrderIds: ['wo_loss', 'wo_risk']
            }
        }
    ],
    scripts: [
        { id: 's4_1', label: '挂失成功', content: '已为您成功挂失。新卡将在 3 个工作日内寄出，请留意查收。' }
    ],
    knowledge: []
  }
];

export const MODIFY_PROFILE_NODES: ProcessNode[] = [
    {
        id: 'mp_node_1',
        title: '身份核身',
        description: '系统强制核身，确保账户安全',
        type: NodeType.INTERACTION,
        // Removed redundant INTENT trigger.
        triggers: [],
        scripts: [
            { id: 's_mp_1', label: '核身话术', content: '先生/女生，为了确保是您本人操作，系统需要额外核实几个信息，确保账户安全。\n1. 请验证您的6位交易密码。\n2. 请核对一位紧急联系人的姓名。\n3. 请核对您信用卡的开户行信息。' }
        ],
        knowledge: [],
        mockIntents: [
            { label: '核身通过', value: '密码验证通过，联系人是张三，开户行是浦东分行。', action: 'next' },
            { label: '核身失败', value: '我好像忘记密码了...', action: 'jump', targetNodeId: 'mp_node_fail' }
        ]
    },
    {
        id: 'mp_node_2',
        title: '信息核对与引导',
        description: '核对基本信息并引导进入修改流程',
        type: NodeType.INTERACTION,
        triggers: [{ type: TriggerType.MANUAL, value: 'check_pass' }],
        scripts: [
            { id: 's_mp_2', label: '核身成功引导', content: '信息核对成功，请您稍等，接下来为您查询信用卡基本信息。' },
            { id: 's_mp_3', label: '查询结果反馈', content: '查询到您当前的信用卡邮寄方式为【电子账单】，邮箱地址为【zhang**@163.com】。请问需要修改吗？' }
        ],
        knowledge: [],
        mockIntents: [
            { label: '修改邮箱', value: '我想修改邮箱地址。', action: 'next' },
            { label: '不修改', value: '邮箱没问题，不用改。', action: 'jump', targetNodeId: 'mp_node_4' }
        ]
    },
    {
        id: 'mp_node_3',
        title: '修改邮寄/邮箱',
        description: '调用接口更新客户邮箱信息',
        type: NodeType.SYSTEM_CHECK,
        triggers: [
            {
                type: TriggerType.SYSTEM,
                value: 'update_email',
                systemConfig: {
                    actionType: 'API',
                    mode: 'custom',
                    url: '/api/v1/customer/email',
                    method: 'PUT',
                    inputs: [{name: 'email', type: 'String'}],
                    outputs: [{name: 'status', type: 'Boolean'}]
                }
            }
        ],
        scripts: [
            { id: 's_mp_4_ok', label: '修改成功', content: '先生/女士，您的信用卡邮寄方式已成功修改，邮箱已更新。后续账单将发送至新邮箱，请您注意查收。' },
            { id: 's_mp_4_fail', label: '修改失败', content: '非常抱歉，目前系统显示修改未能成功。已记录您的新信息提交后台人工处理，我们会在1-2个工作日内完成更新并短信通知您。' }
        ],
        knowledge: [],
        mockIntents: [
            { label: '继续', value: '好的，明白了。', action: 'next' }
        ]
    },
    {
        id: 'mp_node_4',
        title: '确认及修改地址',
        description: '核对邮寄地址信息',
        type: NodeType.INTERACTION,
        triggers: [{ type: TriggerType.MANUAL, value: 'check_address' }],
        scripts: [
            { id: 's_mp_5', label: '地址确认', content: '系统显示您当前的信用卡预留邮寄地址是：【上海市浦东新区含笑路36号...】。请问这个地址是否需要更新呢？' }
        ],
        knowledge: [],
        mockIntents: [
            { label: '修改地址', value: '地址搬了，需要更新一下。', action: 'next' },
            { label: '不需要', value: '地址是对的，不需要改。', action: 'jump', targetNodeId: 'mp_node_6' }
        ]
    },
    {
        id: 'mp_node_5',
        title: '修改地址信息',
        description: '调用接口更新客户地址信息',
        type: NodeType.SYSTEM_CHECK,
        triggers: [
            {
                type: TriggerType.SYSTEM,
                value: 'update_address',
                systemConfig: {
                    actionType: 'API',
                    mode: 'custom',
                    url: '/api/v1/customer/address',
                    method: 'PUT',
                    inputs: [{name: 'address', type: 'String'}],
                    outputs: [{name: 'status', type: 'Boolean'}]
                }
            }
        ],
        scripts: [
            { id: 's_mp_6_ok', label: '修改成功', content: '您的信用卡预留地址已成功更新！新地址将在后续卡片邮寄时生效。稍后您会收到一条短信确认通知。' },
            { id: 's_mp_6_fail', label: '修改失败', content: '先生/女士，由于系统原因地址修改失败。建议您稍后通过手机银行重新提交，或我这边记录后安排专人跟进处理。' }
        ],
        knowledge: []
    },
    {
        id: 'mp_node_6',
        title: '结束服务',
        description: '结束流程',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [
            { id: 's_mp_end', label: '结束语', content: '好的，请问还有其他业务需要办理吗？' }
        ],
        knowledge: []
    },
    {
        id: 'mp_node_fail',
        title: '核身失败',
        description: '核身不通过的处理',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [
            { id: 's_mp_fail', label: '拒绝办理', content: '先生/女士，很抱歉，您提供的资料与系统记录不符。为了保障您的账户安全，建议您携带本人有效身份证件前往网点或通过手机银行APP进行修改。' }
        ],
        knowledge: []
    }
];

export const TRANSFER_LIMIT_NODES: ProcessNode[] = [
    {
        id: 'tl_node_1',
        title: '意图识别',
        description: '确认客户需要查询转账限额',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [{id: 's1', label: '确认意图', content: '您好，是需要查询转账限额吗？'}],
        knowledge: [],
        mockIntents: [{label: '是的', value: '对，我想查下我的转账限额', action: 'next'}]
    },
    {
        id: 'tl_node_2',
        title: '转账限额查询',
        description: '调用核心系统查询用户当前各类转账限额设置',
        type: NodeType.SYSTEM_CHECK,
        resultComponent: 'TRANSFER_LIMIT_TABLE',
        triggers: [
            {
                type: TriggerType.SYSTEM,
                value: 'query_limits',
                systemConfig: {
                    actionType: 'API',
                    mode: 'template',
                    interfaceName: '查询转账限额',
                    url: '/api/v1/limits/query',
                    method: 'GET',
                    inputs: [{name: 'cardNo', type: 'String'}],
                    outputs: [{name: 'limits', type: 'Object'}]
                }
            }
        ],
        scripts: [
            {id: 's2_1', label: '查询结果反馈', content: '为您查询到目前的非柜面支付日累计限额为 100万元，今日剩余额度 50万元。'},
            {id: 's2_2', label: '提额引导', content: '如果您觉得额度不够，可以通过人脸识别认证进行临时提额。'}
        ],
        knowledge: [{id: 'k1', title: '转账限额调整说明', url: '#'}]
    },
    {
        id: 'tl_node_3',
        title: '服务结束',
        description: '结束服务',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [{id: 's3', label: '结束语', content: '请问还有其他问题需要帮您查询吗？'}],
        knowledge: []
    }
];

export const LIVING_EXPENSE_NODES: ProcessNode[] = [
    {
        id: 'le_node_1',
        title: '报错信息诊断',
        description: '根据客户提供的报错信息或代码进行分流',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [
            { id: 's_le_1', label: '询问报错', content: '您好，麻烦您提供一下无法缴费时，手机上提示的具体报错信息或代码，我这边为您判断一下。' }
        ],
        knowledge: [{ id: 'k_risk', title: '客户咨询交易风险受限或拦截报错流程', url: '#' }],
        mockIntents: [
            { label: '风险/安全提示', value: '提示说交易有风险，被拦截了。', action: 'jump', targetNodeId: 'le_node_risk' },
            { label: '报错 1204094', value: '报错代码是 1204094', action: 'jump', targetNodeId: 'le_node_freq' },
            { label: '报错 2020003 (限额)', value: '提示交易金额或笔数超限，让咨询95516 (2020003)', action: 'jump', targetNodeId: 'le_node_limit' },
            { label: '特定APP/商户问题', value: '我在商户APP里支付找不到云闪付，或者提示身份不符。', action: 'jump', targetNodeId: 'le_node_apps' },
            { label: '系统维护 (888...11)', value: '提示交易被冲正，商户号是 888110049000011', action: 'jump', targetNodeId: 'le_node_maint' }
        ]
    },
    {
        id: 'le_node_risk',
        title: '风险类报错',
        description: '触发风控拦截',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [
            { id: 's_le_risk', label: '风控解释', content: '您好，系统监测到您的交易存在风险，为了保障资金安全暂时拦截了该笔交易。建议您更换其他渠道缴费，或稍后再试。' }
        ],
        knowledge: []
    },
    {
        id: 'le_node_freq',
        title: '高频请求 (1204094)',
        description: '短时间内多次发起同一账单缴费',
        type: NodeType.INTERACTION,
        triggers: [],
        scripts: [
            { id: 's_le_freq', label: '高频解释', content: '您好，这类报错一般是因为短时间内多次对同一账单发起缴费导致的。建议您稍后重试，或者更换时间段再尝试。' }
        ],
        knowledge: []
    },
    {
        id: 'le_node_limit',
        title: '限额规则判断',
        description: '根据地区判断具体的限额规则 (2020003)',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        branches: [
            { id: 'b_qd', condition: { type: 'VARIABLE', variableId: 'paymentRegion', operator: '=', value: 'Qingdao' }, targetNodeId: 'le_node_limit_qd' },
            { id: 'b_hn', condition: { type: 'VARIABLE', variableId: 'paymentRegion', operator: '=', value: 'Henan' }, targetNodeId: 'le_node_limit_hn' },
            { id: 'b_bj', condition: { type: 'VARIABLE', variableId: 'paymentRegion', operator: '=', value: 'Beijing' }, targetNodeId: 'le_node_limit_bj' },
            { id: 'b_sd', condition: { type: 'VARIABLE', variableId: 'paymentRegion', operator: '=', value: 'Shandong' }, targetNodeId: 'le_node_limit_sd' },
            { id: 'b_other', condition: { type: 'VARIABLE', variableId: 'paymentRegion', operator: '=', value: 'Other' }, targetNodeId: 'le_node_limit_other' }
        ],
        scripts: [
            { id: 's_le_limit_check', label: '确认地区', content: '请问您是在哪个地区进行的缴费？不同地区的电力公司有不同的缴费频次限制。' }
        ]
    },
    {
        id: 'le_node_limit_qd',
        title: '青岛电力限额',
        description: '单卡单月限3笔',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_qd', label: '青岛限额', content: '您好，根据反诈要求，青岛电力缴费限制同一银行卡每月最多缴纳3笔。超过3笔会报错，建议您更换其他银行卡或渠道缴费。' }
        ],
        mockIntents: [{ label: '不接受/要投诉', value: '怎么这么麻烦，我要投诉！', action: 'jump', targetNodeId: 'le_node_complaint' }]
    },
    {
        id: 'le_node_limit_hn',
        title: '河南电力限额',
        description: '单用户单日限2笔',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_hn', label: '河南限额', content: '您好，自6月11日起，为了防范风险，河南电力缴费调整为单个云闪付用户单日限缴2笔。如已超限，请您明天再试或更换渠道。' }
        ],
        mockIntents: [{ label: '不接受/要投诉', value: '我有急用，不能通融吗？', action: 'jump', targetNodeId: 'le_node_complaint' }]
    },
    {
        id: 'le_node_limit_bj',
        title: '北京电力限额',
        description: '单日限3笔',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_bj', label: '北京限额', content: '您好，北京电力缴费单日限额3笔。如您今日已达到上限，请次日再试。这是为了防范洗钱和欺诈风险，感谢您的理解。' }
        ],
        mockIntents: [{ label: '不接受/要投诉', value: '我有好几套房要交，限制这个干嘛！', action: 'jump', targetNodeId: 'le_node_complaint' }]
    },
    {
        id: 'le_node_limit_sd',
        title: '山东电力限额',
        description: '单户号每月限5笔',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_sd', label: '山东限额', content: '您好，山东电力限制每个缴费户号每月最多缴费5笔。如需继续缴费，建议您下个月再试或使用“网上国网”小程序。' }
        ],
        mockIntents: [{ label: '不接受/要投诉', value: '太不方便了！', action: 'jump', targetNodeId: 'le_node_complaint' }]
    },
    {
        id: 'le_node_limit_other',
        title: '通用/其他限额',
        description: '月度限次通用解释',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_other', label: '通用限额', content: '您好，为了资金安全，系统对该缴费场景设置了当月频次上限。建议您下个月再试。' }
        ],
        mockIntents: [{ label: '不接受/要投诉', value: '我要投诉你们限制我交易！', action: 'jump', targetNodeId: 'le_node_complaint' }]
    },
    {
        id: 'le_node_complaint',
        title: '限额投诉处理',
        description: '安抚并判断是否参加活动',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_comp_1', label: '活动询问', content: '非常抱歉给您带来不便。请问您是在参加什么立减活动或使用优惠券吗？' }
        ],
        mockIntents: [
            { label: '参加活动', value: '对，我要用那个满减券。', action: 'next' }, // Logic implies next step checks activity
            { label: '无活动', value: '没有，就是正常缴费。', action: 'jump', targetNodeId: 'le_node_ticket' }
        ]
    },
    {
        id: 'le_node_apps',
        title: 'APP/商户特定问题',
        description: '处理特定APP的支付问题',
        type: NodeType.INTERACTION,
        triggers: [],
        branches: [
            { id: 'b_12306', condition: { type: 'VARIABLE', variableId: 'targetApp', operator: '=', value: '12306' }, targetNodeId: 'le_app_12306' },
            { id: 'b_luckin', condition: { type: 'VARIABLE', variableId: 'targetApp', operator: '=', value: 'Luckin' }, targetNodeId: 'le_app_luckin' },
            { id: 'b_taobao', condition: { type: 'VARIABLE', variableId: 'targetApp', operator: '=', value: 'Taobao' }, targetNodeId: 'le_app_taobao' },
            { id: 'b_vip', condition: { type: 'VARIABLE', variableId: 'targetApp', operator: '=', value: 'Vipshop' }, targetNodeId: 'le_app_vip' }
        ],
        scripts: [
            { id: 's_app_ask', label: '询问APP', content: '请问您是在哪个商户APP中遇到的问题？' }
        ],
        knowledge: []
    },
    {
        id: 'le_app_12306',
        title: '12306支付问题',
        description: '找不到云闪付入口',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_12306', label: '引导入口', content: '您好，在12306提交订单后，如果没看到“云闪付”选项，请先选择“其他支付”，然后选择“中国银联”，进入后即可选择“云闪付”支付。' }
        ]
    },
    {
        id: 'le_app_luckin',
        title: '瑞幸咖啡问题',
        description: '加盟店不支持/储值卡不支持',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_luckin', label: '直营店限制', content: '您好，目前瑞幸只有直营门店支持云闪付支付，加盟店暂不支持。另外，咖啡券和现金卡充值也不支持银联支付方式。' }
        ]
    },
    {
        id: 'le_app_taobao',
        title: '淘宝身份不符',
        description: '实名信息校验',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_tb_1', label: '实名指引', content: '您可以在“淘宝APP-我的淘宝-设置-账号与安全”中查看实名信息，确保与云闪付APP的实名信息一致。' },
            { id: 's_tb_2', label: '重新下单', content: '如果刚才未实名，建议实名后间隔一天再尝试下单。' }
        ]
    },
    {
        id: 'le_app_vip',
        title: '唯品会支付报错',
        description: '需要后台核实',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_vip', label: '信息收集', content: '这种情况需要后台核实。麻烦您提供：付款银行卡号、唯品会订单号、注册手机号以及报错截图，我们为您转交技术人员排查。' }
        ]
    },
    {
        id: 'le_node_maint',
        title: '系统维护中',
        description: '商户号888...11显示维护',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_maint', label: '维护话术', content: '您好，当前缴费服务正在维护中，暂时无法确定恢复时间。建议您先通过其他渠道进行缴费，给您带来不便敬请谅解。' }
        ]
    },
    {
        id: 'le_node_ticket',
        title: '工单登记',
        description: '无法解决，转工单',
        type: NodeType.INTERACTION,
        triggers: [],
        knowledge: [],
        scripts: [
            { id: 's_ticket', label: '升级工单', content: '明白，这边已记录您的情况。我们会将您的问题（含机构名称、户号、手机号）提交给业务部门核实，有结果后会第一时间联系您。' }
        ]
    }
];

// Shared Scenario Data
export const SCENARIOS: BusinessScenario[] = [
  {
    id: 'sop-001',
    title: '62会员退款专项处理流程',
    description: '针对62VIP会员申请退款的标准作业流程，包含价值挽留、时长判定、权益核算及投诉升级处理逻辑。该场景适用于个人客户通过手机银行、网上银行等渠道进行的个人账户问题。',
    tags: ['会员业务', '退款', '高频场景'],
    updatedAt: '2024/05/15',
    usageCount: 12450,
    triggers: ['会员退款'],
    variables: [
        // Basic Variables
        { key: 'phone', label: '注册手机号', type: 'String', category: 'Basic', description: '客户注册云闪付的手机号' },
        { key: 'userId', label: '用户ID', type: 'String', category: 'Basic', description: '系统内部用户唯一标识' },
        { key: 'orderId', label: '会员订单号', type: 'String', category: 'Basic', description: '需要退款的订单编号' },
        
        // Process Variables
        { key: 'isFrozen', label: '账户冻结', type: 'Boolean', category: 'Process', description: '账户是否处于黑名单或冻结状态' },
        { key: 'daysOpen', label: '开通时长', type: 'Number', category: 'Process', description: '会员开通天数，>7天无法退款' },
        { key: 'hasUsedCoupons', label: '使用优惠券', type: 'Boolean', category: 'Process', description: '是否使用过回本券' },
        { key: 'couponValue', label: '优惠金额', type: 'Number', category: 'Process', description: '已使用的优惠券总金额' },
    ],
    nodes: SHARED_NODES
  },
  {
    id: 'sop-002',
    title: '信用卡挂失处理流程',
    description: '标准信用卡挂失作业流程，包含身份核实、卡片确认、费用告知及系统挂失操作。',
    tags: ['信用卡', '紧急', '挂失'],
    updatedAt: '2024/05/20',
    usageCount: 8540,
    triggers: ['信用卡挂失'],
    variables: [
        // Basic Variables
        { key: 'customerName', label: '客户姓名', type: 'String', category: 'Basic', description: '持卡人姓名' },
        { key: 'cardNum', label: '卡号', type: 'String', category: 'Basic', description: '挂失卡号' },
        { key: 'idLast4', label: '证件后四位', type: 'String', category: 'Basic', description: '身份证后四位用于核身' },

        // Process Variables
        { key: 'identityVerified', label: '身份核验', type: 'Boolean', category: 'Process', description: '身份信息是否核对通过' },
        { key: 'cardStatus', label: '卡片状态', type: 'Select', category: 'Process', description: '当前卡片状态 (Normal/Lost/Frozen)' }
    ],
    nodes: CREDIT_CARD_LOSS_NODES
  },
  {
    id: 'sop-003',
    title: '信用卡-客户资料修改',
    description: '协助客户修改信用卡预留的邮寄方式、电子邮箱及账单地址信息，需进行严格身份核实。',
    tags: ['信用卡', '资料修改', '低风险'],
    updatedAt: '2024/05/25',
    usageCount: 3200,
    triggers: ['资料修改'],
    variables: [
        // Basic Variables
        { key: 'email', label: '电子邮箱', type: 'String', category: 'Basic', description: '客户当前邮箱' },
        { key: 'address', label: '账单地址', type: 'String', category: 'Basic', description: '客户当前账单地址' },
        
        // Process Variables
        { key: 'identityVerified', label: '身份核验', type: 'Boolean', category: 'Process', description: '身份信息是否核对通过' },
    ],
    nodes: MODIFY_PROFILE_NODES
  },
  {
    id: 'sop-004',
    title: '转账限额查询',
    description: '查询个人账户的转账和支付限额设置，包含非柜面、电子渠道及各类认证方式的限额详情。',
    tags: ['账户查询', '限额', '常用'],
    updatedAt: '2024/05/28',
    usageCount: 15400,
    triggers: ['查询限额', '转账额度'],
    variables: [
        { key: 'cardNo', label: '卡号', type: 'String', category: 'Basic', description: '查询卡号' }
    ],
    nodes: TRANSFER_LIMIT_NODES
  },
  {
    id: 'sop-005',
    title: '公缴（生活缴费）异常处理',
    description: '处理水电煤等生活缴费场景下的报错，包含风险拦截、频次限额、特定商户报错及APP支付异常指引。',
    tags: ['生活缴费', '报错处理', '高频'],
    updatedAt: '2024/06/15',
    usageCount: 21000,
    triggers: ['生活缴费', '交电费', '交水费'],
    variables: [
        { key: 'errorCode', label: '报错代码', type: 'String', category: 'Basic', description: '系统返回的错误码' },
        { key: 'paymentRegion', label: '缴费地区', type: 'Select', category: 'Process', description: '缴费机构所在地区 (Beijing/Qingdao/Henan/Shandong/Other)' },
        { key: 'targetApp', label: '来源APP', type: 'Select', category: 'Process', description: '发起支付的APP (12306/Luckin/Taobao/Vipshop)' }
    ],
    nodes: LIVING_EXPENSE_NODES
  }
];
