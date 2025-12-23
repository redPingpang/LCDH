
import React from 'react';
import { MessageSquare, Trash2, Split, BookOpen, Link as LinkIcon } from 'lucide-react';
import { ProcessNode, BusinessScenario, Script, Knowledge } from '../../../../types';

interface InteractionSectionProps {
    node: ProcessNode;
    currentScenario: BusinessScenario | null;
    onAddScript: (nodeId: string) => void;
    onUpdateScript: (nodeId: string, index: number, field: keyof Script | 'condition', subField: any, value?: any) => void;
    onDeleteScript: (nodeId: string, index: number) => void;
    onAddKnowledge: (nodeId: string) => void;
    onUpdateKnowledge: (nodeId: string, index: number, field: keyof Knowledge, value: any) => void;
    onDeleteKnowledge: (nodeId: string, index: number) => void;
}

const InteractionSection: React.FC<InteractionSectionProps> = ({
    node,
    currentScenario,
    onAddScript,
    onUpdateScript,
    onDeleteScript,
    onAddKnowledge,
    onUpdateKnowledge,
    onDeleteKnowledge
}) => {
    return (
        <>
            {/* Scripts */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2"><MessageSquare size={18} className="text-blue-500" /> 话术配置 (Scripts)</h3>
                    <button onClick={() => onAddScript(node.id)} className="text-xs font-medium text-blue-600 hover:bg-blue-50 px-3 py-1.5 rounded-full transition-colors">+ 添加话术</button>
                </div>
                <div className="space-y-4">
                    {node.scripts.map((script, idx) => (
                        <div key={script.id} className="group relative">
                            <div className="absolute top-4 left-0 -ml-3 w-6 h-6 bg-white border border-slate-200 rounded-full flex items-center justify-center text-xs text-slate-400 shadow-sm z-10">{idx + 1}</div>
                            <div className="ml-4 bg-slate-50 rounded-2xl rounded-tl-none border border-slate-200 p-4 hover:shadow-md hover:bg-white transition-all">
                                <div className="flex justify-between items-center mb-2">
                                    <input value={script.label} onChange={(e) => onUpdateScript(node.id, idx, 'label', e.target.value)} className="font-bold text-sm text-slate-700 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none w-1/3" placeholder="话术标签 (如: 挽留话术)" />
                                    <button onClick={() => onDeleteScript(node.id, idx)} className="text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={14} /></button>
                                </div>
                                <textarea value={script.content} onChange={(e) => onUpdateScript(node.id, idx, 'content', e.target.value)} rows={3} className="w-full text-sm text-slate-600 bg-transparent outline-none resize-none placeholder:text-slate-400 mb-3" placeholder="请输入话术内容。支持使用 {变量名} 插入动态数据..." />
                                
                                {/* Condition Editor for Script */}
                                <div className="border-t border-slate-200 pt-2 flex items-center gap-2">
                                    <div className="text-[10px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                                        <Split size={10} /> 展示条件:
                                    </div>
                                    {script.condition ? (
                                        <div className="flex items-center gap-2 flex-1">
                                            <select 
                                            value={script.condition.variableId} 
                                            onChange={(e) => onUpdateScript(node.id, idx, 'condition', 'variableId', e.target.value)} 
                                            className="bg-white border border-slate-200 text-xs rounded px-2 py-1 outline-none min-w-[100px]"
                                            >
                                                <option value="" disabled>选择变量</option>
                                                {currentScenario?.variables.map(v => (<option key={v.key} value={v.key}>{v.label}</option>))}
                                            </select>
                                            <select 
                                            value={script.condition.operator} 
                                            onChange={(e) => onUpdateScript(node.id, idx, 'condition', 'operator', e.target.value)} 
                                            className="bg-white border border-slate-200 text-xs rounded px-2 py-1 outline-none w-16 text-center"
                                            >
                                                <option value=">">&gt;</option><option value="<">&lt;</option><option value="=">=</option><option value="!=">!=</option><option value="contains">包含</option>
                                            </select>
                                            <input 
                                            type="text" 
                                            value={script.condition.value} 
                                            onChange={(e) => onUpdateScript(node.id, idx, 'condition', 'value', e.target.value)} 
                                            className="border border-slate-200 rounded px-2 py-1 text-xs outline-none w-24" 
                                            placeholder="值" 
                                            />
                                            <button onClick={() => onUpdateScript(node.id, idx, 'condition', null, null)} className="ml-auto text-slate-400 hover:text-red-500 text-xs underline">移除条件</button>
                                        </div>
                                    ) : (
                                        <button 
                                        onClick={() => onUpdateScript(node.id, idx, 'condition', 'init', null)}
                                        className="text-xs text-blue-500 hover:text-blue-700 font-medium"
                                        >
                                            + 添加展示条件
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    ))}
                    {node.scripts.length === 0 && <div className="text-center py-8 border-2 border-dashed border-slate-100 rounded-lg text-slate-400 text-sm">暂无话术，请点击右上角添加</div>}
                </div>
            </div>

            {/* Knowledge */}
            <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-slate-700 flex items-center gap-2"><BookOpen size={18} className="text-orange-500" /> 知识库引用 (Knowledge)</h3>
                    <button onClick={() => onAddKnowledge(node.id)} className="text-xs font-medium text-orange-600 hover:bg-orange-50 px-3 py-1.5 rounded-full transition-colors">+ 关联知识</button>
                </div>
                <div className="space-y-2">
                    {node.knowledge?.map((k, idx) => (
                        <div key={k.id} className="flex items-center gap-2 p-2 bg-slate-50 border border-slate-200 rounded-lg">
                            <LinkIcon size={14} className="text-slate-400" />
                            <input value={k.title} onChange={(e) => onUpdateKnowledge(node.id, idx, 'title', e.target.value)} className="flex-1 bg-transparent text-sm outline-none font-medium text-slate-700" placeholder="知识标题" />
                            <div className="w-px h-4 bg-slate-300 mx-1"></div>
                            <input value={k.url} onChange={(e) => onUpdateKnowledge(node.id, idx, 'url', e.target.value)} className="flex-1 bg-transparent text-xs outline-none text-blue-600" placeholder="URL 链接" />
                            <button onClick={() => onDeleteKnowledge(node.id, idx)} className="text-slate-400 hover:text-red-500 p-1"><Trash2 size={14} /></button>
                        </div>
                    ))}
                    {(!node.knowledge || node.knowledge.length === 0) && <div className="text-sm text-slate-400 italic">未关联任何知识库条目。</div>}
                </div>
            </div>
        </>
    );
};

export default InteractionSection;
