
import React, { useState } from 'react';
import { Settings, RefreshCw, Play, Zap, ChevronDown, ChevronUp, MessageCircle, PlusCircle, User, Activity, Coffee, Users, Plus, X } from 'lucide-react';
import { CustomerContext } from '../../types';
import { SCENARIOS } from '../../constants';

interface SessionInfo {
    id: string;
    customerName: string;
    startTime: Date;
    isOnline: boolean;
}

interface SimulationPanelProps {
  context: CustomerContext;
  setContext: React.Dispatch<React.SetStateAction<CustomerContext>>;
  onStartSession: (scenarioId?: string) => void;
  onAppendScenario: (scenarioId: string) => void;
  onTriggerComplaint: () => void;
  onTriggerGeneral: () => void;
  onSimulateUserMessage: (text: string) => void;
  onReset?: () => void;
  
  // New Props for Multi-Session
  sessions?: SessionInfo[];
  activeSessionId?: string;
  onSwitchSession?: (sessionId: string) => void;
  onNewSession?: () => void;
  onDeleteSession?: (sessionId: string) => void;
}

const SimulationPanel: React.FC<SimulationPanelProps> = ({ 
  context, 
  setContext, 
  onStartSession,
  onAppendScenario,
  onTriggerComplaint,
  onTriggerGeneral,
  onSimulateUserMessage,
  onReset,
  sessions = [],
  activeSessionId,
  onSwitchSession,
  onNewSession,
  onDeleteSession
}) => {
  const [isExpanded, setIsExpanded] = useState(true);
  const [userMessage, setUserMessage] = useState('');
  const [selectedScenarioId, setSelectedScenarioId] = useState<string>(SCENARIOS[0].id);
  
  const toggleFrozen = () => setContext(prev => ({ ...prev, isFrozen: !prev.isFrozen }));
  const toggleCoupon = () => setContext(prev => ({ ...prev, hasUsedCoupons: !prev.hasUsedCoupons, couponValue: !prev.hasUsedCoupons ? 12 : 0 }));
  const toggleIdentity = () => setContext(prev => ({ ...prev, identityVerified: !prev.identityVerified }));
  
  const handleSendUserMessage = () => {
    if (userMessage.trim()) {
      onSimulateUserMessage(userMessage);
      setUserMessage('');
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSendUserMessage();
    }
  };

  return (
    <div className={`bg-slate-900 text-white shrink-0 flex flex-col shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] transition-all duration-300 ease-in-out ${isExpanded ? 'h-auto' : 'h-12'}`}>
        <div 
          className="px-6 py-3 border-b border-slate-700 flex justify-between items-center cursor-pointer hover:bg-slate-800 transition-colors"
          onClick={() => setIsExpanded(!isExpanded)}
        >
            <div className="flex items-center gap-2 text-blue-400 font-mono text-sm">
                <Settings size={16} />
                <span>模拟控制台</span>
            </div>
            <div className="flex items-center gap-4">
                <button 
                    onClick={(e) => { 
                      e.stopPropagation(); 
                      if(onReset) onReset();
                      else window.location.reload(); 
                    }} 
                    className="text-xs text-slate-400 hover:text-white flex items-center gap-1"
                >
                    <RefreshCw size={12} /> 重置当前会话
                </button>
                {isExpanded ? <ChevronDown size={16} className="text-slate-500" /> : <ChevronUp size={16} className="text-slate-500" />}
            </div>
        </div>

        {isExpanded && (
          <div className="flex-1 p-6 flex items-start gap-6 animate-in fade-in slide-in-from-bottom-2 duration-300 overflow-x-auto dark-scrollbar">
              
              {/* Session List (Active Customers) */}
              <div className="flex flex-col gap-3 shrink-0 w-44 border-r border-slate-700 pr-4">
                   <div className="flex items-center justify-between">
                       <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                          <Users size={12} /> 客户列表
                       </div>
                       <button 
                        onClick={onNewSession}
                        className="p-1 hover:bg-slate-700 rounded text-blue-400 transition-colors"
                        title="模拟新客户进线"
                       >
                           <PlusCircle size={14} />
                       </button>
                   </div>
                   <div className="flex flex-col gap-2 max-h-40 overflow-y-auto dark-scrollbar">
                       {sessions.map(s => (
                           <div 
                                key={s.id}
                                onClick={() => onSwitchSession && onSwitchSession(s.id)}
                                className={`group p-2 rounded cursor-pointer transition-all border flex items-center gap-2 relative
                                    ${activeSessionId === s.id 
                                        ? 'bg-blue-600/20 border-blue-500/50 text-white' 
                                        : 'bg-slate-800 border-transparent hover:bg-slate-700 text-slate-400'
                                    }
                                `}
                           >
                               <div className="w-6 h-6 rounded-full bg-slate-700 flex items-center justify-center text-[10px] font-bold shrink-0">
                                   {s.customerName[0]}
                               </div>
                               <div className="flex-1 min-w-0">
                                   <div className="text-xs font-medium truncate">{s.customerName}</div>
                                   <div className="text-[10px] opacity-60 truncate">{s.startTime.toLocaleTimeString()}</div>
                               </div>
                               {activeSessionId === s.id && <div className="w-1.5 h-1.5 rounded-full bg-green-500 shadow-[0_0_4px_rgba(34,197,94,0.6)]"></div>}
                               
                               {/* Delete Button (visible on hover) */}
                               {onDeleteSession && sessions.length > 1 && (
                                   <button 
                                       onClick={(e) => { e.stopPropagation(); onDeleteSession(s.id); }}
                                       className="absolute right-1 top-1/2 -translate-y-1/2 p-1 text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all bg-slate-800/80 rounded"
                                   >
                                       <X size={12} />
                                   </button>
                               )}
                           </div>
                       ))}
                   </div>
              </div>

              {/* Action Controls */}
              <div className="flex flex-col gap-3 shrink-0 w-48">
                  <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-slate-400 uppercase tracking-wider font-bold">场景入口</label>
                      <select 
                        value={selectedScenarioId}
                        onChange={(e) => setSelectedScenarioId(e.target.value)}
                        className="w-full bg-slate-800 border border-slate-700 text-xs text-slate-200 rounded px-2 py-1.5 focus:outline-none focus:border-blue-500 mb-2"
                      >
                          {SCENARIOS.map(s => (
                              <option key={s.id} value={s.id}>{s.title}</option>
                          ))}
                      </select>
                      <div className="flex gap-2">
                        <button 
                            onClick={() => onStartSession(selectedScenarioId)}
                            className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-blue-600 hover:bg-blue-500 rounded-md transition-colors font-medium shadow-lg shadow-blue-900/50 text-[10px]"
                        >
                            <Play size={12} fill="currentColor" /> 新进业务
                        </button>
                        <button 
                            onClick={() => onAppendScenario(selectedScenarioId)}
                            className="flex-1 flex items-center justify-center gap-2 px-2 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-md transition-colors font-medium shadow-lg shadow-indigo-900/50 text-[10px]"
                        >
                            <PlusCircle size={12} /> 追加业务
                        </button>
                      </div>
                  </div>
                  
                  <div className="w-full h-px bg-slate-700/50 my-1"></div>

                  <div className="grid grid-cols-2 gap-2">
                      <button 
                          onClick={onTriggerGeneral}
                          className="flex items-center justify-center gap-2 px-2 py-2 border border-teal-500/50 text-teal-400 hover:bg-teal-950/30 rounded-md transition-colors text-[10px]"
                      >
                          <Coffee size={12} /> 闲聊/通用
                      </button>
                      <button 
                          onClick={onTriggerComplaint}
                          className="flex items-center justify-center gap-2 px-2 py-2 border border-pink-500/50 text-pink-400 hover:bg-pink-950/30 rounded-md transition-colors text-[10px]"
                      >
                          <Zap size={12} /> 投诉升级
                      </button>
                  </div>
                  
                  <div className="mt-2">
                      <div className="relative">
                        <input 
                            type="text" 
                            value={userMessage}
                            onChange={(e) => setUserMessage(e.target.value)}
                            onKeyDown={handleKeyDown}
                            placeholder="模拟客户消息..."
                            className="w-full bg-slate-800 border border-slate-700 rounded-md py-1.5 pl-2 pr-8 text-xs focus:outline-none focus:border-blue-500 text-slate-200"
                        />
                        <button 
                          onClick={handleSendUserMessage}
                          className="absolute right-1 top-1 p-1 text-slate-400 hover:text-white"
                        >
                          <MessageCircle size={12} />
                        </button>
                      </div>
                  </div>
              </div>

              <div className="w-[1px] h-40 bg-slate-700 shrink-0"></div>

              {/* Context Variables */}
              <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-6 min-w-[300px]">
                
                {/* 1. Basic Variables Section */}
                <div className="space-y-3">
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <User size={12} /> 基础信息 (Basic Variables)
                   </div>
                   <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 space-y-3">
                        {/* Dynamic Context Display based on Active Scenario */}
                        {(!selectedScenarioId || selectedScenarioId === 'sop-001' || selectedScenarioId === 'sop-002' || selectedScenarioId === 'sop-005') && (
                            <>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">客户姓名</span>
                                    <span className="text-slate-200 font-bold">{context.name}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">客户等级</span>
                                    <span className="text-amber-400 font-mono">{context.level}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">注册手机号</span>
                                    <span className="text-slate-200 font-mono">{context.phone}</span>
                                </div>
                                <div className="flex justify-between items-center text-xs">
                                    <span className="text-slate-400">电子邮箱</span>
                                    <input value={context.email} onChange={(e) => setContext(prev => ({...prev, email: e.target.value}))} className="bg-slate-900 border border-slate-600 rounded px-1 py-0.5 w-32 text-right text-[10px]" />
                                </div>
                            </>
                        )}
                        {selectedScenarioId === 'sop-005' && (
                            <div className="flex justify-between items-center text-xs">
                                <span className="text-slate-400">错误代码</span>
                                <span className="text-slate-200 font-mono">2020003</span>
                            </div>
                        )}
                   </div>
                </div>

                {/* 2. Process Variables Section */}
                <div className="space-y-3">
                   <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-wider">
                      <Activity size={12} /> 流程控制 (Process Variables)
                   </div>
                   <div className="bg-slate-800/50 rounded-lg p-3 border border-slate-700 grid grid-cols-2 gap-3">
                        {/* SOP-001 Controls */}
                        {selectedScenarioId === 'sop-001' && (
                            <>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">账户冻结 (isFrozen)</div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={context.isFrozen} onChange={toggleFrozen} className="sr-only peer" />
                                        <div className="w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                </div>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">优惠券 (hasUsedCoupons)</div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={context.hasUsedCoupons} onChange={toggleCoupon} className="sr-only peer" />
                                        <div className="w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                </div>
                                <div className="col-span-2 bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="flex justify-between mb-1">
                                        <span className="text-[10px] text-slate-400">开通时长 (daysOpen)</span>
                                        <span className={`text-[10px] font-bold ${context.daysOpen > 7 ? 'text-orange-400' : 'text-green-400'}`}>{context.daysOpen} 天</span>
                                    </div>
                                    <input 
                                        type="range" 
                                        min="1" 
                                        max="14" 
                                        value={context.daysOpen} 
                                        onChange={(e) => setContext(prev => ({ ...prev, daysOpen: parseInt(e.target.value) }))}
                                        className="w-full h-1 bg-slate-600 rounded-lg appearance-none cursor-pointer accent-purple-500"
                                    />
                                </div>
                            </>
                        )}

                        {/* SOP-002 Controls */}
                        {selectedScenarioId === 'sop-002' && (
                            <>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">身份核验 (identityVerified)</div>
                                    <label className="relative inline-flex items-center cursor-pointer">
                                        <input type="checkbox" checked={context.identityVerified} onChange={toggleIdentity} className="sr-only peer" />
                                        <div className="w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                                    </label>
                                </div>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">卡片状态 (cardStatus)</div>
                                    <select 
                                        value={context.cardStatus}
                                        onChange={(e) => setContext(prev => ({...prev, cardStatus: e.target.value as any}))}
                                        className="w-full bg-slate-800 text-[10px] text-white rounded px-1 py-1 border border-slate-600 focus:outline-none focus:border-purple-500"
                                    >
                                        <option value="Normal">Normal</option>
                                        <option value="Lost">Lost</option>
                                        <option value="Frozen">Frozen</option>
                                    </select>
                                </div>
                            </>
                        )}

                         {/* SOP-003 Controls */}
                        {selectedScenarioId === 'sop-003' && (
                            <>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600 col-span-2">
                                    <div className="text-[10px] text-slate-400 mb-1">强制核身 (identityVerified)</div>
                                    <div className="flex items-center justify-between">
                                        <label className="relative inline-flex items-center cursor-pointer">
                                            <input type="checkbox" checked={context.identityVerified} onChange={toggleIdentity} className="sr-only peer" />
                                            <div className="w-8 h-4 bg-slate-700 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-3 after:w-3 after:transition-all peer-checked:bg-purple-500"></div>
                                        </label>
                                        <span className={`text-[10px] ${context.identityVerified ? 'text-green-400' : 'text-slate-500'}`}>{context.identityVerified ? 'Pass' : 'Pending'}</span>
                                    </div>
                                </div>
                            </>
                        )}

                        {/* SOP-005 Controls */}
                        {selectedScenarioId === 'sop-005' && (
                            <>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">缴费地区</div>
                                    <select 
                                        value={context.paymentRegion}
                                        onChange={(e) => setContext(prev => ({...prev, paymentRegion: e.target.value}))}
                                        className="w-full bg-slate-800 text-[10px] text-white rounded px-1 py-1 border border-slate-600 focus:outline-none focus:border-purple-500"
                                    >
                                        <option value="Beijing">北京 (Beijing)</option>
                                        <option value="Qingdao">青岛 (Qingdao)</option>
                                        <option value="Henan">河南 (Henan)</option>
                                        <option value="Shandong">山东 (Shandong)</option>
                                        <option value="Other">其他 (Other)</option>
                                    </select>
                                </div>
                                <div className="bg-slate-900 p-2 rounded border border-slate-600">
                                    <div className="text-[10px] text-slate-400 mb-1">目标APP</div>
                                    <select 
                                        value={context.targetApp}
                                        onChange={(e) => setContext(prev => ({...prev, targetApp: e.target.value}))}
                                        className="w-full bg-slate-800 text-[10px] text-white rounded px-1 py-1 border border-slate-600 focus:outline-none focus:border-purple-500"
                                    >
                                        <option value="12306">12306</option>
                                        <option value="Luckin">瑞幸 (Luckin)</option>
                                        <option value="Taobao">淘宝 (Taobao)</option>
                                        <option value="Vipshop">唯品会 (Vipshop)</option>
                                    </select>
                                </div>
                            </>
                        )}
                   </div>
                </div>

              </div>
          </div>
        )}
    </div>
  );
};

export default SimulationPanel;
