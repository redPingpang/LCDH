
import React from 'react';
import { Zap, Plus, ChevronDown, Layers, PlusCircle, Trash2, MousePointerClick } from 'lucide-react';
import { ProcessNode, BusinessScenario, Trigger, TriggerType } from '../../../../types';
import { LogicGroup, ConditionTreeRenderer } from './LogicHelpers';

interface EntryConditionsSectionProps {
    node: ProcessNode;
    currentScenario: BusinessScenario | null;
    onUpdateNode: (id: string, field: keyof ProcessNode, value: any) => void;
    onAddTrigger: (nodeId: string, isAction: boolean) => void;
    onDeleteTrigger: (nodeId: string, index: number) => void;
    onUpdateTrigger: (nodeId: string, index: number, field: keyof Trigger | 'condition', subField: any, value?: any) => void;
}

const EntryConditionsSection: React.FC<EntryConditionsSectionProps> = ({ 
    node, 
    currentScenario, 
    onUpdateNode, 
    onAddTrigger, 
    onDeleteTrigger, 
    onUpdateTrigger 
}) => {
    const entryTriggers = node.triggers.filter(t => t.type !== TriggerType.SYSTEM);

    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-6">
                <h4 className="font-bold text-slate-700 flex items-center gap-2">
                    <Zap size={20} className="text-yellow-500 fill-yellow-500" /> 
                    进入触发条件 (Entry Conditions)
                </h4>
                <div className="flex items-center gap-2">
                    <button 
                        onClick={() => onAddTrigger(node.id, false)} 
                        className="bg-yellow-50 text-yellow-700 hover:bg-yellow-100 px-3 py-1.5 rounded-full text-xs font-bold transition-colors flex items-center gap-1"
                    >
                        <Plus size={14} /> 添加条件
                    </button>
                </div>
            </div>
            
            {entryTriggers.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-xl border-2 border-dashed border-slate-200">
                    <p className="text-slate-400 text-sm">暂无进入条件，该节点仅能通过上一节点的顺序流转进入。</p>
                </div>
            ) : (
                <div className="pl-2">
                        <LogicGroup 
                        type={node.triggerLogic || 'OR'} 
                        onToggleType={() => onUpdateNode(node.id, 'triggerLogic', node.triggerLogic === 'AND' ? 'OR' : 'AND')}
                        showConnector={entryTriggers.length > 1}
                        >
                        {entryTriggers.map((trigger, idx) => {
                            // Map visual index back to real index in node.triggers for updates
                            const realIdx = node.triggers.indexOf(trigger);
                            
                            return (
                                <div key={idx} className="relative group/trigger flex items-start gap-2">
                                    {/* Trigger Type Selector */}
                                    <div className="mt-3 shrink-0">
                                        <select 
                                            value={trigger.type} 
                                            onChange={(e) => onUpdateTrigger(node.id, realIdx, 'type', e.target.value)}
                                            className={`appearance-none px-2 py-1.5 rounded text-[10px] font-bold border outline-none cursor-pointer w-16 text-center shadow-sm transition-colors
                                                ${trigger.type === TriggerType.INTENT ? 'bg-amber-100 text-amber-700 border-amber-200 hover:bg-amber-200' : 
                                                    trigger.type === TriggerType.VARIABLE ? 'bg-blue-100 text-blue-700 border-blue-200 hover:bg-blue-200' :
                                                    'bg-indigo-100 text-indigo-700 border-indigo-200 hover:bg-indigo-200'}
                                            `}
                                        >
                                            <option value={TriggerType.INTENT}>意图</option>
                                            <option value={TriggerType.VARIABLE}>变量</option>
                                            <option value={TriggerType.MANUAL}>人工</option>
                                        </select>
                                    </div>

                                    <div className="flex-1 min-w-0">
                                        {/* INTENT TRIGGER UI */}
                                        {trigger.type === TriggerType.INTENT && (
                                            <div className="flex flex-col gap-2 w-full animate-in fade-in slide-in-from-left-1 duration-200">
                                                <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-amber-300 transition-colors w-full relative">
                                                    <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">
                                                        <Zap size={14} className="text-amber-500" />
                                                    </div>
                                                    <select 
                                                        value={trigger.value || ''} 
                                                        onChange={(e) => onUpdateTrigger(node.id, realIdx, 'value', e.target.value)} 
                                                        className="flex-1 appearance-none bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer pl-8"
                                                    >
                                                        <option value="" disabled>选择触发意图</option>
                                                        {currentScenario?.triggers.map((intent) => (<option key={intent} value={intent}>{intent}</option>))}
                                                    </select>
                                                    <div className="absolute right-16 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                                                        <ChevronDown size={14} />
                                                    </div>
                                                    <div className="flex items-center gap-1 border-l border-slate-100 pl-2 ml-2">
                                                            <button 
                                                            onClick={() => {
                                                                // Initialize condition for intent if not exists
                                                                if (!trigger.condition) {
                                                                    onUpdateTrigger(node.id, realIdx, 'condition', null, { 
                                                                        variableId: '', 
                                                                        operator: '=', 
                                                                        value: '',
                                                                        logicOperator: 'AND'
                                                                    });
                                                                }
                                                            }} 
                                                            className={`text-slate-300 hover:text-purple-500 p-1 ${trigger.condition ? 'text-purple-500 bg-purple-50 rounded' : ''}`}
                                                            title="添加附加条件"
                                                        >
                                                            <Layers size={16} />
                                                            </button>
                                                            <button onClick={() => onAddTrigger(node.id, false)} className="text-slate-300 hover:text-blue-500 p-1" title="添加同级条件"><PlusCircle size={16} /></button>
                                                            <button onClick={() => onDeleteTrigger(node.id, realIdx)} className="text-slate-300 hover:text-red-500 p-1" title="删除"><Trash2 size={16} /></button>
                                                    </div>
                                                </div>
                                                
                                                {/* Render sub-condition for Intent if exists */}
                                                {trigger.condition && (
                                                    <div className="ml-8 relative">
                                                        <div className="absolute -left-4 top-0 w-4 h-6 border-b border-l border-slate-300 rounded-bl-lg"></div>
                                                        <div className="bg-slate-50 p-2 rounded-lg border border-dashed border-slate-300">
                                                            <ConditionTreeRenderer 
                                                                condition={trigger.condition}
                                                                variables={currentScenario?.variables || []}
                                                                onChange={(newC) => onUpdateTrigger(node.id, realIdx, 'condition', null, newC)}
                                                                onRemove={() => onUpdateTrigger(node.id, realIdx, 'condition', null, undefined)}
                                                                onAddSibling={() => {}} // Nested add handled by tree
                                                            />
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {/* VARIABLE TRIGGER UI (Tree) */}
                                        {trigger.type === TriggerType.VARIABLE && trigger.condition && (
                                            <ConditionTreeRenderer 
                                                condition={trigger.condition}
                                                variables={currentScenario?.variables || []}
                                                onChange={(newC) => onUpdateTrigger(node.id, realIdx, 'condition', null, newC)}
                                                onRemove={() => onDeleteTrigger(node.id, realIdx)}
                                                onAddSibling={() => onAddTrigger(node.id, false)}
                                            />
                                        )}

                                        {/* MANUAL TRIGGER UI */}
                                        {trigger.type === TriggerType.MANUAL && (
                                            <div className="flex items-center gap-2 p-3 bg-white border border-slate-200 rounded-lg shadow-sm hover:border-blue-300 w-full animate-in fade-in slide-in-from-left-1 duration-200">
                                                <span className="text-sm text-slate-500 italic flex-1 flex items-center gap-2">
                                                    <MousePointerClick size={14} /> 人工点击触发 (无需配置参数)
                                                </span>
                                                <div className="flex items-center gap-1">
                                                    <button onClick={() => onAddTrigger(node.id, false)} className="text-slate-300 hover:text-blue-500 p-1"><PlusCircle size={16} /></button>
                                                    <button onClick={() => onDeleteTrigger(node.id, realIdx)} className="text-slate-300 hover:text-red-500 p-1"><Trash2 size={16} /></button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                        </LogicGroup>
                </div>
            )}
        </div>
    );
};

export default EntryConditionsSection;
