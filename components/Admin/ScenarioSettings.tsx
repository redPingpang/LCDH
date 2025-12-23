import React, { useState } from 'react';
import { Layout, Zap, X, ChevronDown, Plus, Database, Trash2 } from 'lucide-react';
import { BusinessScenario, ScenarioVariable } from '../../types';
import { PRESET_INTENTS } from '../../constants';

interface ScenarioSettingsProps {
    scenario: BusinessScenario | null;
    onUpdate: (field: keyof BusinessScenario, value: any) => void;
    onAddTrigger: (trigger: string) => void;
    onDeleteTrigger: (trigger: string) => void;
    onAddVariable: () => void;
    onUpdateVariable: (index: number, field: keyof ScenarioVariable, value: any) => void;
    onDeleteVariable: (index: number) => void;
}

const ScenarioSettings: React.FC<ScenarioSettingsProps> = ({ 
    scenario, 
    onUpdate, 
    onAddTrigger, 
    onDeleteTrigger,
    onAddVariable,
    onUpdateVariable,
    onDeleteVariable
}) => {
    const [newTriggerInput, setNewTriggerInput] = useState('');

    const handleAddTriggerClick = () => {
        if (!newTriggerInput.trim()) return;
        onAddTrigger(newTriggerInput.trim());
        setNewTriggerInput('');
    }

    return (
       <div className="p-8 max-w-6xl mx-auto space-y-8">
           {/* ... Basic Info ... */}
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="px-6 py-5 border-b border-slate-100 flex items-center gap-3 bg-gradient-to-r from-slate-50 to-white">
                   <div className="p-2 bg-blue-50 text-blue-600 rounded-lg shadow-sm border border-blue-100">
                       <Layout size={20} />
                   </div>
                   <div>
                       <h3 className="font-semibold text-slate-800 text-lg">基本信息</h3>
                       <p className="text-xs text-slate-500 mt-0.5">场景元数据与路由规则</p>
                   </div>
               </div>
               <div className="p-8 grid grid-cols-1 lg:grid-cols-3 gap-10">
                   <div className="lg:col-span-2 space-y-6">
                       <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                           <div className="space-y-2">
                               <label className="text-sm font-semibold text-slate-700 flex items-center gap-1">场景名称 <span className="text-red-500">*</span></label>
                               <input type="text" value={scenario?.title || ''} onChange={(e) => onUpdate('title', e.target.value)} className="w-full px-4 py-2.5 bg-white border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm placeholder:text-slate-300" placeholder="请输入业务场景名称" />
                           </div>
                           <div className="space-y-2">
                               <label className="text-sm font-semibold text-slate-700">唯一标识 (ID)</label>
                               <div className="relative group"><input type="text" value={scenario?.id || ''} disabled className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-lg text-slate-500 text-sm font-mono shadow-inner cursor-not-allowed" /></div>
                           </div>
                       </div>
                       <div className="space-y-2">
                           <label className="text-sm font-semibold text-slate-700">场景描述</label>
                           <textarea value={scenario?.description || ''} onChange={(e) => onUpdate('description', e.target.value)} rows={4} className="w-full px-4 py-3 bg-white border border-slate-200 rounded-lg text-slate-700 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all shadow-sm resize-none placeholder:text-slate-300" placeholder="描述该场景的适用范围、处理目标及注意事项..." />
                       </div>
                   </div>
                   <div className="space-y-6">
                        <div className="bg-slate-50 rounded-xl p-5 border border-slate-200 h-full flex flex-col">
                            <label className="text-sm font-semibold text-slate-700 mb-3 flex items-center justify-between"><span>触发意图 (Triggers)</span></label>
                            <div className="flex flex-wrap gap-2 mb-4">
                                {scenario?.triggers.map(t => (
                                    <span key={t} className="group flex items-center gap-1.5 px-3 py-1.5 bg-white border border-indigo-100 text-indigo-700 rounded-lg text-xs font-medium shadow-sm hover:border-indigo-300 hover:shadow-md transition-all cursor-default">
                                        <Zap size={10} className="fill-indigo-500 stroke-indigo-500" />
                                        {t}
                                        <button onClick={() => onDeleteTrigger(t)} className="ml-1 text-indigo-300 hover:text-red-500"><X size={12} /></button>
                                    </span>
                                ))}
                                {scenario?.triggers.length === 0 && <span className="text-xs text-slate-400 italic">暂无触发意图</span>}
                            </div>
                            <div className="mt-auto relative flex gap-2">
                                <div className="relative flex-1">
                                    <select
                                        value={newTriggerInput}
                                        onChange={(e) => setNewTriggerInput(e.target.value)}
                                        className="w-full pl-3 pr-8 py-2 text-xs border border-slate-200 rounded-lg focus:outline-none focus:border-indigo-400 focus:ring-1 focus:ring-indigo-100 appearance-none bg-white"
                                    >
                                        <option value="">选择意图添加...</option>
                                        {PRESET_INTENTS.map(intent => (
                                            <option key={intent} value={intent}>{intent}</option>
                                        ))}
                                    </select>
                                    <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-1 pointer-events-none text-slate-400">
                                         <ChevronDown size={14} />
                                    </div>
                                </div>
                                <button 
                                    onClick={handleAddTriggerClick}
                                    disabled={!newTriggerInput}
                                    className="px-3 py-2 bg-indigo-50 text-indigo-600 rounded-lg hover:bg-indigo-100 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                                >
                                    <Plus size={16} />
                                </button>
                            </div>
                        </div>
                   </div>
               </div>
           </div>
           {/* ... Variables ... */}
           <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
               <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between bg-gradient-to-r from-slate-50 to-white">
                   <div className="flex items-center gap-3">
                       <div className="p-2 bg-purple-50 text-purple-600 rounded-lg shadow-sm border border-purple-100"><Database size={20} /></div>
                       <div><h3 className="font-semibold text-slate-800 text-lg">上下文变量</h3><p className="text-xs text-slate-500 mt-0.5">区分基础变量(用户信息)与流程变量(逻辑控制)</p></div>
                   </div>
                   <button onClick={onAddVariable} className="flex items-center gap-2 text-sm font-medium text-white bg-slate-800 hover:bg-slate-700 px-4 py-2 rounded-lg transition-all shadow-md shadow-slate-200"><Plus size={16} /> 新增变量</button>
               </div>
               <div className="overflow-x-auto">
                   <table className="w-full text-left border-collapse">
                       <thead><tr className="bg-slate-50/80 border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500 font-semibold"><th className="px-8 py-4 w-1/5">变量 Key</th><th className="px-6 py-4 w-1/5">显示名称</th><th className="px-6 py-4 w-1/6">类型</th><th className="px-6 py-4 w-1/6">分类</th><th className="px-6 py-4 w-1/4">描述</th><th className="px-6 py-4 text-right w-[80px]">操作</th></tr></thead>
                       <tbody className="divide-y divide-slate-50 bg-white">
                           {scenario?.variables.map((v, i) => (
                               <tr key={i} className="hover:bg-slate-50 group transition-colors">
                                   <td className="px-8 py-4"><input value={v.key} onChange={(e) => onUpdateVariable(i, 'key', e.target.value)} className="font-mono text-xs font-medium text-slate-700 bg-slate-100 px-2 py-1 rounded w-full border border-slate-200 focus:border-blue-500 outline-none" /></td>
                                   <td className="px-6 py-4"><input value={v.label} onChange={(e) => onUpdateVariable(i, 'label', e.target.value)} className="font-medium text-slate-800 text-sm w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none" /></td>
                                   <td className="px-6 py-4"><select value={v.type} onChange={(e) => onUpdateVariable(i, 'type', e.target.value)} className="bg-slate-50 text-slate-600 border border-slate-200 px-2 py-1 rounded-md text-xs font-medium w-full"><option value="String">String</option><option value="Number">Number</option><option value="Boolean">Boolean</option><option value="Select">Select</option></select></td>
                                   <td className="px-6 py-4">
                                        <select value={v.category} onChange={(e) => onUpdateVariable(i, 'category', e.target.value)} className={`border border-slate-200 px-2 py-1 rounded-md text-xs font-bold w-full ${v.category === 'Basic' ? 'bg-blue-50 text-blue-700' : 'bg-purple-50 text-purple-700'}`}>
                                            <option value="Basic">Basic (基础)</option>
                                            <option value="Process">Process (流程)</option>
                                        </select>
                                   </td>
                                   <td className="px-6 py-4"><input value={v.description} onChange={(e) => onUpdateVariable(i, 'description', e.target.value)} className="text-sm text-slate-500 w-full bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 outline-none" placeholder="描述变量用途" /></td>
                                   <td className="px-6 py-4 text-right"><button onClick={() => onDeleteVariable(i)} className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"><Trash2 size={14} /></button></td>
                               </tr>
                           ))}
                       </tbody>
                   </table>
               </div>
           </div>
           <div className="h-8"></div>
       </div>
    );
};

export default ScenarioSettings;