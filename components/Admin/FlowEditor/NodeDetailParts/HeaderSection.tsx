
import React from 'react';
import { Trash2 } from 'lucide-react';
import { ProcessNode, ComponentDefinition } from '../../../../types';

interface HeaderSectionProps {
    node: ProcessNode;
    availableComponents: ComponentDefinition[];
    onUpdateNode: (id: string, field: keyof ProcessNode, value: any) => void;
    onRequestDelete: (id: string) => void;
}

const HeaderSection: React.FC<HeaderSectionProps> = ({ node, availableComponents, onUpdateNode, onRequestDelete }) => {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex justify-between items-start mb-6">
                <div className="flex-1 mr-8">
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1 block">节点名称</label>
                    <input type="text" value={node.title} onChange={(e) => onUpdateNode(node.id, 'title', e.target.value)} className="w-full text-xl font-bold text-slate-800 border-b border-transparent hover:border-slate-200 focus:border-blue-500 outline-none bg-transparent placeholder:text-slate-300 transition-colors" placeholder="请输入节点名称" />
                </div>
                <div className="flex items-center gap-3">
                    <span className="px-2 py-1 bg-slate-100 text-slate-500 text-xs font-mono rounded border border-slate-200">ID: {node.id}</span>
                    <button onClick={() => onRequestDelete(node.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" title="删除节点"><Trash2 size={18} /></button>
                </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">节点描述</label>
                    <input value={node.description} onChange={(e) => onUpdateNode(node.id, 'description', e.target.value)} className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none" placeholder="简要描述该节点的功能（用于流程图展示）" />
                </div>
                <div>
                    <label className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2 block">组件展示 (Result Component)</label>
                    <select 
                        value={node.resultComponent || ''} 
                        onChange={(e) => onUpdateNode(node.id, 'resultComponent', e.target.value)}
                        className="w-full border border-slate-200 rounded-lg px-4 py-2 text-sm focus:ring-2 focus:ring-blue-100 focus:border-blue-400 outline-none bg-white"
                    >
                        <option value="">默认 (无特殊组件)</option>
                        {availableComponents.map(comp => (
                            <option key={comp.id} value={comp.key}>{comp.name} ({comp.key})</option>
                        ))}
                    </select>
                </div>
            </div>
        </div>
    );
};

export default HeaderSection;
