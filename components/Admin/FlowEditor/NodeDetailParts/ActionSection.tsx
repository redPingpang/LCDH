
import React, { useState, useRef, useEffect } from 'react';
import { Server, Plus, X, Globe, Monitor, ExternalLink, Layout, Search, Check, ChevronDown, ClipboardList } from 'lucide-react';
import { ProcessNode, TriggerType, SystemTriggerConfig, ParameterConfig } from '../../../../types';
import { MOCK_INTERFACES, MOCK_BUSINESS_PAGES, MOCK_WORK_ORDERS } from '../../../../constants';

interface ActionSectionProps {
    node: ProcessNode;
    onAddTrigger: (nodeId: string, isAction: boolean) => void;
    onDeleteTrigger: (nodeId: string, index: number) => void;
    onUpdateSystemConfig: (nodeId: string, triggerIndex: number, field: keyof SystemTriggerConfig, value: any) => void;
    onAddParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs') => void;
    onUpdateParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number, field: keyof ParameterConfig, value: any) => void;
    onDeleteParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number) => void;
}

// Generic Resource MultiSelect
const ResourceMultiSelect: React.FC<{
    selectedIds: string[];
    onChange: (ids: string[]) => void;
    options: { id: string, title: string, url?: string }[];
    placeholder: string;
    icon: React.ElementType;
}> = ({ selectedIds, onChange, options, placeholder, icon: Icon }) => {
    const [isOpen, setIsOpen] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const wrapperRef = useRef<HTMLDivElement>(null);

    const filteredOptions = options.filter(p => 
        p.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        (p.url || '').toLowerCase().includes(searchTerm.toLowerCase())
    );

    const toggleSelection = (id: string) => {
        if (selectedIds.includes(id)) {
            onChange(selectedIds.filter(sid => sid !== id));
        } else {
            onChange([...selectedIds, id]);
        }
    };

    const handleClickOutside = (event: MouseEvent) => {
        if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
            setIsOpen(false);
        }
    };

    useEffect(() => {
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    return (
        <div className="relative" ref={wrapperRef}>
            <div 
                className="bg-slate-50 border border-slate-200 rounded-md p-2 cursor-text focus-within:ring-1 focus-within:ring-indigo-200 min-h-[38px]"
                onClick={() => setIsOpen(true)}
            >
                <div className="flex flex-wrap gap-2">
                    {selectedIds.map(id => {
                        const opt = options.find(p => p.id === id);
                        return opt ? (
                            <span key={id} className="inline-flex items-center gap-1 bg-white border border-slate-200 rounded px-2 py-0.5 text-xs text-indigo-600 shadow-sm animate-in fade-in zoom-in-95 duration-200">
                                <Icon size={10} className="text-indigo-400" />
                                {opt.title}
                                <button 
                                    onClick={(e) => { e.stopPropagation(); toggleSelection(id); }}
                                    className="hover:bg-slate-100 rounded p-0.5 transition-colors"
                                >
                                    <X size={10} className="text-slate-400 hover:text-red-500" />
                                </button>
                            </span>
                        ) : null;
                    })}
                    <input 
                        type="text" 
                        placeholder={selectedIds.length === 0 ? placeholder : ""}
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-1 bg-transparent text-xs text-slate-700 outline-none min-w-[120px]"
                        onFocus={() => setIsOpen(true)}
                    />
                </div>
                <div className="absolute right-2 top-2.5 text-slate-400 pointer-events-none">
                    <ChevronDown size={14} />
                </div>
            </div>

            {isOpen && (
                <div className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg shadow-xl max-h-60 overflow-y-auto custom-scrollbar animate-in fade-in slide-in-from-top-2 duration-200">
                    <div className="p-1 space-y-0.5">
                        {filteredOptions.length > 0 ? (
                            filteredOptions.map(opt => {
                                const isSelected = selectedIds.includes(opt.id);
                                return (
                                    <div 
                                        key={opt.id}
                                        onClick={() => toggleSelection(opt.id)}
                                        className={`flex items-center justify-between px-3 py-2 text-xs rounded-md cursor-pointer transition-colors
                                            ${isSelected ? 'bg-indigo-50 text-indigo-700' : 'hover:bg-slate-50 text-slate-700'}
                                        `}
                                    >
                                        <div className="flex flex-col gap-0.5">
                                            <span className="font-medium">{opt.title}</span>
                                            {opt.url && <span className={`text-[10px] ${isSelected ? 'text-indigo-400' : 'text-slate-400'}`}>{opt.url}</span>}
                                        </div>
                                        {isSelected && <Check size={14} className="text-indigo-600" />}
                                    </div>
                                );
                            })
                        ) : (
                            <div className="p-3 text-center text-xs text-slate-400">
                                未找到相关项
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    );
};

const ActionSection: React.FC<ActionSectionProps> = ({
    node,
    onAddTrigger,
    onDeleteTrigger,
    onUpdateSystemConfig,
    onAddParam,
    onUpdateParam,
    onDeleteParam
}) => {
    return (
        <div className="bg-white rounded-xl p-6 shadow-sm border border-slate-200">
            <div className="flex items-center justify-between mb-4">
                <h4 className="font-bold text-slate-700 flex items-center gap-2"><Server size={18} className="text-teal-500" /> 节点触发动作 (Node Actions)</h4>
                <button onClick={() => onAddTrigger(node.id, true)} className="text-teal-600 text-xs flex items-center gap-1 hover:underline cursor-pointer bg-teal-50 px-3 py-1 rounded-full"><Plus size={12} /> 添加动作</button>
            </div>
            <div className="space-y-4">
                {node.triggers.map((trigger, idx) => {
                    if (trigger.type !== TriggerType.SYSTEM) return null;
                    return (
                        <div key={idx} className="bg-slate-50 p-4 border border-slate-200 rounded-lg shadow-sm relative group animate-in fade-in slide-in-from-top-1">
                            <button onClick={() => onDeleteTrigger(node.id, idx)} className="absolute top-2 right-2 text-slate-300 hover:text-red-500 p-1"><X size={14} /></button>
                            
                            <div className="flex items-center gap-2 text-teal-600 text-sm font-bold mb-3"><Globe size={14} /> 自动触发配置</div>
                            
                            {trigger.systemConfig && (
                                <div>
                                    {/* Action Type Selector */}
                                    <div className="flex items-center gap-3 mb-4">
                                        <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">动作类型</label>
                                        <div className="flex bg-white rounded-lg p-0.5 border border-slate-200">
                                            <button 
                                            onClick={() => onUpdateSystemConfig(node.id, idx, 'actionType', 'API')} 
                                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${(trigger.systemConfig.actionType === 'API') ? 'bg-teal-50 text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                            >
                                                <Server size={10} /> 接口调用 (API)
                                            </button>
                                            <button 
                                            onClick={() => onUpdateSystemConfig(node.id, idx, 'actionType', 'PAGE_QUERY')} 
                                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${trigger.systemConfig.actionType === 'PAGE_QUERY' ? 'bg-indigo-50 text-indigo-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                            >
                                                <Monitor size={10} /> 页面查询 (Page Query)
                                            </button>
                                            <button 
                                            onClick={() => onUpdateSystemConfig(node.id, idx, 'actionType', 'WORK_ORDER')} 
                                            className={`px-3 py-1 text-xs font-medium rounded-md transition-all flex items-center gap-1 ${trigger.systemConfig.actionType === 'WORK_ORDER' ? 'bg-orange-50 text-orange-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                            >
                                                <ClipboardList size={10} /> 工单推荐 (Work Order)
                                            </button>
                                        </div>
                                    </div>

                                    {trigger.systemConfig.actionType === 'PAGE_QUERY' && (
                                    <div className="mb-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                        
                                        {/* Business Pages Reference - Multi Select */}
                                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                                                <span className="flex items-center gap-1"><Layout size={10} /> 关联业务页面 (Business Pages)</span>
                                                <span className="text-[10px] font-normal text-indigo-600 bg-indigo-50 px-1.5 rounded">支持多选</span>
                                            </label>
                                            <ResourceMultiSelect 
                                                selectedIds={trigger.systemConfig.businessPages || (trigger.systemConfig.businessPage ? [trigger.systemConfig.businessPage] : [])}
                                                options={MOCK_BUSINESS_PAGES}
                                                placeholder="搜索并选择关联页面..."
                                                icon={Layout}
                                                onChange={(ids) => {
                                                    // Sync backward compatibility field if extracting one
                                                    const firstPage = MOCK_BUSINESS_PAGES.find(p => p.id === ids[0]);
                                                    onUpdateSystemConfig(node.id, idx, 'businessPage', ids.length > 0 ? ids[0] : undefined);
                                                    onUpdateSystemConfig(node.id, idx, 'businessPageTitle', firstPage ? firstPage.title : undefined);
                                                    
                                                    // Update new field
                                                    onUpdateSystemConfig(node.id, idx, 'businessPages', ids);
                                                }}
                                            />
                                        </div>

                                        {/* Guide Content */}
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                                                业务办理指引 (Guide)
                                            </label>
                                            <textarea 
                                                value={trigger.systemConfig.guideContent || ''} 
                                                onChange={(e) => onUpdateSystemConfig(node.id, idx, 'guideContent', e.target.value)} 
                                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-teal-100 outline-none min-h-[80px]" 
                                                placeholder="请输入指导坐席在工作台中操作相关页面的具体说明..." 
                                            />
                                        </div>
                                    </div>
                                    )}

                                    {trigger.systemConfig.actionType === 'WORK_ORDER' && (
                                    <div className="mb-4 space-y-4 animate-in fade-in zoom-in-95 duration-200">
                                        
                                        {/* Work Orders Reference - Multi Select */}
                                        <div className="bg-white border border-slate-200 rounded-lg p-3">
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 flex items-center justify-between">
                                                <span className="flex items-center gap-1"><ClipboardList size={10} /> 推荐工单 (Work Orders)</span>
                                                <span className="text-[10px] font-normal text-orange-600 bg-orange-50 px-1.5 rounded">支持多选</span>
                                            </label>
                                            <ResourceMultiSelect 
                                                selectedIds={trigger.systemConfig.workOrderIds || []}
                                                options={MOCK_WORK_ORDERS}
                                                placeholder="搜索并关联工单..."
                                                icon={ClipboardList}
                                                onChange={(ids) => {
                                                    onUpdateSystemConfig(node.id, idx, 'workOrderIds', ids);
                                                }}
                                            />
                                        </div>

                                        {/* Guide Content */}
                                        <div>
                                            <label className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2 block">
                                                工单填写指引 (Instructions)
                                            </label>
                                            <textarea 
                                                value={trigger.systemConfig.guideContent || ''} 
                                                onChange={(e) => onUpdateSystemConfig(node.id, idx, 'guideContent', e.target.value)} 
                                                className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-teal-100 outline-none min-h-[80px]" 
                                                placeholder="请输入指导坐席填写工单的注意事项..." 
                                            />
                                        </div>
                                    </div>
                                    )}

                                    {trigger.systemConfig.actionType === 'API' && (
                                <div>
                                    <div className="flex bg-white rounded-lg p-0.5 border border-slate-200 w-fit mb-4">
                                        <button onClick={() => onUpdateSystemConfig(node.id, idx, 'mode', 'template')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${trigger.systemConfig.mode === 'template' ? 'bg-teal-50 text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>选择预设</button>
                                        <button onClick={() => onUpdateSystemConfig(node.id, idx, 'mode', 'custom')} className={`px-3 py-1 text-xs font-medium rounded-md transition-all ${trigger.systemConfig.mode === 'custom' ? 'bg-teal-50 text-teal-700 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}>自定义配置</button>
                                    </div>

                                    {trigger.systemConfig.mode === 'template' ? (
                                        <div className="mb-4">
                                            <select value={trigger.systemConfig.interfaceId || ''} onChange={(e) => onUpdateSystemConfig(node.id, idx, 'interfaceId', e.target.value)} className="w-full bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm text-slate-700 focus:ring-2 focus:ring-teal-100 outline-none">
                                                <option value="" disabled>请选择现有接口...</option>
                                                {MOCK_INTERFACES.map(iface => (
                                                    <option key={iface.id} value={iface.id}>{iface.name} - {iface.url}</option>
                                                ))}
                                            </select>
                                        </div>
                                    ) : (
                                        <div className="flex gap-2 mb-4">
                                            <select value={trigger.systemConfig.method || 'GET'} onChange={(e) => onUpdateSystemConfig(node.id, idx, 'method', e.target.value)} className="w-24 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-bold text-slate-700 outline-none"><option>GET</option><option>POST</option></select>
                                            <input type="text" value={trigger.systemConfig.url || ''} onChange={(e) => onUpdateSystemConfig(node.id, idx, 'url', e.target.value)} className="flex-1 bg-white border border-slate-200 rounded-lg px-3 py-2 text-sm font-mono text-slate-700 outline-none" placeholder="https://api.example.com/..." />
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 gap-4">
                                        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                                            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex justify-between items-center"><span className="text-xs font-bold text-slate-600">入参 (Inputs)</span><button onClick={() => onAddParam(node.id, idx, 'inputs')} className="text-blue-500 hover:bg-blue-50 p-1 rounded"><Plus size={12} /></button></div>
                                            <div className="p-2 space-y-2">
                                                {(trigger.systemConfig.inputs || []).map((input, pIdx) => (
                                                    <div key={pIdx} className="flex gap-1 items-center">
                                                        <input value={input.name} onChange={(e) => onUpdateParam(node.id, idx, 'inputs', pIdx, 'name', e.target.value)} className="w-1/3 text-xs border border-slate-200 rounded px-1 py-1" placeholder="参数名" />
                                                        <input value={input.description} onChange={(e) => onUpdateParam(node.id, idx, 'inputs', pIdx, 'description', e.target.value)} className="flex-1 text-xs border border-slate-200 rounded px-1 py-1" placeholder="描述" />
                                                        <button onClick={() => onDeleteParam(node.id, idx, 'inputs', pIdx)} className="text-slate-300 hover:text-red-500"><X size={12} /></button>
                                                    </div>
                                                ))}
                                                {(trigger.systemConfig.inputs || []).length === 0 && <div className="text-[10px] text-slate-400 text-center py-2">无入参</div>}
                                            </div>
                                        </div>
                                        <div className="bg-white border border-slate-200 rounded-lg overflow-hidden">
                                            <div className="px-3 py-2 bg-slate-50 border-b border-slate-200 flex justify-between items-center"><span className="text-xs font-bold text-slate-600">出参 (Outputs)</span><button onClick={() => onAddParam(node.id, idx, 'outputs')} className="text-blue-500 hover:bg-blue-50 p-1 rounded"><Plus size={12} /></button></div>
                                            <div className="p-2 space-y-2">
                                                {(trigger.systemConfig.outputs || []).map((output, pIdx) => (
                                                    <div key={pIdx} className="flex gap-1 items-center">
                                                        <input value={output.name} onChange={(e) => onUpdateParam(node.id, idx, 'outputs', pIdx, 'name', e.target.value)} className="w-1/3 text-xs border border-slate-200 rounded px-1 py-1" placeholder="参数名" />
                                                        <input value={output.description} onChange={(e) => onUpdateParam(node.id, idx, 'outputs', pIdx, 'description', e.target.value)} className="flex-1 text-xs border border-slate-200 rounded px-1 py-1" placeholder="描述" />
                                                        <button onClick={() => onDeleteParam(node.id, idx, 'outputs', pIdx)} className="text-slate-300 hover:text-red-500"><X size={12} /></button>
                                                    </div>
                                                ))}
                                                {(trigger.systemConfig.outputs || []).length === 0 && <div className="text-[10px] text-slate-400 text-center py-2">无出参</div>}
                                            </div>
                                        </div>
                                    </div>
                                    
                                    </div>)}
                                </div>
                            )}
                        </div>
                    );
                })}
                {node.triggers.filter(t => t.type === TriggerType.SYSTEM).length === 0 && <div className="text-xs text-slate-400 italic">暂无节点动作配置。</div>}
            </div>
        </div>
    );
};

export default ActionSection;
