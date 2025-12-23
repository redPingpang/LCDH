import React from 'react';
import { Search, GripVertical, Trash2, Zap, MousePointerClick, Settings as SettingsIcon, Database, ArrowRight, Plus } from 'lucide-react';
import { ProcessNode, NodeType, TriggerType } from '../../../types';

interface NodeListProps {
    nodes: ProcessNode[];
    selectedNodeId: string | null;
    searchTerm: string;
    onSearchChange: (term: string) => void;
    onSelect: (nodeId: string) => void;
    onDragStart: (e: React.DragEvent, index: number) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent, index: number) => void;
    onDeleteRequest: (nodeId: string) => void;
    onAdd: () => void;
}

const NodeList: React.FC<NodeListProps> = ({
    nodes,
    selectedNodeId,
    searchTerm,
    onSearchChange,
    onSelect,
    onDragStart,
    onDragOver,
    onDrop,
    onDeleteRequest,
    onAdd
}) => {
    // Filter nodes for the sidebar based on search
    const filteredNodes = nodes.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        n.id.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
      <div className="w-80 bg-white border-r border-slate-200 flex flex-col shrink-0">
         {/* Sidebar Header with Search */}
         <div className="p-4 border-b bg-slate-50 space-y-3">
             <div className="flex justify-between items-center">
                <span className="font-semibold text-slate-700">流程节点</span>
                <span className="text-xs text-slate-400">{nodes.length} 个节点</span>
             </div>
             <div className="relative">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
                <input 
                    type="text" 
                    placeholder="搜索节点名称/ID..." 
                    value={searchTerm}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-9 pr-3 py-1.5 text-xs border border-slate-200 rounded-md focus:outline-none focus:border-blue-500 focus:ring-1 focus:ring-blue-500/20 bg-white transition-all"
                />
             </div>
         </div>

         {/* Node List */}
         <div className="flex-1 overflow-y-auto p-3 space-y-3 custom-scrollbar">
             {filteredNodes.length === 0 ? (
                <div className="text-center py-8 text-slate-400 text-xs">
                    未找到匹配节点
                </div>
             ) : (
                 filteredNodes.map((node, index) => {
                     // NOTE: index passed to handlers must be the REAL index in 'nodes', not the filtered index
                     const realIndex = nodes.findIndex(n => n.id === node.id);
                     // Filter out SYSTEM triggers to determine if we show "System" badge or "Sequential"
                     const uniqueTriggerTypes = Array.from(new Set(node.triggers.filter(t => t.type !== TriggerType.SYSTEM).map(t => t.type)));
                     
                     return (
                         <div 
                            key={node.id} 
                            draggable={!searchTerm} // Disable drag when searching
                            onDragStart={(e) => onDragStart(e, realIndex)} 
                            onDragOver={onDragOver} 
                            onDrop={(e) => onDrop(e, realIndex)} 
                            onClick={() => onSelect(node.id)} 
                            className={`relative p-3 pl-4 rounded-lg border cursor-pointer transition-all group shadow-sm ${selectedNodeId === node.id ? 'border-blue-500 bg-blue-50/50 ring-1 ring-blue-500' : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-md'}`}
                        >
                            <div className={`absolute left-0 top-0 bottom-0 w-1 rounded-l-lg ${node.type === NodeType.INTERACTION ? 'bg-blue-500' : 'bg-purple-500'}`}></div>
                            <div className="flex items-start gap-3">
                                <div className={`mt-1 text-slate-300 group-hover:text-slate-500 ${!searchTerm ? 'cursor-grab active:cursor-grabbing' : 'cursor-default opacity-50'}`}>
                                    <GripVertical size={14} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex justify-between items-start">
                                        <div className={`font-bold text-sm truncate ${selectedNodeId === node.id ? 'text-blue-700' : 'text-slate-700'}`}>{realIndex + 1}. {node.title}</div>
                                        <button 
                                            onClick={(e) => { e.stopPropagation(); onDeleteRequest(node.id); }} 
                                            className="text-slate-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity p-0.5 rounded cursor-pointer"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                    <div className="text-xs text-slate-500 mt-1 line-clamp-1">{node.description || '无描述'}</div>
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {uniqueTriggerTypes.length > 0 ? (uniqueTriggerTypes.map((type, i) => (<span key={i} className={`text-[10px] px-1.5 py-0.5 rounded border font-medium flex items-center gap-1 ${type === TriggerType.INTENT ? 'bg-amber-50 text-amber-700 border-amber-100' : type === TriggerType.MANUAL ? 'bg-indigo-50 text-indigo-700 border-indigo-100' : type === TriggerType.VARIABLE ? 'bg-purple-50 text-purple-700 border-purple-100' : 'bg-teal-50 text-teal-700 border-teal-100'}`}>{type === TriggerType.INTENT && <Zap size={8} />}{type === TriggerType.MANUAL && <MousePointerClick size={8} />}{type === TriggerType.SYSTEM && <SettingsIcon size={8} />}{type === TriggerType.VARIABLE && <Database size={8} />}{type === TriggerType.INTENT ? '意图' : type === TriggerType.MANUAL ? '人工' : type === TriggerType.VARIABLE ? '变量' : '系统'}</span>))) : (<span className="text-[10px] px-1.5 py-0.5 rounded border font-medium bg-slate-50 text-slate-400 border-slate-100 flex items-center gap-1"><ArrowRight size={8} /> 顺序</span>)}
                                    </div>
                                </div>
                            </div>
                         </div>
                     );
                 })
             )}
         </div>
         <div className="p-4 border-t border-slate-200 bg-slate-50"><button onClick={onAdd} className="w-full py-2 bg-white border border-dashed border-slate-300 rounded-lg text-slate-500 text-sm font-medium hover:border-blue-500 hover:text-blue-600 hover:bg-blue-50 transition-all flex items-center justify-center gap-2"><Plus size={16} /> 添加新节点</button></div>
      </div>
    );
};

export default NodeList;