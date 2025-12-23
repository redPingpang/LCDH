
import React, { useMemo } from 'react';
import { CheckCircle2, Circle, PlayCircle, MessageSquare, ExternalLink, AlertTriangle, Monitor, Server, Loader, ArrowRight, ClipboardList, Check, XCircle, Ban } from 'lucide-react';
import { ProcessNode, NodeType, CustomerContext, TriggerType } from '../../../types';
import { TransferLimitTable, RefundCalcTable } from '../../Shared/BusinessComponents';
import { checkCondition } from './utils';

interface ProcessNodeItemProps {
    node: ProcessNode;
    index: number;
    totalNodes: number;
    isActive: boolean;
    isCompleted: boolean;
    isPending: boolean;
    context: CustomerContext;
    isSystemChecking: boolean;
    systemCheckType: 'API' | 'PAGE_QUERY' | 'WORK_ORDER';
    guideContent?: string;
    businessPages?: { id: string; title: string; url: string }[]; 
    workOrders?: { id: string; title: string; url: string }[];
    businessPage?: string; 
    businessPageTitle?: string;
    onNavigate: (id: string) => void;
    onSendScript: (text: string) => void;
    lastTurnIntent?: string | null;
    conditionsMet: boolean;
    hasConditions: boolean;
}

const ProcessNodeItem: React.FC<ProcessNodeItemProps> = ({
    node,
    index,
    totalNodes,
    isActive,
    isCompleted,
    isPending,
    context,
    isSystemChecking,
    systemCheckType,
    guideContent,
    businessPages = [],
    workOrders = [],
    onNavigate,
    onSendScript,
    lastTurnIntent,
    conditionsMet,
    hasConditions
}) => {
    // Dynamic Logic: Filter scripts based on context using generic condition evaluator
    const visibleScripts = useMemo(() => {
        if (isSystemChecking) return [];
        // Generic Condition Evaluation
        return node.scripts.filter(script => checkCondition(script.condition, context, lastTurnIntent));
    }, [node, context, isSystemChecking, lastTurnIntent]);

    const renderResources = () => (
        <div className="text-xs text-slate-500 mb-3 space-y-2">
            {guideContent && (
                <div className="flex items-start gap-2 mb-2">
                        <span className="bg-indigo-100 text-indigo-600 text-[10px] px-1.5 py-0.5 rounded font-bold shrink-0">指引</span>
                        <span>{guideContent}</span>
                </div>
            )}
            {/* Business Pages */}
            {businessPages.length > 0 && (
                <div className="flex flex-col gap-2">
                    {businessPages.map(page => (
                        <button 
                            key={page.id}
                            onClick={() => window.alert(`[模拟] 已打开业务页面: ${page.title}`)}
                            className="w-full flex items-center justify-between gap-2 bg-white hover:bg-indigo-50 border border-indigo-200 text-indigo-600 px-3 py-2 rounded-lg transition-colors shadow-sm font-medium group"
                        >
                            <div className="flex items-center gap-2">
                                <ExternalLink size={14} />
                                <span>{page.title}</span>
                            </div>
                            <ArrowRight size={12} className="opacity-0 group-hover:opacity-50 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300" />
                        </button>
                    ))}
                </div>
            )}
            {/* Work Orders */}
            {workOrders.length > 0 && (
                <div className="flex flex-col gap-2">
                    {workOrders.map(wo => (
                        <button 
                            key={wo.id}
                            onClick={() => window.alert(`[模拟] 已打开工单填写页: ${wo.title}`)}
                            className="w-full flex items-center justify-between gap-2 bg-white hover:bg-orange-50 border border-orange-200 text-orange-700 px-3 py-2 rounded-lg transition-colors shadow-sm font-medium group"
                        >
                            <div className="flex items-center gap-2">
                                <ClipboardList size={14} />
                                <span>{wo.title}</span>
                            </div>
                            <ArrowRight size={12} className="opacity-0 group-hover:opacity-50 transition-opacity -translate-x-2 group-hover:translate-x-0 duration-300" />
                        </button>
                    ))}
                </div>
            )}
        </div>
    );

    return (
        <div className="relative pl-8 pb-8 last:pb-0">
            {index !== totalNodes - 1 && (
                <div className="absolute left-[11px] top-6 bottom-0 w-[2px] bg-slate-100"></div>
            )}
            <div 
                className={`absolute left-0 top-1 w-6 h-6 rounded-full flex items-center justify-center z-10 transition-colors duration-300
                ${isActive ? 'bg-blue-600 text-white ring-4 ring-blue-50' : ''}
                ${isCompleted ? 'bg-green-500 text-white' : ''}
                ${isPending ? 'bg-slate-100 text-slate-300' : ''}
                `}
            >
                {isCompleted ? <CheckCircle2 size={14} /> : isActive ? <PlayCircle size={14} /> : <Circle size={14} />}
            </div>

            <div 
                className={`transition-all duration-300 ${isActive ? 'opacity-100' : 'opacity-50 hover:opacity-80'}`}
                onClick={() => !isActive && onNavigate(node.id)}
            >
                <div className="flex items-center justify-between gap-2">
                    <h3 className={`font-semibold text-sm ${isActive ? 'text-blue-700' : 'text-slate-700'}`}>
                    {node.title}
                    </h3>
                    
                    {/* Condition Status Indicator */}
                    {hasConditions && (
                        <div className={`flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded border
                             ${conditionsMet ? 'bg-green-50 text-green-700 border-green-200' : 'bg-red-50 text-red-700 border-red-200'}
                        `}>
                            {conditionsMet ? <Check size={10} /> : <XCircle size={10} />}
                            <span>{conditionsMet ? '条件满足' : '条件未满足'}</span>
                        </div>
                    )}
                </div>

                {isActive && (
                <div className="mt-2 space-y-3">
                    <p className="text-xs text-slate-500 mb-2">{node.description}</p>
                    
                    {/* SYSTEM CHECK LOGIC: Only show loading if conditions are met */}
                    {node.type === NodeType.SYSTEM_CHECK && (
                        <div className="bg-blue-50/50 rounded-lg p-4 border border-blue-100 transition-all duration-500">
                            {conditionsMet ? (
                                isSystemChecking ? (
                                    // LOADING STATE
                                    systemCheckType === 'PAGE_QUERY' || systemCheckType === 'WORK_ORDER' ? (
                                        <>
                                            {renderResources()}
                                            <div className="border-2 border-dashed border-slate-200 rounded-lg bg-slate-50 h-24 flex flex-col items-center justify-center gap-2">
                                                <div className="relative">
                                                    {systemCheckType === 'WORK_ORDER' ? <ClipboardList size={20} className="text-orange-500" /> : <Monitor size={20} className="text-indigo-500" />}
                                                    <div className="absolute -bottom-1 -right-1 bg-white rounded-full p-0.5">
                                                        <Loader size={10} className={`${systemCheckType === 'WORK_ORDER' ? 'text-orange-500' : 'text-indigo-500'} animate-spin`} />
                                                    </div>
                                                </div>
                                                <span className="text-[10px] text-slate-400">正在等待业务办理结果...</span>
                                            </div>
                                        </>
                                    ) : (
                                        <>
                                            <div className="text-xs text-slate-500 mb-3">
                                                正在调用 API ...
                                            </div>
                                            <div className="border-2 border-dashed border-slate-200 rounded-lg bg-slate-50 h-32 flex flex-col items-center justify-center gap-3">
                                                <Server size={24} className="text-blue-500" />
                                                <Loader size={12} className="text-blue-500 animate-spin -mt-1" />
                                                <span className="text-xs text-slate-400">正在连接业务中台...</span>
                                            </div>
                                        </>
                                    )
                                ) : (
                                    // RESULT STATE (System Check Finished or Not Started but ready)
                                    <>
                                        {node.type === NodeType.SYSTEM_CHECK && context.daysOpen > 7 && node.title.includes('校验') && (
                                        <div className="bg-orange-50 text-orange-700 text-xs p-2 rounded flex items-center gap-2 mb-2">
                                            <AlertTriangle size={12}/>
                                            <span>检测到开通时长超过7天，建议拒绝</span>
                                        </div>
                                        )}

                                        {/* Always show resources if they exist, even if not loading */}
                                        {(businessPages.length > 0 || workOrders.length > 0 || guideContent) && (
                                            <div className="bg-slate-50 rounded-lg p-3 border border-slate-200 mb-2">
                                                {renderResources()}
                                            </div>
                                        )}

                                        {/* CUSTOM COMPONENT RENDERING */}
                                        {node.resultComponent === 'TRANSFER_LIMIT_TABLE' && (
                                            <TransferLimitTable data={context.transferLimits} />
                                        )}
                                        
                                        {node.resultComponent === 'REFUND_CALC_TABLE' && (
                                            <RefundCalcTable data={context.refundCalculation} />
                                        )}
                                    </>
                                )
                            ) : (
                                // BLOCKED STATE (Conditions not met)
                                <div className="flex flex-col items-center justify-center py-6 text-slate-400 gap-2">
                                    <Ban size={24} className="text-red-300" />
                                    <span className="text-xs font-medium text-red-400">等待触发条件满足...</span>
                                    <span className="text-[10px] text-slate-400">当前环境不满足节点执行条件，无法执行系统动作。</span>
                                </div>
                            )}
                        </div>
                    )}
                    
                    {/* INTERACTION / SCRIPTS LOGIC */}
                    {node.type !== NodeType.SYSTEM_CHECK && (
                    <>
                         <div className="bg-blue-50/50 rounded-lg p-3 border border-blue-100">
                        <div className="text-xs font-semibold text-blue-800 mb-2 flex items-center gap-1">
                            <MessageSquare size={12}/> 推荐话术
                        </div>
                        
                        {visibleScripts.length > 0 ? (
                            <div className="space-y-2">
                                {visibleScripts.map(script => (
                                    <div key={script.id} className="bg-white p-3 rounded shadow-sm border border-slate-100 group">
                                        <div className="text-xs text-slate-400 mb-1">{script.label}</div>
                                        <p className="text-sm text-slate-700 mb-2 leading-relaxed">
                                            {script.content.replace('{amount}', ((context.couponValue && 72 - context.couponValue) || 0).toString())}
                                        </p>
                                        <button 
                                            onClick={() => onSendScript(script.content.replace('{amount}', ((context.couponValue && 72 - context.couponValue) || 0).toString()))}
                                            className="w-full py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded transition-colors flex items-center justify-center gap-1"
                                        >
                                            一键发送
                                        </button>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-xs text-slate-400 italic text-center py-2">无推荐话术</div>
                        )}
                        </div>

                        {node.knowledge && node.knowledge.length > 0 && (
                        <div className="flex flex-wrap gap-2 pt-1">
                            {node.knowledge.map(k => (
                            <a key={k.id} href={k.url} className="text-xs flex items-center gap-1 text-blue-600 bg-blue-50 px-2 py-1 rounded hover:underline">
                                <ExternalLink size={10} /> {k.title}
                            </a>
                            ))}
                        </div>
                        )}
                    </>
                    )}
                    
                    {/* Navigation Buttons (Always visible for manual override, unless strictly gated - kept visible for demo flow) */}
                    <div className="flex gap-2 mt-4">
                        <button 
                            onClick={() => onNavigate(node.id)}
                            className="flex-1 py-2 border border-slate-200 text-slate-600 text-xs rounded hover:bg-slate-50 transition-colors"
                        >
                            跳过/下一步
                        </button>
                    </div>

                </div>
                )}
            </div>
        </div>
    );
};

export default ProcessNodeItem;
