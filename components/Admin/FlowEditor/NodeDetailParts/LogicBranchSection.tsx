
import React from 'react';
import { Split, Zap, ArrowRight, Trash2 } from 'lucide-react';
import { ProcessNode, BusinessScenario, LogicBranch } from '../../../../types';

interface LogicBranchSectionProps {
    node: ProcessNode;
    nodes: ProcessNode[];
    currentScenario: BusinessScenario | null;
    onAddBranch: (nodeId: string) => void;
    onUpdateBranch: (nodeId: string, branchIndex: number, field: keyof LogicBranch | 'condition', subField: any, value?: any) => void;
    onDeleteBranch: (nodeId: string, branchIndex: number) => void;
}

const LogicBranchSection: React.FC<LogicBranchSectionProps> = ({
    node,
    nodes,
    currentScenario,
    onAddBranch,
    onUpdateBranch,
    onDeleteBranch
}) => {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center gap-2 mb-4">
                <Split size={18} className="text-purple-500" />
                <h3 className="font-bold text-slate-700">流转逻辑配置 (Flow Logic)</h3>
            </div>
            
            <div className="bg-slate-50 border border-slate-200 rounded-lg p-4 space-y-4">
                <div className="flex items-center gap-2 text-sm text-slate-600">
                    <span>配置系统执行后的分支跳转逻辑</span>
                </div>
                
                {node.branches?.map((branch, idx) => (
                    <div key={branch.id} className="flex flex-col gap-2 p-3 bg-white border border-slate-200 rounded-lg shadow-sm">
                        <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs font-mono bg-slate-100 px-2 py-1 rounded text-slate-600 font-bold">IF</span>
                            
                            {/* Condition Type Selector */}
                            <select 
                            value={branch.condition.type || 'VARIABLE'}
                            onChange={(e) => onUpdateBranch(node.id, idx, 'condition', 'type', e.target.value)}
                            className="bg-white border border-slate-300 text-xs font-bold rounded px-2 py-1 outline-none text-slate-700 w-24"
                            >
                                <option value="VARIABLE">变量</option>
                                <option value="INTENT">意图</option>
                            </select>

                            {(!branch.condition.type || branch.condition.type === 'VARIABLE') && (
                                <>
                                <select value={branch.condition.variableId} onChange={(e) => onUpdateBranch(node.id, idx, 'condition', 'variableId', e.target.value)} className="bg-white border border-slate-300 text-xs rounded px-2 py-1 outline-none min-w-[120px]">
                                    <option value="" disabled>选择变量</option>
                                    {currentScenario?.variables.map(v => (<option key={v.key} value={v.key}>{v.label} ({v.key})</option>))}
                                </select>
                                <select value={branch.condition.operator} onChange={(e) => onUpdateBranch(node.id, idx, 'condition', 'operator', e.target.value)} className="bg-white border border-slate-300 text-xs rounded px-2 py-1 outline-none w-20 text-center"><option value=">">&gt;</option><option value="<">&lt;</option><option value="=">=</option><option value="!=">!=</option><option value="contains">包含</option></select>
                                </>
                            )}
                            
                            {branch.condition.type === 'INTENT' && (
                                    <div className="flex items-center gap-2 px-2 py-1 bg-amber-50 border border-amber-100 rounded text-amber-700 text-xs font-medium">
                                        <Zap size={10} />
                                        <span>客户意图 =</span>
                                    </div>
                            )}

                            <input type="text" value={branch.condition.value} onChange={(e) => onUpdateBranch(node.id, idx, 'condition', 'value', e.target.value)} className="w-48 border border-slate-300 rounded px-2 py-1 text-xs outline-none" placeholder={branch.condition.type === 'INTENT' ? "输入意图名称 (如: 客户接受挽留)" : "比对值"} />
                            
                            <button onClick={() => onDeleteBranch(node.id, idx)} className="ml-auto text-slate-300 hover:text-red-500"><Trash2 size={14} /></button>
                        </div>
                        <div className="flex items-center gap-2 ml-8">
                                <span className="text-xs font-mono bg-purple-50 text-purple-700 px-2 py-1 rounded border border-purple-100 flex items-center gap-1"><ArrowRight size={10} /> THEN GOTO</span>
                                <select value={branch.targetNodeId} onChange={(e) => onUpdateBranch(node.id, idx, 'targetNodeId', e.target.value)} className="bg-white border border-purple-200 text-purple-700 text-xs rounded px-2 py-1 outline-none font-medium flex-1">
                                    <option value="" disabled>选择跳转节点</option>
                                    {nodes.map(n => (<option key={n.id} value={n.id}>{n.title} (ID: {n.id})</option>))}
                                </select>
                        </div>
                    </div>
                ))}
                <button onClick={() => onAddBranch(node.id)} className="w-full py-2 border border-dashed border-slate-300 text-slate-400 text-xs rounded hover:bg-white hover:border-purple-300 hover:text-purple-500 transition-colors">+ 添加分支条件</button>
            </div>
        </div>
    );
};

export default LogicBranchSection;
