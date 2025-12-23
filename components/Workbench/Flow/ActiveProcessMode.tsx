
import React, { useState, useEffect, useMemo } from 'react';
import { ArrowLeft, ChevronDown, User, AlertTriangle, Zap, ArrowRight, Bell } from 'lucide-react';
import { ProcessNode, CustomerContext, BusinessScenario, NodeType, TriggerType, GuideMessage, GuideMessageType, Trigger } from '../../../types';
import StatusHeader from './StatusHeader';
import ProcessNodeItem from './ProcessNodeItem';
import { MOCK_BUSINESS_PAGES, MOCK_WORK_ORDERS } from '../../../constants';
import { checkCondition } from './utils';

interface ActiveProcessModeProps {
    scenarioId: string;
    nodes: ProcessNode[];
    activeNodeId: string;
    completedNodeIds: string[];
    context: CustomerContext;
    scenarios: BusinessScenario[];
    onBack: () => void;
    onSwitchScenario: (id: string) => void;
    onNavigate: (nodeId: string) => void;
    onSendScript: (text: string) => void;
    lastTurnIntent?: string | null;
    guideMessages: GuideMessage[];
}

const ActiveProcessMode: React.FC<ActiveProcessModeProps> = ({
    scenarioId,
    nodes,
    activeNodeId,
    completedNodeIds,
    context,
    scenarios,
    onBack,
    onSwitchScenario,
    onNavigate,
    onSendScript,
    lastTurnIntent,
    guideMessages
}) => {
    const [isSystemChecking, setIsSystemChecking] = useState(false);
    const [systemCheckType, setSystemCheckType] = useState<'API' | 'PAGE_QUERY' | 'WORK_ORDER'>('API');

    // Helper to check if a node's entry conditions are met
    const checkNodeConditions = (node: ProcessNode) => {
        // Filter out SYSTEM triggers as they are internal execution markers, not entry conditions
        const entryTriggers = node.triggers.filter(t => t.type !== TriggerType.SYSTEM);
        
        // If no entry conditions (or only SYSTEM triggers), it's sequential/automatic -> Met
        if (entryTriggers.length === 0) return true; 

        const logic = node.triggerLogic || 'OR';
        
        const checkTrigger = (t: Trigger) => {
             if (t.type === TriggerType.INTENT) return lastTurnIntent === t.value;
             if (t.type === TriggerType.VARIABLE) return checkCondition(t.condition, context, lastTurnIntent);
             if (t.type === TriggerType.MANUAL) return false; 
             return false; 
        };

        if (logic === 'AND') return entryTriggers.every(checkTrigger);
        return entryTriggers.some(checkTrigger);
    };

    // Trigger system check loading animation when entering a SYSTEM_CHECK node
    useEffect(() => {
        const node = nodes.find(n => n.id === activeNodeId);
        const conditionsMet = node ? checkNodeConditions(node) : false;

        // Only start system check if conditions are met
        if (node?.type === NodeType.SYSTEM_CHECK && conditionsMet) {
          // Determine the type of system action
          const systemTrigger = node.triggers.find(t => t.type === TriggerType.SYSTEM);
          const actionType = systemTrigger?.systemConfig?.actionType || 'API';
          
          setSystemCheckType(actionType);
          setIsSystemChecking(true);
          
          // Simulate API latency
          // PAGE_QUERY/WORK_ORDER takes longer (10s), others standard (2.5s)
          const timer = setTimeout(() => {
            setIsSystemChecking(false);
          }, (actionType === 'PAGE_QUERY' || actionType === 'WORK_ORDER') ? 20000 : 2500);
          return () => clearTimeout(timer);
        } else {
          setIsSystemChecking(false);
        }
    }, [activeNodeId, nodes, context, lastTurnIntent]);

    // Detect unhandled high-priority messages
    const unhandledMessage = useMemo(() => {
        // Find the latest message that hasn't been interacted with
        // We reverse to get the newest first
        return [...guideMessages].reverse().find(m => !m.hasInteracted);
    }, [guideMessages]);

    // Logic to determine status display in the header based on flow progress
    const statusBadges = useMemo(() => {
        const getStatus = (triggerNodeId: string) => {
            const isCompleted = completedNodeIds.includes(triggerNodeId);
            const isActive = activeNodeId === triggerNodeId;
            
            if (isCompleted) return 'DONE';
            if (isActive) return isSystemChecking ? 'LOADING' : 'DONE'; 
            return 'PENDING';
        };

        if (scenarioId === 'sop-001') {
            const node3Status = getStatus('node_3');
            const node6Status = getStatus('node_6'); 

            return [
              { 
                label: '冻结状态', 
                value: node3Status === 'PENDING' ? '待核查' : (node3Status === 'LOADING' ? '核查中...' : (context.isFrozen ? '异常' : '正常')), 
                color: node3Status === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : (node3Status === 'LOADING' ? 'bg-blue-50 text-blue-500 border border-blue-100 animate-pulse' : (context.isFrozen ? 'bg-red-50 text-red-600 border border-red-100' : 'bg-green-50 text-green-600 border border-green-100'))
              },
              { 
                label: '开通时长', 
                value: node3Status === 'PENDING' ? '待核查' : (node3Status === 'LOADING' ? '计算中...' : `${context.daysOpen} 天`), 
                color: node3Status === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : (node3Status === 'LOADING' ? 'bg-blue-50 text-blue-500 border border-blue-100 animate-pulse' : (context.daysOpen > 7 ? 'bg-orange-50 text-orange-600 border border-orange-100' : 'bg-green-50 text-green-600 border border-green-100'))
              },
              { 
                label: '优惠券', 
                value: node6Status === 'PENDING' ? '待核查' : (node6Status === 'LOADING' ? '查询中...' : (context.hasUsedCoupons ? `已用 ${context.couponValue}元` : '未使用')), 
                color: node6Status === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : (node6Status === 'LOADING' ? 'bg-blue-50 text-blue-500 border border-blue-100 animate-pulse' : (context.hasUsedCoupons ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-slate-50 text-slate-600 border border-slate-100'))
              },
            ];
        } else if (scenarioId === 'sop-002') {
            const identityStatus = getStatus('cc_node_1');
            const cardStatus = getStatus('cc_node_2');
            
            return [
                 {
                    label: '身份核实',
                    value: identityStatus === 'PENDING' ? '待核验' : (context.identityVerified ? '已通过' : '未通过'),
                    color: identityStatus === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : (context.identityVerified ? 'bg-green-50 text-green-600 border border-green-100' : 'bg-red-50 text-red-600 border border-red-100')
                 },
                 {
                     label: '卡片状态',
                     value: cardStatus === 'PENDING' ? '待查询' : (context.cardStatus === 'Normal' ? '正常' : context.cardStatus === 'Lost' ? '挂失' : '冻结'),
                     color: cardStatus === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : (context.cardStatus === 'Normal' ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-orange-50 text-orange-600 border border-orange-100')
                 }
            ];
        } else if (scenarioId === 'sop-003') {
            const identityStatus = getStatus('mp_node_1');
            const infoStatus = getStatus('mp_node_2');
            
            return [
                 {
                    label: '严格核身',
                    value: identityStatus === 'PENDING' ? '待核验' : '已通过',
                    color: identityStatus === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : 'bg-green-50 text-green-600 border border-green-100'
                 },
                 {
                     label: '当前邮箱',
                     value: infoStatus === 'PENDING' ? '待查询' : 'zhang**@163.com',
                     color: infoStatus === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                 },
                 {
                     label: '邮寄地址',
                     value: infoStatus === 'PENDING' ? '待查询' : '上海市浦东新区...',
                     color: infoStatus === 'PENDING' ? 'bg-slate-50 text-slate-400 border border-slate-100' : 'bg-blue-50 text-blue-600 border border-blue-100'
                 }
            ];
        }
        return [];
    }, [context, activeNodeId, completedNodeIds, isSystemChecking, scenarioId]);

    const handleSkip = (currentIndex: number) => {
         if(currentIndex < nodes.length - 1) onNavigate(nodes[currentIndex+1].id);
    }

    return (
        <div className="w-96 bg-white border-l border-slate-200 flex flex-col h-full shadow-lg z-10 relative">
          
          {/* Notification Banner */}
          {unhandledMessage && (
              <div className="absolute top-16 left-3 right-3 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
                  <div 
                    onClick={onBack}
                    className={`p-3 rounded-lg shadow-xl cursor-pointer border flex items-center justify-between transition-transform hover:scale-[1.02]
                        ${unhandledMessage.type === GuideMessageType.COMPLAINT 
                            ? 'bg-red-500 border-red-600 text-white' 
                            : 'bg-indigo-600 border-indigo-700 text-white'}
                    `}
                  >
                      <div className="flex items-center gap-2.5 overflow-hidden">
                          <div className={`p-1.5 rounded-full ${unhandledMessage.type === GuideMessageType.COMPLAINT ? 'bg-red-400/50' : 'bg-indigo-500/50'}`}>
                              {unhandledMessage.type === GuideMessageType.COMPLAINT ? <AlertTriangle size={16} fill="currentColor" /> : <Bell size={16} fill="currentColor" />}
                          </div>
                          <div className="flex flex-col min-w-0">
                              <span className="text-[10px] font-bold opacity-90 uppercase tracking-wider">
                                  {unhandledMessage.type === GuideMessageType.COMPLAINT ? '客户情绪预警' : '新意图识别'}
                              </span>
                              <span className="text-xs font-bold truncate">
                                  {unhandledMessage.title}
                              </span>
                          </div>
                      </div>
                      <div className="shrink-0 pl-2">
                          <div className="bg-white/20 hover:bg-white/30 p-1.5 rounded-md transition-colors">
                              <ArrowRight size={16} />
                          </div>
                      </div>
                  </div>
              </div>
          )}

          {/* Header */}
          <div className="p-4 border-b shrink-0 bg-white">
            <div className="flex items-center justify-between mb-4">
              <div className="flex-1 mr-4 relative">
                 {/* Dropdown: Shows Active Scenarios Only */}
                 <select 
                    value={scenarioId}
                    onChange={(e) => onSwitchScenario(e.target.value)}
                    className="w-full appearance-none bg-white border border-slate-200 rounded px-3 py-1.5 text-sm text-slate-800 font-bold focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-colors cursor-pointer pr-8 hover:border-blue-300"
                 >
                    {scenarios.map(s => (
                        <option key={s.id} value={s.id}>{s.title}</option>
                    ))}
                 </select>
                 <ChevronDown size={14} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
              </div>
              
              <button onClick={onBack} className="text-xs font-mono bg-slate-100 px-2 py-1.5 rounded text-slate-500 hover:bg-slate-200 shrink-0 flex items-center gap-1">
                 <ArrowLeft size={12} /> 返回
              </button>
            </div>
            
            {/* Customer Info Row */}
            <div className="flex items-center gap-2 mb-3 bg-blue-50/50 p-2 rounded-lg border border-blue-100">
                <div className="w-6 h-6 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center text-xs font-bold">
                    <User size={12} />
                </div>
                <div className="text-xs text-slate-500">
                    正在服务: <span className="font-bold text-slate-800">{context.name}</span>
                </div>
            </div>
            
            {/* Status Dashboard */}
            <StatusHeader badges={statusBadges} />
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-0 custom-scrollbar">
                {nodes.map((node, index) => {
                    const isActive = node.id === activeNodeId;
                    const isCompleted = completedNodeIds.includes(node.id);
                    const isPending = !isActive && !isCompleted;

                    // Resolve Node-Specific Data
                    const systemTrigger = node.triggers.find(t => t.type === TriggerType.SYSTEM);
                    const guideContent = systemTrigger?.systemConfig?.guideContent;
                    
                    // Business Pages
                    const legacyPageId = systemTrigger?.systemConfig?.businessPage;
                    const pageIds = systemTrigger?.systemConfig?.businessPages || (legacyPageId ? [legacyPageId] : []);
                    const resolvedBusinessPages = pageIds.map(id => MOCK_BUSINESS_PAGES.find(p => p.id === id)).filter(Boolean) as {id: string, title: string, url: string}[];

                    // Work Orders
                    const workOrderIds = systemTrigger?.systemConfig?.workOrderIds || [];
                    const resolvedWorkOrders = workOrderIds.map(id => MOCK_WORK_ORDERS.find(w => w.id === id)).filter(Boolean) as {id: string, title: string, url: string}[];

                    // Condition Check
                    const conditionsMet = checkNodeConditions(node);
                    const hasConditions = node.triggers.some(t => t.type !== TriggerType.SYSTEM);

                    return (
                        <ProcessNodeItem 
                            key={node.id}
                            node={node}
                            index={index}
                            totalNodes={nodes.length}
                            isActive={isActive}
                            isCompleted={isCompleted}
                            isPending={isPending}
                            context={context}
                            isSystemChecking={isSystemChecking}
                            systemCheckType={systemCheckType}
                            guideContent={guideContent}
                            businessPages={resolvedBusinessPages} 
                            workOrders={resolvedWorkOrders} 
                            onNavigate={() => isActive ? handleSkip(index) : onNavigate(node.id)}
                            onSendScript={onSendScript}
                            lastTurnIntent={lastTurnIntent}
                            conditionsMet={conditionsMet}
                            hasConditions={hasConditions}
                        />
                    );
                })}
            </div>
        </div>
    );
};

export default ActiveProcessMode;
