import React, { useState, useMemo } from 'react';
import { Plus, Search, Trash2, Box, Code, Save, Eye, Layers, AlertCircle, Database, Link as LinkIcon, Settings, Lock } from 'lucide-react';
import { ComponentDefinition, ComponentProperty, ComponentDataSource } from '../../types';
import { COMPONENT_STYLES, GenericDataCard } from '../Shared/BusinessComponents';
import { MOCK_INTERFACES } from '../../constants';

interface ComponentManagerProps {
    components: ComponentDefinition[];
    onAdd: (comp: ComponentDefinition) => void;
    onUpdate: (id: string, comp: ComponentDefinition) => void;
    onDelete: (id: string) => void;
}

const ComponentManager: React.FC<ComponentManagerProps> = ({ components, onAdd, onUpdate, onDelete }) => {
    // State
    const [selectedId, setSelectedId] = useState<string | null>(components.length > 0 ? components[0].id : null);
    const [searchTerm, setSearchTerm] = useState('');
    const [activeTab, setActiveTab] = useState<'config' | 'preview'>('config');
    const [unsavedChanges, setUnsavedChanges] = useState<Partial<ComponentDefinition>>({});

    // Derived State
    const filteredComponents = components.filter(c => 
        c.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
        c.key.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const selectedComponent = components.find(c => c.id === selectedId);
    
    // Combine saved data with unsaved changes
    const currentData: ComponentDefinition | null = useMemo(() => {
        if (!selectedComponent) return null;
        return { ...selectedComponent, ...unsavedChanges } as ComponentDefinition;
    }, [selectedComponent, unsavedChanges]);

    // Handlers
    const handleSelect = (id: string) => {
        setSelectedId(id);
        setUnsavedChanges({});
        setActiveTab('config');
    };

    const handleCreate = () => {
        const newComp: ComponentDefinition = {
            id: `comp_${Date.now()}`,
            name: '新组件',
            key: 'NEW_COMPONENT',
            description: '',
            style: 'GENERIC_CARD', // Default style
            properties: [],
            dataSource: { apiId: '', fieldMapping: {} },
            previewData: '{\n  "demo": "value"\n}'
        };
        onAdd(newComp);
        handleSelect(newComp.id);
    };

    const handleChange = (field: keyof ComponentDefinition, value: any) => {
        setUnsavedChanges(prev => ({ ...prev, [field]: value }));
    };

    const handleStyleChange = (styleKey: string) => {
        if (!currentData) return;
        
        const styleDef = COMPONENT_STYLES[styleKey];
        if (!styleDef) return;

        // Auto-populate properties based on the style definition
        // We replace existing properties or perhaps keep non-conflicting ones? 
        // For simplicity and correctness, we replace the requirements.
        
        handleChange('style', styleKey);
        
        // Populate properties automatically from the registry
        if (styleDef.requiredProperties.length > 0) {
            handleChange('properties', [...styleDef.requiredProperties]);
        } else {
            // For generic, maybe clear or keep empty
            handleChange('properties', []);
        }
        
        // Also clear invalid mappings since properties changed
        const newDataSource = { ...currentData.dataSource, fieldMapping: {} };
        handleChange('dataSource', newDataSource as ComponentDataSource);
    };

    // Property Handlers
    const handleAddProperty = () => {
        if (!currentData) return;
        const newProps = [...(currentData.properties || [])];
        newProps.push({ name: '', type: 'String', description: '', requiredByStyle: false });
        handleChange('properties', newProps);
    };

    const handleUpdateProperty = (idx: number, field: keyof ComponentProperty, value: string) => {
        if (!currentData) return;
        const newProps = [...(currentData.properties || [])];
        newProps[idx] = { ...newProps[idx], [field]: value };
        handleChange('properties', newProps);
    };

    const handleDeleteProperty = (idx: number) => {
        if (!currentData) return;
        const newProps = (currentData.properties || []).filter((_, i) => i !== idx);
        handleChange('properties', newProps);
    };

    // DataSource Handlers
    const handleUpdateDataSource = (field: keyof ComponentDataSource, value: any) => {
        if (!currentData) return;
        const newSource = { ...(currentData.dataSource || { apiId: '', fieldMapping: {} }) };
        
        if (field === 'apiId') {
            newSource.apiId = value;
            // Clear mapping when API changes
            newSource.fieldMapping = {}; 
        } else if (field === 'fieldMapping') {
            newSource.fieldMapping = value;
        }
        
        handleChange('dataSource', newSource);
    };

    const handleMappingChange = (propName: string, apiFieldName: string) => {
        if (!currentData) return;
        const currentMapping = currentData.dataSource?.fieldMapping || {};
        const newMapping = { ...currentMapping, [propName]: apiFieldName };
        if (!apiFieldName) delete newMapping[propName];
        handleUpdateDataSource('fieldMapping', newMapping);
    };

    const handleSave = () => {
        if (selectedId && currentData) {
            onUpdate(selectedId, currentData);
            setUnsavedChanges({});
        }
    };

    const handleDelete = (id: string) => {
        onDelete(id);
        if (selectedId === id) {
            setSelectedId(null);
            setUnsavedChanges({});
        }
    };

    // Render Preview Logic
    const renderPreview = () => {
        if (!currentData) return null;
        
        let parsedData = {};
        let parseError = null;

        try {
            parsedData = JSON.parse(currentData.previewData || '{}');
        } catch (e: any) {
            parseError = e.message;
        }

        // Use the registry to find the component
        const styleKey = currentData.style || 'GENERIC_CARD';
        const styleDef = COMPONENT_STYLES[styleKey] || COMPONENT_STYLES['GENERIC_CARD'];
        const PreviewComponent = styleDef.component;

        return (
            <div className="flex flex-col h-full">
                <div className="flex-1 flex gap-4 min-h-0">
                    {/* JSON Input */}
                    <div className="flex-1 flex flex-col min-h-0">
                        <label className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Resolved Data Preview (JSON)</label>
                        <textarea 
                            value={currentData.previewData}
                            onChange={(e) => handleChange('previewData', e.target.value)}
                            className="flex-1 w-full bg-slate-900 text-slate-300 font-mono text-xs p-4 rounded-lg resize-none focus:outline-none focus:ring-1 focus:ring-blue-500 custom-scrollbar"
                            spellCheck={false}
                        />
                        {parseError && (
                            <div className="mt-2 text-xs text-red-500 flex items-center gap-1">
                                <AlertCircle size={12} /> JSON Error: {parseError}
                            </div>
                        )}
                    </div>

                    {/* Visual Preview */}
                    <div className="flex-1 flex flex-col min-h-0">
                        <label className="text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">Visual Result</label>
                        <div className="flex-1 bg-slate-100 rounded-lg border-2 border-dashed border-slate-300 p-6 overflow-y-auto flex items-center justify-center relative">
                            <div className="absolute top-2 right-2 flex items-center gap-2">
                                <span className="text-[10px] bg-white px-2 py-1 rounded border border-slate-200 text-slate-500 font-mono">
                                    {styleDef.name}
                                </span>
                            </div>
                            <div className="w-full max-w-sm">
                                {parseError ? (
                                    <div className="text-center text-slate-400 text-xs">Fix JSON errors to see preview</div>
                                ) : (
                                    // Use the generic renderer if it's the generic style, otherwise the specific component
                                    styleKey === 'GENERIC_CARD' ? 
                                        <GenericDataCard title={currentData.name} data={parsedData} /> :
                                        <PreviewComponent data={parsedData} />
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        );
    };

    const selectedApi = MOCK_INTERFACES.find(api => api.id === currentData?.dataSource?.apiId);

    return (
        <div className="flex h-full bg-slate-50 overflow-hidden">
            {/* Sidebar List */}
            <div className="w-72 bg-white border-r border-slate-200 flex flex-col shrink-0 z-10">
                <div className="p-4 border-b border-slate-100">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="font-bold text-slate-800 flex items-center gap-2">
                            <Box size={18} className="text-purple-600"/> 组件列表
                        </h2>
                        <button onClick={handleCreate} className="p-1.5 bg-purple-50 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors">
                            <Plus size={16} />
                        </button>
                    </div>
                    <div className="relative">
                        <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                        <input 
                            type="text" 
                            placeholder="搜索..." 
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-xs focus:outline-none focus:border-purple-500 transition-all"
                        />
                    </div>
                </div>
                <div className="flex-1 overflow-y-auto p-3 space-y-2 custom-scrollbar">
                    {filteredComponents.map(comp => (
                        <div 
                            key={comp.id}
                            onClick={() => handleSelect(comp.id)}
                            className={`group p-3 rounded-lg border cursor-pointer transition-all flex items-start gap-3 ${selectedId === comp.id ? 'bg-purple-50 border-purple-200 shadow-sm' : 'bg-white border-slate-100 hover:border-purple-200 hover:shadow-sm'}`}
                        >
                            <div className={`mt-0.5 w-8 h-8 rounded flex items-center justify-center shrink-0 ${selectedId === comp.id ? 'bg-white text-purple-600' : 'bg-slate-50 text-slate-400'}`}>
                                <Layers size={16} />
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="flex justify-between items-center mb-0.5">
                                    <span className={`text-sm font-bold truncate ${selectedId === comp.id ? 'text-purple-900' : 'text-slate-700'}`}>{comp.name}</span>
                                    {selectedId === comp.id && (
                                        <button onClick={(e) => { e.stopPropagation(); handleDelete(comp.id); }} className="text-slate-400 hover:text-red-500 transition-colors">
                                            <Trash2 size={12} />
                                        </button>
                                    )}
                                </div>
                                <div className="text-[10px] text-slate-400 font-mono truncate">{comp.key}</div>
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Main Editor Area */}
            <div className="flex-1 flex flex-col min-w-0 bg-white">
                {currentData ? (
                    <>
                        {/* Toolbar */}
                        <div className="h-14 border-b border-slate-200 flex items-center justify-between px-6 bg-white shrink-0">
                            <div className="flex items-center gap-4">
                                <h1 className="font-bold text-lg text-slate-800">{currentData.name}</h1>
                                <span className="bg-slate-100 text-slate-500 text-xs font-mono px-2 py-0.5 rounded">{currentData.key}</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="flex bg-slate-100 p-1 rounded-lg">
                                    <button 
                                        onClick={() => setActiveTab('config')}
                                        className={`px-3 py-1.5 rounded text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === 'config' ? 'bg-white text-slate-800 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <Settings size={14} /> 配置
                                    </button>
                                    <button 
                                        onClick={() => setActiveTab('preview')}
                                        className={`px-3 py-1.5 rounded text-xs font-medium transition-all flex items-center gap-1.5 ${activeTab === 'preview' ? 'bg-white text-blue-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
                                    >
                                        <Eye size={14} /> 预览
                                    </button>
                                </div>
                                <div className="w-px h-6 bg-slate-200 mx-1"></div>
                                <button 
                                    onClick={handleSave}
                                    disabled={Object.keys(unsavedChanges).length === 0}
                                    className="flex items-center gap-2 px-4 py-2 bg-purple-600 hover:bg-purple-700 disabled:bg-slate-200 disabled:text-slate-400 text-white rounded-lg text-xs font-bold transition-all shadow-sm"
                                >
                                    <Save size={14} /> 保存变更
                                </button>
                            </div>
                        </div>

                        {/* Content */}
                        <div className="flex-1 p-6 overflow-hidden">
                            {activeTab === 'config' ? (
                                <div className="h-full overflow-y-auto custom-scrollbar space-y-8 max-w-5xl mx-auto pb-10">
                                    {/* 1. Basic Info & Style Selection */}
                                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                                        <h3 className="text-sm font-bold text-slate-800 mb-4 flex items-center gap-2"><Box size={16} className="text-slate-400"/> 基础信息 & 样式</h3>
                                        <div className="grid grid-cols-2 gap-6 mb-4">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1.5">组件名称</label>
                                                <input 
                                                    type="text" 
                                                    value={currentData.name}
                                                    onChange={(e) => handleChange('name', e.target.value)}
                                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-purple-500 transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-500 mb-1.5">唯一标识 (Key)</label>
                                                <input 
                                                    type="text" 
                                                    value={currentData.key}
                                                    onChange={(e) => handleChange('key', e.target.value)}
                                                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 font-mono focus:outline-none focus:border-purple-500 transition-colors"
                                                />
                                            </div>
                                        </div>
                                        <div className="mb-4">
                                            <label className="block text-xs font-bold text-slate-500 mb-1.5">组件样式模板 (UI Template)</label>
                                            <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                                                {Object.entries(COMPONENT_STYLES).map(([styleKey, styleDef]) => (
                                                    <div 
                                                        key={styleKey}
                                                        onClick={() => handleStyleChange(styleKey)}
                                                        className={`cursor-pointer rounded-lg border p-3 flex items-start gap-3 transition-all ${currentData.style === styleKey ? 'border-purple-500 bg-purple-50 ring-1 ring-purple-500' : 'border-slate-200 hover:border-purple-300 hover:bg-slate-50'}`}
                                                    >
                                                        <div className={`mt-0.5 ${currentData.style === styleKey ? 'text-purple-600' : 'text-slate-400'}`}>
                                                            {styleDef.icon}
                                                        </div>
                                                        <div>
                                                            <div className={`text-xs font-bold ${currentData.style === styleKey ? 'text-purple-800' : 'text-slate-700'}`}>{styleDef.name}</div>
                                                            <div className="text-[10px] text-slate-500 mt-1 leading-tight line-clamp-2">{styleDef.description}</div>
                                                        </div>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-500 mb-1.5">组件描述</label>
                                            <textarea 
                                                rows={2}
                                                value={currentData.description || ''}
                                                onChange={(e) => handleChange('description', e.target.value)}
                                                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm text-slate-800 focus:outline-none focus:border-purple-500 transition-colors resize-none"
                                            />
                                        </div>
                                    </div>

                                    {/* 2. Component Properties (The Contract) */}
                                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                                        <div className="flex justify-between items-center mb-4">
                                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                <Code size={16} className="text-slate-400"/> 组件数据契约 (Props Definition)
                                            </h3>
                                            <button onClick={handleAddProperty} className="text-xs text-purple-600 hover:bg-purple-50 px-2 py-1 rounded flex items-center gap-1 font-medium transition-colors">
                                                <Plus size={12} /> 添加自定义字段
                                            </button>
                                        </div>
                                        
                                        <div className="overflow-hidden rounded-lg border border-slate-200">
                                            <table className="w-full text-left text-sm">
                                                <thead className="bg-slate-50 text-slate-500 font-semibold border-b border-slate-200">
                                                    <tr>
                                                        <th className="px-4 py-2 w-1/4 text-xs uppercase tracking-wider">字段名 (Prop Name)</th>
                                                        <th className="px-4 py-2 w-1/4 text-xs uppercase tracking-wider">数据类型</th>
                                                        <th className="px-4 py-2 w-1/3 text-xs uppercase tracking-wider">描述</th>
                                                        <th className="px-4 py-2 text-right"></th>
                                                    </tr>
                                                </thead>
                                                <tbody className="divide-y divide-slate-100">
                                                    {(currentData.properties || []).map((prop, idx) => (
                                                        <tr key={idx} className={`group ${prop.requiredByStyle ? 'bg-slate-50/50' : 'hover:bg-slate-50/50'}`}>
                                                            <td className="px-4 py-2">
                                                                <div className="flex items-center gap-2">
                                                                    {prop.requiredByStyle && (
                                                                        <span title="Style Required">
                                                                            <Lock size={12} className="text-amber-500" />
                                                                        </span>
                                                                    )}
                                                                    <input 
                                                                        value={prop.name} 
                                                                        disabled={prop.requiredByStyle}
                                                                        onChange={(e) => handleUpdateProperty(idx, 'name', e.target.value)}
                                                                        placeholder="e.g. totalAmount"
                                                                        className={`w-full bg-transparent border-b border-transparent focus:border-purple-500 outline-none text-slate-700 font-mono text-xs ${prop.requiredByStyle ? 'cursor-not-allowed opacity-70' : 'hover:border-slate-300'}`}
                                                                    />
                                                                </div>
                                                            </td>
                                                            <td className="px-4 py-2">
                                                                <select 
                                                                    value={prop.type}
                                                                    disabled={prop.requiredByStyle}
                                                                    onChange={(e) => handleUpdateProperty(idx, 'type', e.target.value)}
                                                                    className={`bg-slate-100 border-none text-xs rounded px-2 py-1 text-slate-600 outline-none ${prop.requiredByStyle ? 'cursor-not-allowed opacity-70' : 'cursor-pointer'}`}
                                                                >
                                                                    <option>String</option>
                                                                    <option>Number</option>
                                                                    <option>Boolean</option>
                                                                    <option>Array</option>
                                                                    <option>Object</option>
                                                                </select>
                                                            </td>
                                                            <td className="px-4 py-2">
                                                                <input 
                                                                    value={prop.description || ''} 
                                                                    disabled={prop.requiredByStyle}
                                                                    onChange={(e) => handleUpdateProperty(idx, 'description', e.target.value)}
                                                                    placeholder="字段用途说明..."
                                                                    className={`w-full bg-transparent border-b border-transparent focus:border-purple-500 outline-none text-slate-500 text-xs ${prop.requiredByStyle ? 'cursor-not-allowed opacity-70' : 'hover:border-slate-300'}`}
                                                                />
                                                            </td>
                                                            <td className="px-4 py-2 text-right">
                                                                {!prop.requiredByStyle && (
                                                                    <button onClick={() => handleDeleteProperty(idx)} className="text-slate-300 hover:text-red-500 p-1 opacity-0 group-hover:opacity-100 transition-all">
                                                                        <Trash2 size={14} />
                                                                    </button>
                                                                )}
                                                            </td>
                                                        </tr>
                                                    ))}
                                                    {(currentData.properties || []).length === 0 && (
                                                        <tr>
                                                            <td colSpan={4} className="px-4 py-8 text-center text-slate-400 text-xs italic">
                                                                暂无字段定义，请选择样式模板或点击右上角添加
                                                            </td>
                                                        </tr>
                                                    )}
                                                </tbody>
                                            </table>
                                        </div>
                                    </div>

                                    {/* 3. Data Source & Mapping */}
                                    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm">
                                        <div className="flex justify-between items-center mb-6">
                                            <h3 className="text-sm font-bold text-slate-800 flex items-center gap-2">
                                                <Database size={16} className="text-slate-400"/> 数据源绑定 (Data Source)
                                            </h3>
                                        </div>

                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                            {/* Source Selector */}
                                            <div className="space-y-4">
                                                <div className="bg-slate-50 p-4 rounded-lg border border-slate-200">
                                                    <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider">选择接口 (RESTful API)</label>
                                                    <select 
                                                        value={currentData.dataSource?.apiId || ''}
                                                        onChange={(e) => handleUpdateDataSource('apiId', e.target.value)}
                                                        className="w-full bg-white border border-slate-300 text-slate-700 text-sm rounded-lg px-3 py-2.5 outline-none focus:border-blue-500"
                                                    >
                                                        <option value="">-- 请选择数据源接口 --</option>
                                                        {MOCK_INTERFACES.map(api => (
                                                            <option key={api.id} value={api.id}>{api.name} ({api.method})</option>
                                                        ))}
                                                    </select>
                                                    
                                                    {selectedApi && (
                                                        <div className="mt-4 pt-4 border-t border-slate-200 space-y-2">
                                                            <div className="flex items-center gap-2 text-xs">
                                                                <span className={`font-bold px-1.5 rounded ${selectedApi.method === 'GET' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{selectedApi.method}</span>
                                                                <span className="font-mono text-slate-600">{selectedApi.url}</span>
                                                            </div>
                                                            <div className="text-xs text-slate-500">
                                                                <span className="font-bold">Outputs:</span> {selectedApi.outputs.map(o => o.name).join(', ')}
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Mapping Visualizer */}
                                            <div className="relative">
                                                <div className="absolute inset-y-0 -left-4 w-px border-l border-dashed border-slate-300 md:block hidden"></div>
                                                <label className="block text-xs font-bold text-slate-500 mb-2 uppercase tracking-wider pl-2">字段映射 (Field Mapping)</label>
                                                
                                                {!selectedApi ? (
                                                    <div className="h-full flex items-center justify-center text-slate-400 text-xs italic bg-slate-50 rounded-lg border border-dashed border-slate-200 p-8">
                                                        请先选择左侧的数据接口
                                                    </div>
                                                ) : (
                                                    <div className="space-y-2">
                                                        {(currentData.properties || []).map((prop, idx) => {
                                                            const mappedField = currentData.dataSource?.fieldMapping?.[prop.name] || '';
                                                            const isMapped = !!mappedField;
                                                            return (
                                                                <div key={idx} className="flex items-center gap-2 group">
                                                                    <div className={`flex-1 px-3 py-2 rounded border text-xs font-mono flex justify-between items-center ${isMapped ? 'bg-white border-slate-200 text-slate-700' : 'bg-red-50 border-red-100 text-red-500'}`}>
                                                                        <div className="flex items-center gap-1">
                                                                            {prop.requiredByStyle && <Lock size={10} className="text-amber-500"/>}
                                                                            <span>{prop.name}</span>
                                                                        </div>
                                                                        <span className="text-[10px] opacity-50">{prop.type}</span>
                                                                    </div>
                                                                    
                                                                    <div className={`shrink-0 ${isMapped ? 'text-blue-400' : 'text-slate-300'}`}>
                                                                        <LinkIcon size={14} />
                                                                    </div>

                                                                    <div className="flex-1">
                                                                        <select 
                                                                            value={mappedField}
                                                                            onChange={(e) => handleMappingChange(prop.name, e.target.value)}
                                                                            className={`w-full text-xs px-3 py-2 rounded border appearance-none outline-none cursor-pointer transition-colors ${isMapped ? 'bg-blue-50 border-blue-200 text-blue-700 font-bold' : 'bg-white border-slate-200 text-slate-400'}`}
                                                                        >
                                                                            <option value="">-- 映射字段 --</option>
                                                                            {selectedApi.outputs.map(out => (
                                                                                <option key={out.name} value={out.name}>{out.name} ({out.description || out.type})</option>
                                                                            ))}
                                                                        </select>
                                                                    </div>
                                                                </div>
                                                            );
                                                        })}
                                                        {(currentData.properties || []).length === 0 && (
                                                            <div className="text-center text-xs text-slate-400 py-4">无组件字段可映射</div>
                                                        )}
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            ) : (
                                renderPreview()
                            )}
                        </div>
                    </>
                ) : (
                    <div className="flex-1 flex flex-col items-center justify-center text-slate-300">
                        <Box size={48} className="mb-4 text-slate-200"/>
                        <p className="text-sm font-medium">选择左侧组件或新建组件进行编辑</p>
                    </div>
                )}
            </div>
        </div>
    );
};

export default ComponentManager;