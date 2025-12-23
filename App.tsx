
import React, { useState, useEffect } from 'react';
import { HashRouter as Router, Routes, Route, useNavigate } from 'react-router-dom';
import { LayoutDashboard, MessageSquareText, FileCog } from 'lucide-react';
import ChatPanel from './components/Workbench/ChatPanel';
import ProcessNavigator from './components/Workbench/ProcessNavigator';
import SimulationPanel from './components/Workbench/SimulationPanel';
import { ProcessConfig } from './components/Admin/ProcessConfig';
import { SCENARIOS, MOCK_CUSTOMERS } from './constants';
import { CustomerContext, ChatMessage, MockIntent, BusinessScenario, Condition, GuideMessage, GuideMessageType, SOPState } from './types';

// Data structure for a single customer session
interface SessionData {
    id: string; // Unique Session ID (e.g. 'session-1')
    context: CustomerContext;
    messages: ChatMessage[];
    activeScenarioIds: string[];
    currentScenarioId: string | null;
    scenarioStates: Record<string, SOPState>;
    guideMessages: GuideMessage[];
    lastTurnIntent: string | null;
    startTime: Date;
    isOnline: boolean;
}

// Default Initial Context (Matches the original hardcoded one)
const DEFAULT_CONTEXT: CustomerContext = {
    isFrozen: false,
    daysOpen: 3,
    hasUsedCoupons: false,
    couponValue: 12,
    phone: '138****8888',
    name: '王美玲',
    level: 'SVIP 3',
    email: 'zhang**@163.com',
    address: '上海市浦东新区...',
    identityVerified: false,
    cardStatus: 'Normal',
    paymentRegion: 'Beijing',
    targetApp: '12306',
    transferLimits: {
        nonCounter: { single: 1000000, daily: 1000000, remaining: 500000 },
        electronic: { single: 1000000, daily: 1000000, remaining: 500000 },
        sms: { single: 50000, daily: 50000, remaining: 20593 },
        face: { single: 500000, daily: 500000, remaining: 0 },
        icCard: '未开通',
        usbKey: { single: 500000, daily: 500000, remaining: 500000 }
    },
    refundCalculation: {
        membershipFee: 62.00,
        usedVouchers: 12.00,
        estimatedRefund: 50.00,
        usageHistory: [
            { id: 'V001', name: '62VIP回本券-5月', amount: 6.00, date: '2024-05-02 10:20:33' },
            { id: 'V002', name: '62VIP回本券-6月', amount: 6.00, date: '2024-06-05 14:15:12' }
        ]
    }
};

// Workbench View Component
const Workbench: React.FC = () => {
  const navigate = useNavigate();
  
  // --- Global App State: Multi-Session Management ---
  const [sessions, setSessions] = useState<Record<string, SessionData>>({
      'session-1': {
          id: 'session-1',
          context: DEFAULT_CONTEXT,
          messages: [],
          activeScenarioIds: [],
          currentScenarioId: null,
          scenarioStates: {},
          guideMessages: [],
          lastTurnIntent: null,
          startTime: new Date(),
          isOnline: true
      }
  });
  const [activeSessionId, setActiveSessionId] = useState<string>('session-1');
  const [customerCounter, setCustomerCounter] = useState(1); // To prevent duplicate names
  const [highlightedGuideId, setHighlightedGuideId] = useState<string | null>(null);

  // --- Derived State for Active Session ---
  const activeSession = sessions[activeSessionId];
  
  // Destructure active session data for easier access (read-only)
  const { 
      messages, 
      activeScenarioIds, 
      currentScenarioId, 
      scenarioStates, 
      guideMessages, 
      lastTurnIntent, 
      context 
  } = activeSession || {}; // Handle case where activeSession might be temporarily undefined during delete

  // Fallback if session deleted
  if (!activeSession) {
      // Find first available session
      const firstId = Object.keys(sessions)[0];
      if (firstId) {
          setActiveSessionId(firstId);
      } else {
          // No sessions left, create default
          // Handled in render or useEffect, but for safety:
          return <div className="h-screen flex items-center justify-center bg-slate-50">
              <button onClick={() => window.location.reload()} className="px-4 py-2 bg-blue-600 text-white rounded">初始化工作台...</button>
          </div>
      }
      return null; 
  }

  const currentScenario = SCENARIOS.find(s => s.id === currentScenarioId) || null;
  const currentProgress = currentScenarioId ? scenarioStates[currentScenarioId] : null;
  
  const processNodes = currentScenario?.nodes || [];
  const activeNodeId = currentProgress?.activeNodeId || '';
  const activeNode = processNodes.find(n => n.id === activeNodeId);
  const completedNodeIds = currentProgress?.completedNodeIds || [];
  
  const isProcessStarted = currentProgress?.isStarted || false;
  const activeScenariosList = activeScenarioIds.map(id => SCENARIOS.find(s => s.id === id)).filter(Boolean) as BusinessScenario[];

  // --- Helpers for updating ACTIVE session state ---
  const updateActiveSession = (updates: Partial<SessionData>) => {
      setSessions(prev => ({
          ...prev,
          [activeSessionId]: {
              ...prev[activeSessionId],
              ...updates
          }
      }));
  };

  const getChineseIntentName = (scenarioId: string, title: string) => {
      const scenario = SCENARIOS.find(s => s.id === scenarioId);
      if (scenario && scenario.triggers.length > 0) {
          return scenario.triggers[0]; // Use the first Chinese trigger configured
      }
      return title.replace('流程', '诉求');
  }

  const initializeScenario = (scenario: BusinessScenario): SOPState => {
      return {
          activeNodeId: scenario.nodes[0].id,
          completedNodeIds: [],
          isStarted: false 
      };
  };

  // Deprecated usage inside, prefer specific handlers for linking
  const addGuideMessage = (msg: Omit<GuideMessage, 'id' | 'timestamp'>) => {
      const newMsg: GuideMessage = {
          ...msg,
          id: `guide_${Date.now()}`,
          timestamp: new Date(),
          interactedScripts: []
      };
      updateActiveSession({ guideMessages: [...guideMessages, newMsg] });
  };
  
  const handleUpdateGuideMessage = (id: string, updates: Partial<GuideMessage>) => {
      updateActiveSession({
          guideMessages: guideMessages.map(msg => msg.id === id ? { ...msg, ...updates } : msg)
      });
  };

  const addMessage = (sender: 'agent' | 'user' | 'system', content: string) => {
    const newMessage: ChatMessage = {
      id: Date.now().toString(),
      sender,
      content,
      timestamp: new Date()
    };
    updateActiveSession({ messages: [...messages, newMessage] });
  };

  // --- Session Management Handlers ---

  const handleNewSession = () => {
      // Pick a random mock customer
      const randomCustomer = MOCK_CUSTOMERS[Math.floor(Math.random() * MOCK_CUSTOMERS.length)];
      
      // Merge with default to ensure full structure and Append Counter to Name
      const newName = `${randomCustomer.name || '新客户'} #${customerCounter + 1}`;
      setCustomerCounter(prev => prev + 1);

      const newContext = { 
          ...DEFAULT_CONTEXT, 
          ...randomCustomer,
          name: newName // Override name
      };
      
      const newSessionId = `session-${Date.now()}`;
      const newSession: SessionData = {
          id: newSessionId,
          context: newContext,
          messages: [{ id: 'init', sender: 'system', content: `客户 ${newName} 已进线`, timestamp: new Date() }],
          activeScenarioIds: [],
          currentScenarioId: null,
          scenarioStates: {},
          guideMessages: [],
          lastTurnIntent: null,
          startTime: new Date(),
          isOnline: true
      };

      setSessions(prev => ({ ...prev, [newSessionId]: newSession }));
      setActiveSessionId(newSessionId);
  };

  const handleDeleteSession = (sessionId: string) => {
      setSessions(prev => {
          const newSessions = { ...prev };
          delete newSessions[sessionId];
          
          // If we deleted the active one, switch to another
          if (sessionId === activeSessionId) {
              const remainingIds = Object.keys(newSessions);
              if (remainingIds.length > 0) {
                  setActiveSessionId(remainingIds[remainingIds.length - 1]);
              } else {
                  // Re-create default if empty
                  handleNewSession(); 
              }
          }
          return newSessions;
      });
  };

  const handleSwitchSession = (sessionId: string) => {
      if (sessions[sessionId]) {
          setActiveSessionId(sessionId);
      }
  };

  const handleJumpToGuide = (guideId: string) => {
      // Switch back to MessageMode if in ActiveProcessMode? 
      // For now, we assume user is in MessageMode or we force switch.
      // But based on request, we just need to highlight.
      if (currentScenarioId) {
          // If inside a flow, we might need to back out or just show a notification.
          // But usually this action happens when the user clicks the icon.
          // Let's assume the user is navigating to the guide message.
          updateCurrentProgress({ isStarted: false }); // Exit active flow to show feed
      }
      setHighlightedGuideId(guideId);
      // Reset highlight after animation (e.g. 2s)
      setTimeout(() => setHighlightedGuideId(null), 3000);
  };

  // --- Business Logic Handlers (Operates on Active Session) ---

  const handleStartSession = (scenarioId?: string) => {
    // Logic: Start/Reset the current active session
    const targetId = scenarioId || SCENARIOS[0].id;
    const targetScenario = SCENARIOS.find(s => s.id === targetId)!;

    const newMessages: ChatMessage[] = [];
    newMessages.push({ id: `sys_${Date.now()}`, sender: 'system', content: `客户已进线，来源：APP在线客服`, timestamp: new Date() });
    
    // Reset Guide History and Add Initial Intent
    const intentName = getChineseIntentName(targetScenario.id, targetScenario.title);
    
    const guideId = `guide_${Date.now()}`;
    const initialGuideMsg: GuideMessage = {
        id: guideId,
        type: GuideMessageType.INTENT,
        title: intentName,
        reason: 'AI 意图识别 (Confidence 98%)',
        scenarioId: targetId,
        timestamp: new Date(),
        interactedScripts: []
    };
    
    // Link Chat Message to Guide Message
    newMessages.push({ 
        id: `sys_intent_${Date.now()}`, 
        sender: 'system', 
        content: `AI 意图识别：${intentName}`, 
        timestamp: new Date(),
        relatedGuideId: guideId,
        relatedGuideType: GuideMessageType.INTENT
    });
    newMessages.push({ id: `user_init_${Date.now()}`, sender: 'user', content: '你好，需办理相关业务。', timestamp: new Date() });

    updateActiveSession({
        messages: newMessages,
        activeScenarioIds: [targetId],
        currentScenarioId: targetId,
        scenarioStates: { [targetId]: initializeScenario(targetScenario) },
        lastTurnIntent: null,
        guideMessages: [initialGuideMsg]
    });
  };

  const handleAppendScenario = (scenarioId: string) => {
      if (activeScenarioIds.includes(scenarioId)) {
          handleSwitchScenario(scenarioId);
          return;
      }

      const targetScenario = SCENARIOS.find(s => s.id === scenarioId)!;
      const intentName = getChineseIntentName(targetScenario.id, targetScenario.title);
      const newScenarioState = initializeScenario(targetScenario);
      
      const guideId = `guide_${Date.now()}`;
      
      const newGuideMsg: GuideMessage = {
          id: guideId,
          type: GuideMessageType.INTENT,
          title: intentName,
          reason: 'AI 意图变更识别',
          scenarioId: scenarioId,
          timestamp: new Date(),
          interactedScripts: []
      };
      
      setSessions(prev => {
          const sess = prev[activeSessionId];
          return {
              ...prev,
              [activeSessionId]: {
                  ...sess,
                  activeScenarioIds: [...sess.activeScenarioIds, scenarioId],
                  scenarioStates: { ...sess.scenarioStates, [scenarioId]: newScenarioState },
                  currentScenarioId: scenarioId,
                  lastTurnIntent: null,
                  guideMessages: [...sess.guideMessages, newGuideMsg],
                  messages: [...sess.messages, { 
                      id: `sys_append_${Date.now()}`, 
                      sender: 'system', 
                      content: `AI 识别到新意图：${intentName}`, 
                      timestamp: new Date(),
                      relatedGuideId: guideId,
                      relatedGuideType: GuideMessageType.INTENT
                  } as ChatMessage]
              }
          }
      });
  };

  const handleSwitchScenario = (newScenarioId: string) => {
      if (newScenarioId === currentScenarioId) return;
      if (!activeScenarioIds.includes(newScenarioId)) return;
      
      updateActiveSession({
          currentScenarioId: newScenarioId,
          lastTurnIntent: null
      });
  };

  const updateCurrentProgress = (updates: Partial<SOPState>) => {
      if (!currentScenarioId) return;
      
      setSessions(prev => {
          const sess = prev[activeSessionId];
          const currentProgress = sess.scenarioStates[currentScenarioId];
          return {
              ...prev,
              [activeSessionId]: {
                  ...sess,
                  scenarioStates: {
                      ...sess.scenarioStates,
                      [currentScenarioId]: { ...currentProgress, ...updates }
                  }
              }
          }
      });
  };

  const handleStartProcess = () => {
     if (currentScenario && processNodes.length > 0) {
         const currentActiveId = scenarioStates[currentScenario.id]?.activeNodeId;
         const targetNodeId = currentActiveId || processNodes[0].id;
         
         updateCurrentProgress({ 
             isStarted: true,
             activeNodeId: targetNodeId 
         });
         
         if (targetNodeId === processNodes[0].id && (!scenarioStates[currentScenario.id]?.completedNodeIds?.length)) {
            addMessage('system', `[${currentScenario.title}] 流程流转: 开始执行`);
         }
     }
  };

  const handleReset = () => {
      updateActiveSession({
          activeScenarioIds: [],
          currentScenarioId: null,
          scenarioStates: {},
          lastTurnIntent: null,
          guideMessages: [],
          messages: []
      });
  };

  const handleBack = () => {
      if (currentScenarioId) {
          updateCurrentProgress({ isStarted: false });
      } else {
          handleReset();
      }
  };

  const handleManualNavigate = (nodeId: string) => {
    updateCurrentProgress({ activeNodeId: nodeId });
  };

  // --- Logic Evaluation ---

  const evaluateCondition = (condition: Condition): boolean => {
      if (condition.type === 'INTENT') {
          return lastTurnIntent === condition.value;
      }
      const variableId = condition.variableId;
      if (!variableId) return false;
      const contextValue = (context as any)[variableId];
      if (contextValue === undefined) return false;
      const strContextVal = String(contextValue);
      const strTargetVal = condition.value;

      switch(condition.operator) {
          case '>': return Number(strContextVal) > Number(strTargetVal);
          case '<': return Number(strContextVal) < Number(strTargetVal);
          case '!=': return strContextVal !== strTargetVal;
          case 'contains': return strContextVal.includes(strTargetVal);
          case '=': 
          default:
              return strContextVal === strTargetVal;
      }
  };

  const advanceNode = (explicitNextNodeId?: string) => {
      if (!currentScenarioId || !activeNodeId) return;

      const currentNodeIndex = processNodes.findIndex(n => n.id === activeNodeId);
      if (currentNodeIndex === -1) return;

      const nextCompleted = completedNodeIds.includes(activeNodeId) 
          ? completedNodeIds 
          : [...completedNodeIds, activeNodeId];

      let nextNodeId = '';
      if (explicitNextNodeId) {
          nextNodeId = explicitNextNodeId;
      } else if (activeNode?.branches && activeNode.branches.length > 0) {
          for (const branch of activeNode.branches) {
              if (evaluateCondition(branch.condition)) {
                  nextNodeId = branch.targetNodeId;
                  break; 
              }
          }
      }

      if (!nextNodeId) {
          if (currentNodeIndex < processNodes.length - 1) {
              nextNodeId = processNodes[currentNodeIndex + 1].id;
          } else {
             // End of flow
             updateCurrentProgress({ activeNodeId, completedNodeIds: nextCompleted });
             setTimeout(() => addMessage('system', '流程结束'), 1000);
             return;
          }
      }

      updateCurrentProgress({ activeNodeId: nextNodeId, completedNodeIds: nextCompleted });
      
      // Fallback Demo Logic for specific hardcoded scenarios
      if (currentScenarioId === 'sop-001' && activeNodeId === 'node_3' && context.isFrozen && nextNodeId !== 'node_7') {
           setTimeout(() => addMessage('system', '检测到账户异常，请引导客户'), 1000);
      }
  };

  const handleSendScript = (text: string) => {
    addMessage('agent', text);
    const isProcessActive = scenarioStates[currentScenarioId || '']?.isStarted;
    if (isProcessActive) {
        const hasUserInteraction = activeNode?.mockIntents && activeNode.mockIntents.length > 0;
        if (!hasUserInteraction) {
            setTimeout(() => advanceNode(), 1000);
        }
    }
  };

  const handleMockIntentClick = (intent: MockIntent) => {
      addMessage('user', intent.value);
      updateActiveSession({ lastTurnIntent: intent.label }); // Need to update lastTurnIntent

      if (intent.action === 'finish') {
          setSessions(prev => {
              const sess = prev[activeSessionId];
              const p = sess.scenarioStates[currentScenarioId || ''];
              if(!p) return prev;
              const newCompleted = [...p.completedNodeIds, p.activeNodeId];
              
              return {
                  ...prev,
                  [activeSessionId]: {
                      ...sess,
                      lastTurnIntent: intent.label,
                      scenarioStates: {
                          ...sess.scenarioStates,
                          [currentScenarioId!]: { ...p, completedNodeIds: newCompleted }
                      },
                      messages: [...sess.messages, { id: `u_${Date.now()}`, sender: 'user', content: intent.value, timestamp: new Date() }, { id: `s_${Date.now()}`, sender: 'system', content: '会话已结束', timestamp: new Date() }]
                  }
              }
          });
          
      } else if (intent.action === 'jump' && intent.targetNodeId) {
           advanceNode(intent.targetNodeId);
      } else {
           setTimeout(() => advanceNode(), 0); 
      }
  };
  
  const handleTriggerComplaint = () => {
     const guideId = `guide_comp_${Date.now()}`;
     
     // 1. Add User Message with Link
     const userMsg: ChatMessage = {
         id: `u_comp_${Date.now()}`,
         sender: 'user',
         content: '太慢了！我要投诉你们！',
         timestamp: new Date(),
         relatedGuideId: guideId,
         relatedGuideType: GuideMessageType.COMPLAINT
     };

     setSessions(prev => {
         const sess = prev[activeSessionId];
         return {
             ...prev,
             [activeSessionId]: {
                 ...sess,
                 messages: [...sess.messages, userMsg],
                 guideMessages: [...sess.guideMessages, {
                     id: guideId,
                     type: GuideMessageType.COMPLAINT,
                     title: '异常中断：投诉安抚',
                     reason: 'Triggered by Keyword: "投诉"',
                     timestamp: new Date(),
                     interactedScripts: [],
                     scripts: [
                         { label: '安抚', content: '非常抱歉给您带来不好的体验，请您消消气。考虑到您的特殊情况，我这边为您申请加急特殊处理通道。' }
                     ]
                 }]
             }
         }
     });
  };

  const handleTriggerGeneral = () => {
      addMessage('user', '你好，我想咨询一点其他问题。');
      addGuideMessage({
          type: GuideMessageType.GENERAL,
          title: '通用/闲聊指引',
          reason: 'Non-standard Intent',
          content: '非标准化业务场景的通用回复指引。',
          scripts: [
              { label: '询问需求', content: '您好，请问有什么可以帮您？' },
              { label: '礼貌结束', content: '感谢您的来电，祝您生活愉快，再见。' },
              { label: '转接建议', content: '这部分业务建议您咨询相关部门...' }
          ]
      });
  };

  const handleSimulateUserMessage = (text: string) => {
      addMessage('user', text);
  };
  
  const handleSetContext = (action: React.SetStateAction<CustomerContext>) => {
      // Wrapper to update context of active session
      const newContext = typeof action === 'function' ? action(context) : action;
      updateActiveSession({ context: newContext });
  };

  return (
    <div className="flex h-screen w-full bg-slate-50 overflow-hidden flex-col">
      {/* Top Navigation Bar */}
      <div className="h-14 bg-slate-900 text-white flex items-center justify-between px-4 shrink-0 shadow-md z-20">
        <div className="flex items-center gap-2">
           <div className="bg-blue-600 p-1.5 rounded-lg">
             <LayoutDashboard size={20} />
           </div>
           <span className="font-bold text-lg tracking-tight">智能业务流程指引</span>
        </div>
        <div className="flex gap-4">
             <button 
                onClick={() => navigate('/')}
                className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded text-sm transition-colors"
             >
                 <MessageSquareText size={16} /> 工作台
             </button>
             <button 
                onClick={() => navigate('/config')}
                className="flex items-center gap-2 text-slate-300 hover:text-white px-4 py-1.5 rounded text-sm transition-colors hover:bg-slate-800"
             >
                 <FileCog size={16} /> 后台配置
             </button>
        </div>
      </div>

      <div className="flex-1 flex overflow-hidden">
        {/* Left Sidebar: User Profile */}
        <div className="w-64 bg-white border-r border-slate-200 p-6 flex flex-col shrink-0 z-10">
          <div className="flex flex-col items-center mb-8">
            <div className="w-20 h-20 bg-slate-100 rounded-full mb-3 flex items-center justify-center text-slate-300 text-3xl font-light border-4 border-slate-50 shadow-sm relative">
                {context.name[0]}
                <div className="absolute bottom-1 right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
            </div>
            <h2 className="text-xl font-bold text-slate-800">{context.name}</h2>
            <div className="mt-2 bg-amber-100 text-amber-700 px-3 py-0.5 rounded-full text-xs font-bold flex items-center gap-1">
                ✦ {context.level}
            </div>
          </div>

          <div className="space-y-6">
            <div>
               <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">基本资料</h3>
               <div className="space-y-3 text-sm text-slate-600">
                  <div className="flex items-center gap-2">
                     <span className="opacity-50">📱</span> {context.phone}
                  </div>
                  <div className="flex items-center gap-2">
                     <span className="opacity-50">📍</span> {context.address.length > 10 ? context.address.substring(0,10) + '...' : context.address}
                  </div>
                  <div className="flex items-center gap-2">
                     <span className="opacity-50">📧</span> {context.email.length > 15 ? context.email.substring(0,15) + '...' : context.email}
                  </div>
               </div>
            </div>
          </div>
        </div>

        {/* Center: Chat Panel */}
        <div className="flex-1 flex flex-col min-w-0">
           <ChatPanel 
               messages={messages} 
               mockIntents={activeNode?.mockIntents}
               onMockIntentClick={handleMockIntentClick}
               onSendMessage={handleSendScript}
               onJumpToGuide={handleJumpToGuide}
           />
           <SimulationPanel 
              context={context} 
              setContext={handleSetContext}
              onStartSession={handleStartSession}
              onAppendScenario={handleAppendScenario}
              onTriggerComplaint={handleTriggerComplaint}
              onTriggerGeneral={handleTriggerGeneral}
              onSimulateUserMessage={handleSimulateUserMessage}
              onReset={handleReset}
              // Session Management Props
              sessions={Object.values(sessions).map(s => ({
                  id: s.id,
                  customerName: s.context.name,
                  startTime: s.startTime,
                  isOnline: s.isOnline
              }))}
              activeSessionId={activeSessionId}
              onSwitchSession={handleSwitchSession}
              onNewSession={handleNewSession}
              onDeleteSession={handleDeleteSession}
           />
        </div>

        {/* Right Sidebar: SOP Navigator */}
        <ProcessNavigator 
            scenarioId={currentScenarioId || ''}
            nodes={processNodes} 
            activeNodeId={activeNodeId}
            completedNodeIds={completedNodeIds}
            context={context}
            onSendScript={handleSendScript}
            onNavigate={handleManualNavigate}
            isProcessStarted={isProcessStarted}
            onStartProcess={handleStartProcess}
            onBack={handleBack}
            scenarios={activeScenariosList} 
            onSwitchScenario={handleSwitchScenario}
            lastTurnIntent={lastTurnIntent}
            guideMessages={guideMessages}
            onUpdateGuideMessage={handleUpdateGuideMessage}
            scenarioStates={scenarioStates}
            highlightedGuideId={highlightedGuideId}
        />
      </div>
    </div>
  );
}

export default function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Workbench />} />
        <Route path="/config" element={<ProcessConfig />} />
      </Routes>
    </Router>
  );
}
