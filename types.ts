
export enum TriggerType {
  INTENT = 'INTENT',
  MANUAL = 'MANUAL',
  SYSTEM = 'SYSTEM',
  VARIABLE = 'VARIABLE',
}

export enum NodeType {
  INTERACTION = 'INTERACTION', // Script reading, buttons
  SYSTEM_CHECK = 'SYSTEM_CHECK', // Backend checks (Frozen, Days, etc.)
}

// --- New Types for Message Mode ---
export enum GuideMessageType {
    INTENT = 'INTENT',
    GENERAL = 'GENERAL',
    COMPLAINT = 'COMPLAINT'
}

export interface GuideMessage {
    id: string;
    type: GuideMessageType;
    title: string;
    timestamp: Date;
    reason: string; // "Trigger basis"
    
    // Data for specific cards
    scenarioId?: string; // For Intent: linked scenario
    content?: string; // Description
    scripts?: { label: string, content: string }[]; // For General/Complaint
    actionLabel?: string;
    
    // State
    isCollapsed?: boolean;
    hasInteracted?: boolean; // If flow started or script sent
    interactedScripts?: string[]; // List of script contents that have been sent
}
// ----------------------------------

export interface Script {
  id: string;
  label: string; // e.g., "Retention Script"
  content: string; // The actual text
  condition?: Condition; // New: Condition for script visibility
}

export interface Knowledge {
  id: string;
  title: string;
  url: string;
}

export interface ParameterConfig {
    name: string;
    type: string;
    required?: boolean;
    description?: string;
}

export interface SystemTriggerConfig {
  actionType?: 'API' | 'PAGE_QUERY' | 'WORK_ORDER'; // Updated: Add WORK_ORDER
  mode: 'template' | 'custom';
  interfaceId?: string; // If selecting from list
  interfaceName?: string;
  url?: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  inputs?: ParameterConfig[];
  outputs?: ParameterConfig[];
  guideContent?: string; // New: Instructions for agent during Page Query
  businessPage?: string; // Deprecated: URL/ID of the referenced business page
  businessPageTitle?: string; // Deprecated: Title of the referenced business page
  businessPages?: string[]; // New: Array of referenced business page IDs
  workOrderIds?: string[]; // New: Array of referenced work order IDs
}

export interface Condition {
  type?: 'VARIABLE' | 'INTENT'; // New: Support Intent branching
  variableId?: string; // corresponds to ScenarioVariable.key (Required if type is VARIABLE)
  operator?: '>' | '<' | '=' | '!=' | 'contains';
  value: string; // Value to compare (or Intent Name)
  
  // Recursive Logic Support
  logicOperator?: 'AND' | 'OR'; // Defines how this condition relates to its children
  children?: Condition[]; // Nested sub-conditions
}

export interface Trigger {
  type: TriggerType;
  value?: string; // e.g., Intent name "Refund", or API endpoint. Optional for MANUAL/VARIABLE
  condition?: Condition; // For VARIABLE type, or auxiliary condition for INTENT
  systemConfig?: SystemTriggerConfig; // For SYSTEM type
}

export interface LogicBranch {
  id: string;
  condition: Condition;
  targetNodeId: string; // Where to go if true
}

export interface MockIntent {
  label: string;
  value: string;
  action?: 'next' | 'jump' | 'finish';
  targetNodeId?: string;
}

export interface ApiConfig {
  url: string;
  method: 'GET' | 'POST' | 'PUT' | 'DELETE';
  description?: string;
}

// Abstracted Process Node
export interface ProcessNode {
  id: string;
  title: string;
  description?: string;
  type: NodeType;
  triggers: Trigger[];
  triggerLogic?: 'AND' | 'OR'; // New: Defines logic between triggers (default OR)
  scripts: Script[];
  knowledge: Knowledge[];
  // For visual flow in config
  nextNodes?: string[]; 
  branches?: LogicBranch[]; // New: Dynamic Logic Branches
  mockIntents?: MockIntent[]; // New: Simulated User Intents
  apiConfig?: ApiConfig; // New: API Call Configuration
  resultComponent?: string; // New: Specific UI component to render after system check (e.g., 'TRANSFER_LIMIT_TABLE')
}

export interface ChatMessage {
  id: string;
  sender: 'agent' | 'user' | 'system';
  content: string;
  timestamp: Date;
  // Linking properties
  relatedGuideId?: string;
  relatedGuideType?: GuideMessageType;
}

export interface TransferLimitItem {
    single: number;
    daily: number;
    remaining: number;
}

export interface RefundUsageItem {
    id: string;
    name: string;
    amount: number;
    date: string;
}

export interface CustomerContext {
  [key: string]: any; // Allow dynamic property access for custom variables
  
  // Basic Variables
  name: string;
  phone: string;
  level: string;
  email: string;
  address: string;
  
  // Process/Logic Variables
  isFrozen: boolean;
  daysOpen: number;
  hasUsedCoupons: boolean;
  couponValue: number;
  identityVerified: boolean;
  cardStatus: 'Normal' | 'Lost' | 'Frozen';
  
  // New variables for SOP-005
  paymentRegion?: string; 
  targetApp?: string;

  // Data Objects
  transferLimits?: {
      nonCounter: TransferLimitItem;
      electronic: TransferLimitItem;
      sms: TransferLimitItem;
      face: TransferLimitItem;
      icCard: string; // '未开通'
      usbKey: TransferLimitItem;
  };
  
  refundCalculation?: {
      membershipFee: number;
      usedVouchers: number;
      estimatedRefund: number;
      usageHistory: RefundUsageItem[];
  };
}

export interface SOPState {
  activeNodeId: string;
  completedNodeIds: string[];
  isStarted: boolean;
}

// --- New Types for Admin Config ---

export type VariableType = 'Boolean' | 'Number' | 'String' | 'Select';
export type VariableCategory = 'Basic' | 'Process';

export interface ScenarioVariable {
  key: string;        // e.g., 'isFrozen'
  label: string;      // e.g., '冻结状态'
  type: VariableType; 
  category: VariableCategory; // New: Distinguish between Basic info and Process logic
  defaultValue?: any;
  description?: string;
  options?: string[]; // New: Options for Select type
}

// Component Definition Types
export interface ComponentProperty {
    name: string; // e.g., "totalAmount"
    type: 'String' | 'Number' | 'Boolean' | 'Array' | 'Object';
    description?: string;
    requiredByStyle?: boolean; // New: If true, this prop is dictated by the selected style
}

export interface ComponentDataSource {
    apiId: string; // Link to MOCK_INTERFACES.id
    // Mapping: key is ComponentProperty.name, value is API Output Parameter Name
    fieldMapping: Record<string, string>; 
}

export interface ComponentDefinition {
  id: string;
  name: string; // e.g., "退款核算表"
  key: string;  // e.g., "REFUND_CALC_TABLE"
  description?: string;
  style?: string; // New: The UI Template Key (e.g. 'REFUND_TABLE_V1')
  
  // Structured Definition instead of raw schema string
  properties?: ComponentProperty[];
  dataSource?: ComponentDataSource;
  
  previewData?: string; // Default JSON data for preview
}

export interface BusinessScenario {
  id: string;
  title: string;
  description: string;
  tags: string[];
  updatedAt: string;
  usageCount: number;
  variables: ScenarioVariable[];
  nodes: ProcessNode[];
  triggers: string[]; // List of intent names that trigger this scenario
}
