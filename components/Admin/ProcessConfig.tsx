
import React, { useState } from 'react';
import { ProcessNode, NodeType, TriggerType, BusinessScenario, Trigger, Script, Knowledge, LogicBranch, SystemTriggerConfig, ParameterConfig, ScenarioVariable, ComponentDefinition } from '../../types';
import { Save, ArrowLeft, LayoutDashboard, MessageSquareText, FileCog, Settings as SettingsIcon, GitBranch, Box, Layers } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { SCENARIOS, MOCK_INTERFACES, INITIAL_COMPONENTS } from '../../constants';
import ProcessLibrary from './ProcessLibrary';
import ScenarioSettings from './ScenarioSettings';
import FlowEditor from './FlowEditor/index';
import ComponentManager from './ComponentManager';

export const ProcessConfig: React.FC = () => {
  const navigate = useNavigate();
  
  // View State
  const [view, setView] = useState<'library' | 'editor' | 'components'>('library');
  const [scenarios, setScenarios] = useState<BusinessScenario[]>(SCENARIOS);
  const [components, setComponents] = useState<ComponentDefinition[]>(INITIAL_COMPONENTS);
  const [currentScenario, setCurrentScenario] = useState<BusinessScenario | null>(null);
  const [activeTab, setActiveTab] = useState<'settings' | 'flow'>('flow');

  // Editor State
  const [nodes, setNodes] = useState<ProcessNode[]>([]);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);
  
  // New UI State
  const [nodeSearchTerm, setNodeSearchTerm] = useState('');
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);

  const handleEditScenario = (scenario: BusinessScenario) => {
      setCurrentScenario(scenario);
      setNodes(JSON.parse(JSON.stringify(scenario.nodes))); // Deep copy
      setSelectedNodeId(scenario.nodes[0]?.id || null);
      setView('editor');
      setActiveTab('flow');
      setNodeSearchTerm(''); // Reset search
  };

  const handleCreateScenario = () => {
      const newScenario: BusinessScenario = {
          id: `sop-${Date.now()}`,
          title: '新建业务流程',
          description: '',
          tags: ['草稿'],
          updatedAt: new Date().toLocaleDateString(),
          usageCount: 0,
          triggers: [],
          variables: [],
          nodes: [{
              id: 'node_1',
              title: '开始节点',
              type: NodeType.INTERACTION,
              triggers: [],
              scripts: [],
              knowledge: []
          }]
      };
      setScenarios([...scenarios, newScenario]);
      handleEditScenario(newScenario);
  };

  const handleDuplicateScenario = (e: React.MouseEvent, scenario: BusinessScenario) => {
      e.stopPropagation();
      const newScenario: BusinessScenario = {
          ...JSON.parse(JSON.stringify(scenario)),
          id: `sop-${Date.now()}`,
          title: `${scenario.title} (副本)`,
          tags: [...scenario.tags, '副本'],
          updatedAt: new Date().toLocaleDateString(),
          usageCount: 0
      };
      setScenarios([...scenarios, newScenario]);
  };

  // --- Import / Export Handlers ---

  const handleImportScenarios = (event: React.ChangeEvent<HTMLInputElement>) => {
      const file = event.target.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const content = e.target?.result as string;
          const importedData = JSON.parse(content);
          const scenariosToImport = Array.isArray(importedData) ? importedData : [importedData];
          const validScenarios = scenariosToImport.filter((s: any) => s.title && Array.isArray(s.nodes));
          
          if (validScenarios.length === 0) {
              alert('导入失败：文件中未包含有效的业务场景数据。');
              return;
          }

          const processedScenarios = validScenarios.map((s: BusinessScenario) => ({
              ...s,
              id: `sop-imp-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
              title: `${s.title} (导入)`,
              updatedAt: new Date().toLocaleDateString()
          }));

          setScenarios(prev => [...prev, ...processedScenarios]);
          alert(`成功导入 ${processedScenarios.length} 个业务场景。`);
        } catch (err) {
          console.error(err);
          alert('导入失败：JSON 文件格式错误。');
        }
      };
      reader.readAsText(file);
      event.target.value = '';
  };


  const handleUpdateNode = (id: string, field: keyof ProcessNode, value: any) => {
    setNodes(prev => prev.map(n => n.id === id ? { ...n, [field]: value } : n));
  };

  // Helper to infer node type based on triggers
  const deriveNodeType = (triggers: Trigger[]): NodeType => {
      return triggers.some(t => t.type === TriggerType.SYSTEM) 
        ? NodeType.SYSTEM_CHECK 
        : NodeType.INTERACTION;
  };

  // --- Handlers for Basic Settings (Variables & Scenario Info) ---

  const handleUpdateScenario = (field: keyof BusinessScenario, value: any) => {
      if (!currentScenario) return;
      setCurrentScenario({ ...currentScenario, [field]: value });
  };
  
  const handleAddScenarioTrigger = (trigger: string) => {
      if (!currentScenario || !trigger) return;
      if (currentScenario.triggers.includes(trigger)) return;
      const newTriggers = [...currentScenario.triggers, trigger];
      handleUpdateScenario('triggers', newTriggers);
  };

  const handleDeleteScenarioTrigger = (triggerToDelete: string) => {
      if (!currentScenario) return;
      const newTriggers = currentScenario.triggers.filter(t => t !== triggerToDelete);
      handleUpdateScenario('triggers', newTriggers);
  };

  const handleAddVariable = () => {
      if (!currentScenario) return;
      const newVar: ScenarioVariable = { key: 'newVar', label: '新变量', type: 'String', category: 'Basic', description: '请描述变量用途' };
      setCurrentScenario({
          ...currentScenario,
          variables: [...currentScenario.variables, newVar]
      });
  };

  const handleUpdateVariable = (index: number, field: keyof ScenarioVariable, value: any) => {
      if (!currentScenario) return;
      const newVars = [...currentScenario.variables];
      newVars[index] = { ...newVars[index], [field]: value };
      setCurrentScenario({ ...currentScenario, variables: newVars });
  };

  const handleDeleteVariable = (index: number) => {
      if (!currentScenario) return;
      const newVars = currentScenario.variables.filter((_, i) => i !== index);
      setCurrentScenario({ ...currentScenario, variables: newVars });
  };

  // --- Handlers for Flow Editor ---

  // Drag and Drop
  const handleDragStart = (e: React.DragEvent, index: number) => {
    e.dataTransfer.setData('nodeIndex', index.toString());
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault(); 
  };

  const handleDrop = (e: React.DragEvent, index: number) => {
    const draggedIndexStr = e.dataTransfer.getData('nodeIndex');
    if (!draggedIndexStr) return;
    if (nodeSearchTerm) return; // Disable drag drop if searching

    const draggedIndex = parseInt(draggedIndexStr);
    if (isNaN(draggedIndex) || draggedIndex === index) return;
    
    const newNodes = [...nodes];
    const [draggedNode] = newNodes.splice(draggedIndex, 1);
    newNodes.splice(index, 0, draggedNode);
    setNodes(newNodes);
  };

  // Add Node
  const handleAddNode = () => {
      const newNode: ProcessNode = {
          id: `node_${Date.now()}`,
          title: '新节点',
          description: '请配置节点描述',
          type: NodeType.INTERACTION,
          triggers: [],
          scripts: [],
          knowledge: []
      };
      setNodes(prev => [...prev, newNode]);
      setSelectedNodeId(newNode.id);
      setNodeSearchTerm('');
  };

  // Trigger Delete Modal
  const requestDeleteNode = (id: string) => {
      setDeleteTargetId(id);
  };

  // Confirm Delete Action
  const confirmDeleteNode = () => {
      if (!deleteTargetId) return;
      
      setNodes(prev => {
          const newNodes = prev.filter(n => n.id !== deleteTargetId);
          if (selectedNodeId === deleteTargetId) {
             setSelectedNodeId(newNodes.length > 0 ? newNodes[0].id : null);
          }
          return newNodes;
      });
      setDeleteTargetId(null);
  };

  // Triggers
  const handleAddTrigger = (nodeId: string, isAction: boolean = false) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      
      const newTrigger: Trigger = isAction 
        ? { type: TriggerType.SYSTEM, value: 'check_api', systemConfig: { mode: 'template', actionType: 'API', inputs: [], outputs: [] } }
        : { type: TriggerType.INTENT, value: '' };

      const newTriggers = [...node.triggers, newTrigger];
      const newType = deriveNodeType(newTriggers);
      setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, triggers: newTriggers, type: newType } : n));
  };

  const handleUpdateTrigger = (nodeId: string, index: number, field: keyof Trigger | 'condition', subField: any, value?: any) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newTriggers = [...node.triggers];
     
     if (field === 'condition') {
         // Update Condition
         newTriggers[index] = {
             ...newTriggers[index],
             condition: {
                 ...newTriggers[index].condition!,
                 [subField]: value
             }
         };
     } else {
         // Update top-level field
         newTriggers[index] = { ...newTriggers[index], [field]: subField };
         
         // Handle Type switching init
         if (field === 'type') {
             if (subField === TriggerType.VARIABLE && !newTriggers[index].condition) {
                 newTriggers[index].condition = { variableId: '', operator: '=', value: '' };
                 delete newTriggers[index].value;
             }
             if (subField === TriggerType.MANUAL) {
                 delete newTriggers[index].value;
                 delete newTriggers[index].condition;
             }
         }
     }
     
     const newType = deriveNodeType(newTriggers);
     setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, triggers: newTriggers, type: newType } : n));
  };

  const handleUpdateSystemConfig = (nodeId: string, triggerIndex: number, field: keyof SystemTriggerConfig, value: any) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      const newTriggers = [...node.triggers];
      const currentConfig = newTriggers[triggerIndex].systemConfig || { mode: 'custom', actionType: 'API', inputs: [], outputs: [] };
      
      // If switching to template, auto-fill
      if (field === 'interfaceId') {
          const iface = MOCK_INTERFACES.find(i => i.id === value);
          if (iface) {
              newTriggers[triggerIndex].systemConfig = {
                  ...currentConfig,
                  interfaceId: value,
                  interfaceName: iface.name,
                  url: iface.url,
                  method: iface.method as any,
                  inputs: iface.inputs.map(i => ({...i, required: i.required || false})),
                  outputs: iface.outputs
              };
          }
      } else {
          newTriggers[triggerIndex].systemConfig = {
              ...currentConfig,
              [field]: value
          };
      }
      handleUpdateNode(nodeId, 'triggers', newTriggers);
  };
  
  // Handlers for Inputs/Outputs in System Config
  const handleAddParam = (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs') => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      const newTriggers = [...node.triggers];
      const config = newTriggers[triggerIndex].systemConfig || { mode: 'custom', actionType: 'API', inputs: [], outputs: [] };
      const newParams = [...(config[paramType] || [])];
      newParams.push({ name: '', type: 'String', required: false, description: '' });
      
      newTriggers[triggerIndex].systemConfig = { ...config, [paramType]: newParams };
      handleUpdateNode(nodeId, 'triggers', newTriggers);
  };
  
  const handleUpdateParam = (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number, field: keyof ParameterConfig, value: any) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      const newTriggers = [...node.triggers];
      const config = newTriggers[triggerIndex].systemConfig!;
      const newParams = [...(config[paramType] || [])];
      newParams[paramIndex] = { ...newParams[paramIndex], [field]: value };
      
      newTriggers[triggerIndex].systemConfig = { ...config, [paramType]: newParams };
      handleUpdateNode(nodeId, 'triggers', newTriggers);
  };

  const handleDeleteParam = (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      const newTriggers = [...node.triggers];
      const config = newTriggers[triggerIndex].systemConfig!;
      const newParams = (config[paramType] || []).filter((_, i) => i !== paramIndex);
      
      newTriggers[triggerIndex].systemConfig = { ...config, [paramType]: newParams };
      handleUpdateNode(nodeId, 'triggers', newTriggers);
  };


  const handleDeleteTrigger = (nodeId: string, index: number) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newTriggers = node.triggers.filter((_, i) => i !== index);
     const newType = deriveNodeType(newTriggers);
     setNodes(prev => prev.map(n => n.id === nodeId ? { ...n, triggers: newTriggers, type: newType } : n));
  };

  // Scripts
  const handleAddScript = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    const newScript: Script = { id: `s_${Date.now()}`, label: '', content: '' };
    handleUpdateNode(nodeId, 'scripts', [...node.scripts, newScript]);
  };

  const handleUpdateScript = (nodeId: string, index: number, field: keyof Script | 'condition', subField: any, value?: any) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newScripts = [...node.scripts];
     
     if (field === 'condition') {
         const prevCondition = newScripts[index].condition || { type: 'VARIABLE', operator: '=', value: '' };
         if (subField === null && value === null) {
              delete newScripts[index].condition;
         } else if (subField === 'init') {
              newScripts[index].condition = { type: 'VARIABLE', variableId: '', operator: '=', value: '' };
         } else {
              newScripts[index].condition = {
                  ...prevCondition,
                  [subField]: value
              };
         }
     } else {
         newScripts[index] = { ...newScripts[index], [field]: subField };
     }
     
     handleUpdateNode(nodeId, 'scripts', newScripts);
  };

  const handleDeleteScript = (nodeId: string, index: number) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newScripts = node.scripts.filter((_, i) => i !== index);
     handleUpdateNode(nodeId, 'scripts', newScripts);
  };

  // Knowledge
  const handleAddKnowledge = (nodeId: string) => {
    const node = nodes.find(n => n.id === nodeId);
    if (!node) return;
    const newKnowledge: Knowledge = { id: `k_${Date.now()}`, title: '', url: '' };
    handleUpdateNode(nodeId, 'knowledge', [...(node.knowledge || []), newKnowledge]);
  };

  const handleUpdateKnowledge = (nodeId: string, index: number, field: keyof Knowledge, value: any) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newKnowledge = [...(node.knowledge || [])];
     newKnowledge[index] = { ...newKnowledge[index], [field]: value };
     handleUpdateNode(nodeId, 'knowledge', newKnowledge);
  };

  const handleDeleteKnowledge = (nodeId: string, index: number) => {
     const node = nodes.find(n => n.id === nodeId);
     if (!node) return;
     const newKnowledge = (node.knowledge || []).filter((_, i) => i !== index);
     handleUpdateNode(nodeId, 'knowledge', newKnowledge);
  };

  // Logic Branches
  const handleAddBranch = (nodeId: string) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node) return;
      const newBranch: LogicBranch = { 
          id: `b_${Date.now()}`, 
          condition: { type: 'VARIABLE', variableId: '', operator: '=', value: '' },
          targetNodeId: ''
      };
      handleUpdateNode(nodeId, 'branches', [...(node.branches || []), newBranch]);
  };

  const handleUpdateBranch = (nodeId: string, branchIndex: number, field: keyof LogicBranch | 'condition', subField: any, value?: any) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node || !node.branches) return;
      
      const newBranches = [...node.branches];
      if (field === 'condition' && value !== undefined) {
          const updatedCondition = { ...newBranches[branchIndex].condition, [subField]: value };
          if (subField === 'type') {
             updatedCondition.value = '';
             if (value === 'INTENT') {
                 delete updatedCondition.variableId;
                 delete updatedCondition.operator;
                 updatedCondition.operator = '=';
             } else {
                 updatedCondition.operator = '=';
             }
          }
          newBranches[branchIndex] = {
              ...newBranches[branchIndex],
              condition: updatedCondition
          };
      } else {
           newBranches[branchIndex] = {
               ...newBranches[branchIndex],
               [field]: subField 
           }
      }
      handleUpdateNode(nodeId, 'branches', newBranches);
  };

  const handleDeleteBranch = (nodeId: string, branchIndex: number) => {
      const node = nodes.find(n => n.id === nodeId);
      if (!node || !node.branches) return;
      const newBranches = node.branches.filter((_, i) => i !== branchIndex);
      handleUpdateNode(nodeId, 'branches', newBranches);
  };
  
  // --- Component Manager Handlers ---
  const handleAddComponent = (comp: ComponentDefinition) => {
      setComponents(prev => [...prev, comp]);
  };

  const handleUpdateComponent = (id: string, updatedComp: ComponentDefinition) => {
      setComponents(prev => prev.map(c => c.id === id ? updatedComp : c));
  };

  const handleDeleteComponent = (id: string) => {
      setComponents(prev => prev.filter(c => c.id !== id));
  };


  const renderEditor = () => {
    return (
      <div className="flex flex-col h-full bg-slate-100 relative">
           {/* Editor Toolbar */}
           <header className="bg-white border-b border-slate-200 px-6 py-3 flex items-center justify-between shadow-sm shrink-0 z-20">
              <div className="flex items-center gap-4">
                  <button onClick={() => setView('library')} className="hover:bg-slate-100 p-2 rounded-full transition-colors text-slate-500">
                      <ArrowLeft size={20} />
                  </button>
                  <div>
                      <h1 className="text-base font-bold flex items-center gap-2 text-slate-800">
                        {currentScenario?.title}
                        <span className="px-2 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-100 text-[10px] font-mono">v1.0.2</span>
                      </h1>
                  </div>
              </div>
              <div className="flex items-center gap-3">
                 <button className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-1.5 rounded-lg text-sm transition-all shadow-sm flex items-center gap-2 font-medium">
                     <Save size={16} /> 保存配置
                 </button>
              </div>
           </header>

           {/* Editor Tabs */}
           <div className="bg-white border-b border-slate-200 px-6 flex items-center gap-8 text-sm shrink-0">
                <button 
                    onClick={() => setActiveTab('settings')}
                    className={`py-3 border-b-2 transition-all flex items-center gap-2 ${activeTab === 'settings' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
                >
                   <SettingsIcon size={16} /> 基础配置
                </button>
                <button 
                    onClick={() => setActiveTab('flow')}
                    className={`py-3 border-b-2 transition-all flex items-center gap-2 ${activeTab === 'flow' ? 'border-blue-600 text-blue-600 font-bold' : 'border-transparent text-slate-500 hover:text-slate-800 hover:border-slate-300'}`}
                >
                   <GitBranch size={16} /> 流程设计
                </button>
           </div>

           {/* Tab Content */}
           <div className="flex-1 overflow-hidden relative bg-slate-50/50">
               {activeTab === 'settings' && (
                   <div className="absolute inset-0 overflow-y-auto custom-scrollbar">
                       <ScenarioSettings 
                          scenario={currentScenario}
                          onUpdate={handleUpdateScenario}
                          onAddTrigger={handleAddScenarioTrigger}
                          onDeleteTrigger={handleDeleteScenarioTrigger}
                          onAddVariable={handleAddVariable}
                          onUpdateVariable={handleUpdateVariable}
                          onDeleteVariable={handleDeleteVariable}
                       />
                   </div>
               )}

               {activeTab === 'flow' && (
                   <FlowEditor 
                      nodes={nodes}
                      selectedNodeId={selectedNodeId}
                      currentScenario={currentScenario}
                      availableComponents={components}
                      nodeSearchTerm={nodeSearchTerm}
                      deleteTargetId={deleteTargetId}
                      
                      onNodeSearchChange={setNodeSearchTerm}
                      onSelectNode={setSelectedNodeId}
                      onDragStart={handleDragStart}
                      onDragOver={handleDragOver}
                      onDrop={handleDrop}
                      onAddNode={handleAddNode}
                      onRequestDeleteNode={requestDeleteNode}
                      onCancelDelete={() => setDeleteTargetId(null)}
                      onConfirmDelete={confirmDeleteNode}

                      // Pass down all logic handlers
                      onUpdateNode={handleUpdateNode}
                      onAddTrigger={handleAddTrigger}
                      onDeleteTrigger={handleDeleteTrigger}
                      onUpdateTrigger={handleUpdateTrigger}
                      onUpdateSystemConfig={handleUpdateSystemConfig}
                      onAddParam={handleAddParam}
                      onUpdateParam={handleUpdateParam}
                      onDeleteParam={handleDeleteParam}
                      onAddScript={handleAddScript}
                      onUpdateScript={handleUpdateScript}
                      onDeleteScript={handleDeleteScript}
                      onAddKnowledge={handleAddKnowledge}
                      onUpdateKnowledge={handleUpdateKnowledge}
                      onDeleteKnowledge={handleDeleteKnowledge}
                      onAddBranch={handleAddBranch}
                      onUpdateBranch={handleUpdateBranch}
                      onDeleteBranch={handleDeleteBranch}
                   />
               )}
           </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col h-screen w-full bg-slate-50">
      {/* Top Navigation Bar */}
      <div className="h-14 bg-slate-900 text-white flex items-center justify-between px-4 shrink-0 shadow-md z-30">
        <div className="flex items-center gap-2">
           <div className="bg-blue-600 p-1.5 rounded-lg">
             <LayoutDashboard size={20} />
           </div>
           <span className="font-bold text-lg tracking-tight">智能业务流程指引</span>
        </div>
        
        {/* Main View Switcher */}
        <div className="flex bg-slate-800 rounded-lg p-1 gap-1">
             <button 
                onClick={() => setView('library')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === 'library' || view === 'editor' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
             >
                 <Layers size={14} /> 场景库
             </button>
             <button 
                onClick={() => setView('components')}
                className={`flex items-center gap-2 px-3 py-1.5 rounded text-xs font-medium transition-colors ${view === 'components' ? 'bg-slate-700 text-white shadow-sm' : 'text-slate-400 hover:text-white'}`}
             >
                 <Box size={14} /> 组件库
             </button>
        </div>

        <div className="flex gap-4">
             <button 
                onClick={() => navigate('/')}
                className="flex items-center gap-2 text-slate-300 hover:text-white px-4 py-1.5 rounded text-sm transition-colors hover:bg-slate-800"
             >
                 <MessageSquareText size={16} /> 工作台
             </button>
             <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 px-4 py-1.5 rounded text-sm transition-colors">
                 <FileCog size={16} /> 后台配置
             </button>
        </div>
      </div>

      <div className="flex-1 overflow-hidden relative">
         {view === 'library' && (
             <ProcessLibrary 
                scenarios={scenarios}
                onCreate={handleCreateScenario}
                onEdit={handleEditScenario}
                onDuplicate={handleDuplicateScenario}
                onImport={handleImportScenarios}
             />
         )}
         
         {view === 'editor' && renderEditor()}
         
         {view === 'components' && (
             <ComponentManager 
                 components={components}
                 onAdd={handleAddComponent}
                 onUpdate={handleUpdateComponent}
                 onDelete={handleDeleteComponent}
             />
         )}
      </div>
    </div>
  );
};
