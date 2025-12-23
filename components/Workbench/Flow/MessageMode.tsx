
import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Sparkles, Zap, ArrowRight, Search, AlertTriangle, MessageSquare, Coffee, ExternalLink, Clock, ChevronDown, CheckCircle2, PlayCircle, RotateCw, Filter, User, Layers, Check, AlertOctagon, CircleDashed, ArrowUpDown, ListFilter, Siren } from 'lucide-react';
import { BusinessScenario, CustomerContext, GuideMessage, GuideMessageType, SOPState } from '../../../types';

interface MessageModeProps {
    onBack: () => void;
    messages: GuideMessage[];
    scenarios: BusinessScenario[];
    currentScenarioId: string | null;
    onSwitchScenario: (id: string) => void;
    onStartProcess: () => void;
    onSendScript: (text: string) => void;
    onUpdateMessage: (id: string, updates: Partial<GuideMessage>) => void;
    scenarioStates: Record<string, SOPState>;
    context: CustomerContext; 
    highlightedGuideId?: string | null;
}

const MessageMode: React.FC<MessageModeProps> = ({ 
    onBack, 
    messages, 
    scenarios, 
    currentScenarioId, 
    onSwitchScenario, 
    onStartProcess,
    onSendScript,
    onUpdateMessage,
    scenarioStates,
    context,
    highlightedGuideId
}) => {
    const topRef = useRef<HTMLDivElement>(null);
    const [searchTerm, setSearchTerm] = useState('');
    
    // Filters
    const [filterType, setFilterType] = useState<'ALL' | GuideMessageType>('ALL');
    const [filterStatus, setFilterStatus] = useState<'ALL' | 'DONE' | 'PENDING'>('ALL');
    const [sortMode, setSortMode] = useState<'TIME' | 'PRIORITY'>('TIME');

    // UI State for Dropdowns
    const [isTypeFilterOpen, setIsTypeFilterOpen] = useState(false);
    const [isStatusFilterOpen, setIsStatusFilterOpen] = useState(false);

    // Effect: Handle Highlighting / Scrolling
    useEffect(() => {
        if (highlightedGuideId) {
            // 1. Force filters to ALL to ensure visibility
            setFilterType('ALL');
            setFilterStatus('ALL');
            
            // 2. Scroll to element
            setTimeout(() => {
                const element = document.getElementById(`guide-card-${highlightedGuideId}`);
                if (element) {
                    element.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
            }, 100);
        }
    }, [highlightedGuideId]);

    // --- Processing Logic: Filter & Sort ---
    const processedMessages = (() => {
        // 1. Filter
        let result = messages.filter(msg => {
            // Text Search
            if (searchTerm) {
                const term = searchTerm.toLowerCase();
                const matches = (
                    msg.title.toLowerCase().includes(term) ||
                    (msg.reason && msg.reason.toLowerCase().includes(term)) ||
                    (msg.content && msg.content.toLowerCase().includes(term)) ||
                    (msg.scripts && msg.scripts.some(s => s.content.toLowerCase().includes(term)))
                );
                if (!matches) return false;
            }

            // Type Filter
            if (filterType !== 'ALL' && msg.type !== filterType) return false;

            // Status Filter
            if (filterStatus === 'DONE' && !msg.hasInteracted) return false;
            if (filterStatus === 'PENDING' && msg.hasInteracted) return false;

            return true;
        });

        // 2. Sort
        result.sort((a, b) => {
            if (sortMode === 'PRIORITY') {
                // Priority: Complaint (3) > Intent (2) > General (1)
                const getScore = (type: GuideMessageType) => {
                    if (type === GuideMessageType.COMPLAINT) return 3;
                    if (type === GuideMessageType.INTENT) return 2;
                    return 1;
                };
                const scoreA = getScore(a.type);
                const scoreB = getScore(b.type);
                
                // If scores differ, higher priority first
                if (scoreA !== scoreB) return scoreB - scoreA;
            }
            // Default Fallback: Time Descending (Newest First)
            return b.timestamp.getTime() - a.timestamp.getTime();
        });

        return result;
    })();

    // Auto-scroll to top when new messages arrive (only if mostly showing newest)
    useEffect(() => {
        if (!highlightedGuideId && topRef.current && messages.length > 0 && sortMode === 'TIME') {
            topRef.current.scrollIntoView({ behavior: 'smooth' });
        }
    }, [messages.length, highlightedGuideId, sortMode]);

    // Format Timestamp
    const formatTime = (date: Date) => {
        return date.toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit' });
    };

    const handleIntentClick = (msg: GuideMessage) => {
        const scenarioId = msg.scenarioId || currentScenarioId || '';
        if (scenarioId) {
            onSwitchScenario(scenarioId);
            onStartProcess();
            onUpdateMessage(msg.id, { hasInteracted: true });
        }
    };

    const handleScriptClick = (msg: GuideMessage, scriptContent: string) => {
        onSendScript(scriptContent);
        const interactedScripts = msg.interactedScripts || [];
        if (!interactedScripts.includes(scriptContent)) {
            onUpdateMessage(msg.id, { 
                hasInteracted: true,
                interactedScripts: [...interactedScripts, scriptContent]
            });
        }
    };

    // --- Unified Card Renderer (For General) ---
    const renderCard = (
        msg: GuideMessage, 
        icon: React.ReactNode, 
        accentColor: string, 
        lightColor: string, 
        headerColor: string,
        renderContent: () => React.ReactNode
    ) => {
        const isInteracted = msg.hasInteracted;
        const isHighlighted = highlightedGuideId === msg.id;
        
        return (
            <div 
                id={`guide-card-${msg.id}`}
                className={`w-full rounded-xl border overflow-hidden transition-all duration-300 relative group
                ${isHighlighted ? 'ring-2 ring-offset-2 ring-blue-400 scale-[1.02] shadow-xl' : ''}
                ${isInteracted 
                    ? 'bg-white border-slate-200' 
                    : 'bg-white border-slate-200 shadow-sm hover:shadow-md'
                }
            `}>
                {/* Left Accent Strip */}
                <div className={`absolute top-0 bottom-0 left-0 w-1 ${isInteracted ? 'bg-slate-300' : accentColor}`}></div>
                
                <div className="p-4 pl-5">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                             <div className={`p-1.5 rounded-lg ${isInteracted ? 'bg-slate-100 text-slate-400' : `${lightColor} ${headerColor}`}`}>
                                 {icon}
                             </div>
                             <div>
                                 <h3 className={`font-bold text-sm ${isInteracted ? 'text-slate-600' : 'text-slate-800'}`}>{msg.title}</h3>
                                 <div className="flex items-center gap-2 text-[10px] text-slate-400">
                                     <Clock size={10} />
                                     <span>{formatTime(msg.timestamp)}</span>
                                     <span className="w-1 h-1 rounded-full bg-slate-300"></span>
                                     <span>{msg.reason}</span>
                                 </div>
                             </div>
                        </div>
                        {isInteracted && (
                            <div className="bg-slate-50 text-slate-500 border border-slate-100 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 size={10} /> 已处理
                            </div>
                        )}
                    </div>

                    {/* Content Body */}
                    <div className={isInteracted ? 'opacity-75' : ''}>
                        {renderContent()}
                    </div>
                </div>
            </div>
        );
    };


    const renderIntentCard = (msg: GuideMessage) => {
        const activeScenario = scenarios.find(s => s.id === (msg.scenarioId || currentScenarioId));
        const scenarioState = activeScenario ? scenarioStates[activeScenario.id] : null;
        
        const hasProgress = (scenarioState?.completedNodeIds?.length || 0) > 0;
        const isStarted = hasProgress || msg.hasInteracted;
        
        // --- UPDATED PROGRESS LOGIC ---
        // Find index of current active node
        const activeNodeIndex = activeScenario?.nodes.findIndex(n => n.id === scenarioState?.activeNodeId) ?? -1;
        // Progress is (Index + 1) because indices are 0-based
        const currentStep = activeNodeIndex >= 0 ? activeNodeIndex + 1 : 0;
        const totalNodes = activeScenario?.nodes.length || 0;
        // ------------------------------

        const isInteracted = msg.hasInteracted;
        const isHighlighted = highlightedGuideId === msg.id;
        
        // Metadata text color adaption
        const metaTextColor = isInteracted ? 'text-slate-400' : 'text-blue-100/90';
        const metaDividerColor = isInteracted ? 'bg-slate-300' : 'bg-blue-300/50';

        return (
            <div 
                id={`guide-card-${msg.id}`}
                className={`w-full rounded-2xl p-6 transition-all duration-500 relative overflow-hidden group border
                ${isHighlighted ? 'ring-4 ring-offset-2 ring-blue-400 scale-[1.02] z-10' : ''}
                ${isInteracted 
                    ? 'bg-white border-blue-100 shadow-sm' // Interacted State: Clean White, History feel
                    : 'bg-gradient-to-br from-blue-600 to-indigo-600 border-transparent shadow-blue-200 shadow-lg' // Active State: Strong Color, Call to Action
                }
            `}>
                 {/* Background decoration for blue card (Active) */}
                 {!isInteracted && (
                    <>
                        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
                            <Sparkles size={120} fill="currentColor" className="text-white"/>
                        </div>
                        <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-white/10 rounded-full blur-3xl pointer-events-none"></div>
                    </>
                 )}

                 {/* Header Row */}
                 <div className="flex justify-between items-start mb-4 relative z-10">
                    {/* Badge */}
                    <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium backdrop-blur-md
                        ${isInteracted ? 'bg-blue-50 text-blue-600 border border-blue-100' : 'bg-white/20 text-white shadow-inner border border-white/10'}
                    `}>
                        <Zap size={14} fill="currentColor" />
                        <span>AI 意图识别</span>
                    </div>

                    {/* Status / Match Score */}
                    {isInteracted ? (
                        <div className="flex items-center gap-1 text-xs text-slate-400 font-medium">
                            <CheckCircle2 size={14} className="text-green-500" />
                            <span>已启动流程</span>
                        </div>
                    ) : (
                        <div className="flex items-start gap-1 text-sm font-bold text-white">
                            <span className="mt-0.5">98% 匹配</span>
                            <Sparkles size={12} className="text-yellow-300 fill-yellow-300 animate-pulse"/>
                        </div>
                    )}
                 </div>

                 {/* Metadata Row: Time & Reason */}
                 <div className={`flex items-center gap-2 text-[10px] mb-6 relative z-10 ${metaTextColor}`}>
                     <Clock size={12} />
                     <span>{formatTime(msg.timestamp)}</span>
                     <span className={`w-1 h-1 rounded-full ${metaDividerColor}`}></span>
                     <span>触发依据: {msg.reason}</span>
                 </div>

                 {/* Content - Title */}
                 <div className="mb-8 relative z-10 pl-1">
                     <h2 className={`text-2xl font-bold tracking-tight
                        ${isInteracted ? 'text-slate-700' : 'text-white'}
                     `}>
                        {msg.title}
                     </h2>
                     {isInteracted && hasProgress && (
                         <div className="mt-2 text-xs text-slate-400 flex items-center gap-2">
                             <div className="h-1.5 w-24 bg-slate-100 rounded-full overflow-hidden">
                                 <div className="h-full bg-green-500" style={{ width: `${(currentStep / totalNodes) * 100}%` }}></div>
                             </div>
                             <span>进度: {currentStep}/{totalNodes}</span>
                         </div>
                     )}
                 </div>

                 {/* Button */}
                 <button 
                    onClick={() => handleIntentClick(msg)}
                    className={`w-full py-3.5 rounded-xl flex items-center justify-center gap-2 transition-all font-bold text-sm group/btn relative overflow-hidden
                        ${isInteracted 
                            ? 'bg-slate-50 border border-slate-200 text-slate-600 hover:bg-white hover:border-blue-300 hover:text-blue-600' 
                            : 'bg-white text-blue-600 shadow-xl hover:shadow-2xl hover:scale-[1.02] active:scale-[0.98]'
                        }
                    `}
                >
                    {isStarted ? (
                        <>
                           <span>继续流程</span>
                           <ArrowRight size={16} />
                        </>
                    ) : (
                        <>
                           <span>立即启动流程</span>
                           <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform"/>
                        </>
                    )}
                </button>
            </div>
        );
    };

    // HIGH VISIBILITY Complaint Card
    const renderComplaintCard = (msg: GuideMessage) => {
        const isInteracted = msg.hasInteracted;
        const isHighlighted = highlightedGuideId === msg.id;
        
        return (
            <div 
                id={`guide-card-${msg.id}`}
                className={`w-full rounded-xl border overflow-hidden transition-all duration-500 relative group
                ${isHighlighted ? 'ring-4 ring-offset-2 ring-red-500 scale-[1.02] z-20' : ''}
                ${isInteracted 
                    ? 'bg-white border-red-100 opacity-80' // Interacted: Toned down
                    : 'bg-red-50 border-red-200 shadow-lg shadow-red-100 ring-1 ring-red-100' // Unhandled: High visibility
                }
            `}>
                <div className="p-4 pl-5">
                    {/* Header */}
                    <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center gap-2">
                             <div className={`p-1.5 rounded-lg flex items-center justify-center transition-all duration-500
                                ${isInteracted ? 'bg-red-50 text-red-300' : 'bg-red-500 text-white shadow-sm'}
                                ${!isInteracted ? 'animate-[pulse_2s_cubic-bezier(0.4,0,0.6,1)_infinite]' : ''}
                             `}>
                                 <AlertOctagon size={16} />
                             </div>
                             <div>
                                 <h3 className={`font-bold text-sm ${isInteracted ? 'text-slate-600' : 'text-red-900'}`}>{msg.title}</h3>
                                 <div className={`flex items-center gap-2 text-[10px] ${isInteracted ? 'text-slate-400' : 'text-red-400'}`}>
                                     <Clock size={10} />
                                     <span>{formatTime(msg.timestamp)}</span>
                                     <span className="w-1 h-1 rounded-full bg-red-300"></span>
                                     <span>{msg.reason}</span>
                                 </div>
                             </div>
                        </div>
                        {isInteracted && (
                            <div className="bg-red-50 text-red-400 border border-red-100 text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1">
                                <CheckCircle2 size={10} /> 已处理
                            </div>
                        )}
                        {!isInteracted && (
                            <div className="animate-pulse">
                                <span className="flex h-2 w-2 relative">
                                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
                                </span>
                            </div>
                        )}
                    </div>

                    {/* Scripts Body */}
                    <div className={isInteracted ? '' : 'pt-1'}>
                         {msg.scripts?.map((script, idx) => {
                             const isSent = (msg.interactedScripts || []).includes(script.content);
                             return (
                                <div key={idx} 
                                     onClick={() => handleScriptClick(msg, script.content)}
                                     className={`p-3 rounded-lg border text-xs mb-2 shadow-sm relative transition-all cursor-pointer group/script
                                        ${isSent 
                                            ? 'bg-slate-50 border-slate-200 text-slate-400' 
                                            : isInteracted 
                                                ? 'bg-white border-red-100 text-slate-700 hover:border-red-300'
                                                : 'bg-white border-red-200 text-slate-800 hover:border-red-400 hover:shadow-md'
                                        }
                                     `}
                                >
                                     <div className="flex justify-between items-start gap-2">
                                        <span className="leading-relaxed">"{script.content}"</span>
                                        {isSent && <span className="shrink-0 text-[10px] bg-slate-100 px-1.5 py-0.5 rounded text-slate-400">已发送</span>}
                                     </div>
                                     
                                     {!isSent && (
                                        <div className="mt-2 flex justify-end opacity-0 group-hover/script:opacity-100 transition-opacity">
                                            <span className={`text-[10px] px-2 py-0.5 rounded-full flex items-center gap-1 font-medium
                                                ${isInteracted ? 'bg-red-50 text-red-600' : 'bg-red-600 text-white shadow-sm'}
                                            `}>
                                                <MessageSquare size={10} /> 点击发送
                                            </span>
                                        </div>
                                     )}
                                </div>
                             );
                         })}
                    </div>
                </div>
            </div>
        );
    }

    const renderGeneralCard = (msg: GuideMessage) => renderCard(
        msg,
        <Coffee size={16} />,
        'bg-teal-500',
        'bg-teal-50',
        'text-teal-600',
        () => (
            <div>
                 <p className={`text-xs mb-3 p-2 rounded ${msg.hasInteracted ? 'text-slate-500 bg-slate-50' : 'text-slate-600 bg-slate-50'}`}>{msg.content}</p>
                 <div className="space-y-2">
                     {msg.scripts?.map((script, idx) => {
                         const isSent = (msg.interactedScripts || []).includes(script.content);
                         return (
                             <div 
                                key={idx} 
                                onClick={() => handleScriptClick(msg, script.content)}
                                className={`px-3 py-2 rounded text-xs cursor-pointer transition-colors border flex justify-between items-center
                                    ${isSent 
                                        ? 'bg-slate-50 text-slate-400 border-slate-200' 
                                        : 'bg-white text-slate-600 border-slate-100 hover:bg-teal-50 hover:text-teal-700 hover:border-teal-200'
                                    }
                                `} 
                             >
                                 <span>"{script.content}"</span>
                                 {isSent && <CheckCircle2 size={12} />}
                             </div>
                         );
                     })}
                 </div>
                 
                 <div className="flex gap-2 mt-4 pt-3 border-t border-slate-100">
                     <a href="#" className="flex items-center gap-1 text-[10px] text-blue-500 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 transition-colors">
                         <ExternalLink size={10} /> 操作指南
                     </a>
                     <a href="#" className="flex items-center gap-1 text-[10px] text-blue-500 bg-blue-50 px-2 py-1 rounded hover:bg-blue-100 transition-colors">
                         <ExternalLink size={10} /> 话术规范
                     </a>
                 </div>
            </div>
        )
    );

    return (
        <div className="w-96 bg-slate-50 border-l border-slate-200 flex flex-col h-full shadow-lg z-10">
             {/* Header */}
             <div className="p-4 border-b shrink-0 bg-white shadow-sm z-10 space-y-3">
                 <div className="flex items-center justify-between">
                     <div className="flex items-center gap-2 text-slate-500">
                        <span className="font-bold text-slate-700">智能流程导航</span>
                     </div>
                     {/* Customer Name Badge */}
                     <div className="flex items-center gap-1.5 text-[10px] bg-blue-50 text-blue-700 px-2 py-1 rounded-full font-medium border border-blue-100 max-w-[120px]">
                         <User size={10} />
                         <span className="truncate">{context.name}</span>
                     </div>
                 </div>
                 
                 {/* Search Bar */}
                 <div className="relative">
                     <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                     <input 
                         type="text" 
                         placeholder="搜索指引消息..." 
                         value={searchTerm}
                         onChange={(e) => setSearchTerm(e.target.value)}
                         className="w-full bg-slate-50 border border-slate-200 rounded-lg pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-blue-400 focus:ring-1 focus:ring-blue-100 transition-all h-9"
                     />
                 </div>

                 {/* Filters Row */}
                 <div className="flex items-center justify-between gap-2">
                     <div className="flex items-center gap-2">
                         {/* 1. Type Filter */}
                         <div className="relative">
                            <button
                                onClick={() => { setIsTypeFilterOpen(!isTypeFilterOpen); setIsStatusFilterOpen(false); }}
                                className={`h-8 px-2.5 flex items-center gap-1.5 rounded-lg border transition-all text-[10px] font-bold
                                    ${filterType !== 'ALL' 
                                        ? 'bg-blue-50 border-blue-200 text-blue-600 shadow-sm' 
                                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                                    }
                                `}
                            >
                                <Filter size={12} className={filterType !== 'ALL' ? 'text-blue-500' : 'text-slate-400'}/>
                                <span>{filterType === 'ALL' ? '全部类型' : filterType === GuideMessageType.INTENT ? '业务意图' : filterType === GuideMessageType.COMPLAINT ? '风险投诉' : '通用指引'}</span>
                                <ChevronDown size={10} className={`transition-transform duration-200 ${isTypeFilterOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isTypeFilterOpen && (
                                <>
                                    <div className="fixed inset-0 z-20" onClick={() => setIsTypeFilterOpen(false)}></div>
                                    <div className="absolute top-full left-0 mt-1 w-32 bg-white border border-slate-100 rounded-lg shadow-xl z-30 p-1 animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col gap-0.5">
                                        <button onClick={() => { setFilterType('ALL'); setIsTypeFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterType === 'ALL' ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <Layers size={12} className="text-slate-500" /> 全部
                                        </button>
                                        <button onClick={() => { setFilterType(GuideMessageType.INTENT); setIsTypeFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterType === GuideMessageType.INTENT ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <Zap size={12} className="text-blue-500" /> 业务意图
                                        </button>
                                        <button onClick={() => { setFilterType(GuideMessageType.COMPLAINT); setIsTypeFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterType === GuideMessageType.COMPLAINT ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <AlertOctagon size={12} className="text-red-500" /> 风险投诉
                                        </button>
                                        <button onClick={() => { setFilterType(GuideMessageType.GENERAL); setIsTypeFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterType === GuideMessageType.GENERAL ? 'bg-blue-50 text-blue-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <Sparkles size={12} className="text-teal-500" /> 通用指引
                                        </button>
                                    </div>
                                </>
                            )}
                         </div>

                         {/* 2. Status Filter */}
                         <div className="relative">
                            <button
                                onClick={() => { setIsStatusFilterOpen(!isStatusFilterOpen); setIsTypeFilterOpen(false); }}
                                className={`h-8 px-2.5 flex items-center gap-1.5 rounded-lg border transition-all text-[10px] font-bold
                                    ${filterStatus !== 'ALL' 
                                        ? 'bg-indigo-50 border-indigo-200 text-indigo-600 shadow-sm' 
                                        : 'bg-white border-slate-200 text-slate-500 hover:border-slate-300 hover:bg-slate-50'
                                    }
                                `}
                            >
                                <ListFilter size={12} className={filterStatus !== 'ALL' ? 'text-indigo-500' : 'text-slate-400'}/>
                                <span>{filterStatus === 'ALL' ? '全部状态' : filterStatus === 'DONE' ? '已处理' : '待处理'}</span>
                                <ChevronDown size={10} className={`transition-transform duration-200 ${isStatusFilterOpen ? 'rotate-180' : ''}`} />
                            </button>

                            {isStatusFilterOpen && (
                                <>
                                    <div className="fixed inset-0 z-20" onClick={() => setIsStatusFilterOpen(false)}></div>
                                    <div className="absolute top-full left-0 mt-1 w-28 bg-white border border-slate-100 rounded-lg shadow-xl z-30 p-1 animate-in fade-in slide-in-from-top-2 duration-200 flex flex-col gap-0.5">
                                        <button onClick={() => { setFilterStatus('ALL'); setIsStatusFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterStatus === 'ALL' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <Layers size={12} className="text-slate-500" /> 全部
                                        </button>
                                        <button onClick={() => { setFilterStatus('PENDING'); setIsStatusFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterStatus === 'PENDING' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <CircleDashed size={12} className="text-slate-400" /> 待处理
                                        </button>
                                        <button onClick={() => { setFilterStatus('DONE'); setIsStatusFilterOpen(false); }} className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-md text-[10px] font-medium transition-colors ${filterStatus === 'DONE' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'}`}>
                                            <CheckCircle2 size={12} className="text-green-500" /> 已处理
                                        </button>
                                    </div>
                                </>
                            )}
                         </div>
                     </div>

                     {/* 3. Sort Toggle */}
                     <button
                        onClick={() => setSortMode(sortMode === 'TIME' ? 'PRIORITY' : 'TIME')}
                        className={`h-8 w-8 flex items-center justify-center rounded-lg border transition-all
                             ${sortMode === 'PRIORITY' 
                                ? 'bg-amber-50 border-amber-200 text-amber-600 shadow-sm' 
                                : 'bg-white border-slate-200 text-slate-400 hover:border-slate-300 hover:text-slate-600'
                             }
                        `}
                        title={sortMode === 'TIME' ? "按时间排序 (最新)" : "按优先级排序 (投诉优先)"}
                     >
                         {sortMode === 'TIME' ? <Clock size={14} /> : <Siren size={14} />}
                     </button>
                 </div>
             </div>

             {/* Feed Content */}
             <div className="flex-1 p-4 flex flex-col overflow-y-auto custom-scrollbar">
                 <div ref={topRef} /> 
                 {processedMessages.length === 0 ? (
                     <div className="flex flex-col items-center justify-center text-slate-300 mt-32">
                        <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mb-4 shadow-sm">
                            <Search size={24} />
                        </div>
                        <p className="text-sm font-medium">暂无指引消息</p>
                        <p className="text-xs mt-1 text-slate-400">调整筛选条件或等待新消息...</p>
                    </div>
                 ) : (
                     <div className="space-y-4 pb-4">
                         {processedMessages.map((msg) => (
                             <div key={msg.id} className="animate-in slide-in-from-top-4 duration-500">
                                {msg.type === GuideMessageType.INTENT && renderIntentCard(msg)}
                                {msg.type === GuideMessageType.COMPLAINT && renderComplaintCard(msg)}
                                {msg.type === GuideMessageType.GENERAL && renderGeneralCard(msg)}
                             </div>
                         ))}
                     </div>
                 )}
             </div>
        </div>
    );
};

export default MessageMode;
