
import React, { useRef, useState } from 'react';
import { Search, Upload, Download, Tag, Plus, Layers, Copy, PlayCircle, Clock, FileJson, FileSpreadsheet, CheckSquare, Square, X, LogOut } from 'lucide-react';
import { BusinessScenario } from '../../types';

interface ProcessLibraryProps {
    scenarios: BusinessScenario[];
    onCreate: () => void;
    onEdit: (scenario: BusinessScenario) => void;
    onDuplicate: (e: React.MouseEvent, scenario: BusinessScenario) => void;
    onImport: (e: React.ChangeEvent<HTMLInputElement>) => void;
}

const ProcessLibrary: React.FC<ProcessLibraryProps> = ({ scenarios, onCreate, onEdit, onDuplicate, onImport }) => {
    const fileInputRef = useRef<HTMLInputElement>(null);
    const [isSelectionMode, setIsSelectionMode] = useState(false);
    const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
    const [searchTerm, setSearchTerm] = useState('');

    // Toggle single selection
    const toggleSelection = (e: React.MouseEvent | null, id: string) => {
        if (e) e.stopPropagation();
        const newSet = new Set(selectedIds);
        if (newSet.has(id)) {
            newSet.delete(id);
        } else {
            newSet.add(id);
        }
        setSelectedIds(newSet);
    };

    // Toggle Select All
    const toggleSelectAll = () => {
        if (selectedIds.size === filteredScenarios.length && filteredScenarios.length > 0) {
            setSelectedIds(new Set());
        } else {
            setSelectedIds(new Set(filteredScenarios.map(s => s.id)));
        }
    };

    const handleEnterSelectionMode = () => {
        setIsSelectionMode(true);
        setSelectedIds(new Set()); // Start clean
    };

    const handleExitSelectionMode = () => {
        setIsSelectionMode(false);
        setSelectedIds(new Set());
    };

    const handleCardClick = (scenario: BusinessScenario) => {
        if (isSelectionMode) {
            toggleSelection(null, scenario.id);
        } else {
            onEdit(scenario);
        }
    };

    // Filtered Data
    const filteredScenarios = scenarios.filter(s => 
        s.title.toLowerCase().includes(searchTerm.toLowerCase()) || 
        s.description.toLowerCase().includes(searchTerm.toLowerCase())
    );

    // --- Export Logic ---

    const getTargetScenarios = () => {
        // If in selection mode and has selection, export selected.
        // Otherwise (or if empty selection in mode), export all visible (filtered).
        if (selectedIds.size > 0) {
            return scenarios.filter(s => selectedIds.has(s.id));
        }
        return filteredScenarios;
    };

    const handleExportJSON = () => {
        const targetData = getTargetScenarios();
        if (targetData.length === 0) {
            alert("请至少选择一个场景进行导出");
            return;
        }
        const dataStr = JSON.stringify(targetData, null, 2);
        const blob = new Blob([dataStr], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sop_library_export_${new Date().toLocaleDateString().replace(/\//g, '-')}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        handleExitSelectionMode();
    };

    const handleExportExcel = () => {
        const targetData = getTargetScenarios();
        if (targetData.length === 0) {
            alert("请至少选择一个场景进行导出");
            return;
        }
        
        // Define CSV Headers
        const headers = ['ID', '场景名称', '描述', '标签', '触发意图', '变量定义', '更新时间', '调用次数', '流程节点配置(JSON)'];
        
        // Map Data to Rows
        const rows = targetData.map(s => [
            s.id,
            `"${s.title.replace(/"/g, '""')}"`, // Escape quotes for CSV
            `"${(s.description || '').replace(/"/g, '""')}"`,
            `"${s.tags.join(', ')}"`,
            `"${s.triggers.join(', ')}"`,
            `"${s.variables.map(v => `${v.label}(${v.key})`).join('; ')}"`,
            s.updatedAt,
            s.usageCount,
            `"${JSON.stringify(s.nodes).replace(/"/g, '""')}"` // Include Full Logic Config
        ]);

        // Construct CSV Content with BOM for Excel UTF-8 support
        const csvContent = [
            headers.join(','),
            ...rows.map(r => r.join(','))
        ].join('\n');

        const blob = new Blob(["\ufeff" + csvContent], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `sop_export_${new Date().toLocaleDateString().replace(/\//g, '-')}.csv`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);

        handleExitSelectionMode();
    };

    const isAllSelected = filteredScenarios.length > 0 && selectedIds.size === filteredScenarios.length;

    return (
      <div className="flex flex-col h-full bg-slate-50">
          {/* Hidden File Input for Import */}
          <input 
             type="file" 
             ref={fileInputRef} 
             className="hidden" 
             accept=".json"
             onChange={onImport}
          />

          {/* Library Header */}
          <header className={`border-b px-10 py-6 shrink-0 shadow-sm z-10 transition-colors duration-300 ${isSelectionMode ? 'bg-blue-50 border-blue-200' : 'bg-white border-slate-200'}`}>
              <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-end justify-between gap-6">
                <div>
                    <h1 className={`text-2xl font-bold tracking-tight ${isSelectionMode ? 'text-blue-800' : 'text-slate-900'}`}>
                        {isSelectionMode ? '批量导出模式' : '业务场景库'}
                    </h1>
                    <p className={`text-sm mt-1 ${isSelectionMode ? 'text-blue-600' : 'text-slate-500'}`}>
                        {isSelectionMode ? '请勾选需要导出的业务流程' : '管理和配置您的智能客服业务流程（SOP）'}
                    </p>
                </div>
                
                <div className="flex items-center gap-3 w-full md:w-auto">
                     {!isSelectionMode ? (
                         // Default Mode Toolbar
                         <>
                            <div className="relative flex-1 md:w-64">
                                <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"/>
                                <input 
                                    type="text" 
                                    placeholder="搜索流程..." 
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm focus:bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 outline-none transition-all"
                                />
                            </div>
                            <button 
                                onClick={() => fileInputRef.current?.click()}
                                className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 hover:bg-slate-50 font-medium hover:text-blue-600 transition-colors"
                                title="导入场景"
                            >
                                <Upload size={16} /> <span className="hidden xl:inline">导入</span>
                            </button>
                            <button 
                                onClick={handleEnterSelectionMode}
                                className="flex items-center gap-2 px-3 py-2 border border-slate-200 rounded-lg text-sm bg-white text-slate-600 hover:bg-slate-50 font-medium hover:text-blue-600 transition-colors"
                            >
                                <Download size={16} /> <span>批量导出</span>
                            </button>
                         </>
                     ) : (
                         // Selection Mode Toolbar
                         <>
                            <button 
                                onClick={handleExitSelectionMode}
                                className="flex items-center gap-2 px-4 py-2 border border-blue-200 rounded-lg text-sm bg-white text-slate-600 hover:text-slate-800 hover:bg-blue-50 font-medium transition-colors mr-2"
                            >
                                <X size={16} /> 取消
                            </button>
                            
                            <div className="flex bg-white rounded-lg border border-blue-200 p-0.5 shadow-sm">
                                <button 
                                    onClick={handleExportJSON}
                                    className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-blue-700 hover:bg-blue-50 font-medium transition-colors"
                                >
                                    <FileJson size={16} /> 
                                    导出 JSON {selectedIds.size > 0 && `(${selectedIds.size})`}
                                </button>
                                <div className="w-px bg-blue-100 my-1"></div>
                                <button 
                                    onClick={handleExportExcel}
                                    className="flex items-center gap-2 px-4 py-2 rounded-md text-sm text-green-700 hover:bg-green-50 font-medium transition-colors"
                                >
                                    <FileSpreadsheet size={16} />
                                    导出 Excel {selectedIds.size > 0 && `(${selectedIds.size})`}
                                </button>
                            </div>
                         </>
                     )}
                </div>
              </div>
              
              {/* Batch Actions Bar (Only in Selection Mode) */}
              {isSelectionMode && (
                  <div className="max-w-7xl mx-auto mt-4 flex items-center gap-4 text-sm animate-in fade-in slide-in-from-top-1 duration-200">
                      <button 
                        onClick={toggleSelectAll}
                        className="flex items-center gap-2 text-slate-600 hover:text-blue-700 transition-colors font-medium"
                      >
                          {isAllSelected ? <CheckSquare size={18} className="text-blue-600" /> : <Square size={18} />}
                          <span>全选本页</span>
                      </button>
                      <span className="w-px h-4 bg-blue-200"></span>
                      <span className="text-slate-500 flex items-center gap-2">
                          已选择 <span className="font-bold text-blue-700 text-base">{selectedIds.size}</span> 项
                      </span>
                  </div>
              )}
          </header>

          {/* Library Grid */}
          <div className="flex-1 overflow-y-auto p-10">
              <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                  
                  {/* Create New Card (Hidden in Selection Mode) */}
                  {!isSelectionMode && (
                      <div 
                        onClick={onCreate}
                        className="group border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center p-8 cursor-pointer hover:border-blue-500 hover:bg-blue-50/30 transition-all duration-200 min-h-[260px]"
                      >
                          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mb-4 group-hover:bg-blue-100 group-hover:text-blue-600 group-hover:scale-110 transition-all duration-300">
                              <Plus size={28} />
                          </div>
                          <span className="font-semibold text-slate-700 group-hover:text-blue-700 transition-colors">新建业务流程</span>
                          <p className="text-xs text-slate-400 mt-2 text-center max-w-[150px]">点击创建一个全新的 SOP 流程配置</p>
                      </div>
                  )}

                  {/* Scenario Cards */}
                  {filteredScenarios.map(scenario => {
                      const isSelected = selectedIds.has(scenario.id);
                      return (
                      <div 
                        key={scenario.id} 
                        onClick={() => handleCardClick(scenario)}
                        className={`border rounded-xl p-0 transition-all duration-200 cursor-pointer flex flex-col h-full group overflow-hidden relative
                            ${isSelectionMode 
                                ? (isSelected ? 'border-blue-500 ring-2 ring-blue-500 bg-blue-50/20' : 'border-slate-200 bg-white hover:border-blue-300')
                                : 'border-slate-200 bg-white hover:shadow-lg hover:border-blue-300'
                            }
                        `}
                      >
                          {/* Selection Checkbox Overlay - Only visible in Selection Mode */}
                          {isSelectionMode && (
                              <div className="absolute top-3 right-3 z-20">
                                  {isSelected ? (
                                      <div className="bg-blue-600 text-white rounded shadow-sm p-0.5 cursor-pointer hover:bg-blue-700 transition-colors">
                                          <CheckSquare size={20} />
                                      </div>
                                  ) : (
                                      <div className="text-slate-300 cursor-pointer hover:text-blue-400 transition-colors bg-white rounded shadow-sm">
                                          <Square size={20} />
                                      </div>
                                  )}
                              </div>
                          )}

                          {/* Card Content */}
                          <div className={`p-6 flex flex-col flex-1 ${isSelectionMode && !isSelected ? 'opacity-80' : ''}`}>
                              <div className="flex justify-between items-start mb-4">
                                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center border transition-colors
                                      ${isSelected ? 'bg-blue-100 text-blue-600 border-blue-200' : 'bg-indigo-50 text-indigo-600 border-indigo-100'}
                                  `}>
                                      <Layers size={20} />
                                  </div>
                                  {/* Copy Action - Hidden in Selection Mode */}
                                  {!isSelectionMode && (
                                      <button onClick={(e) => onDuplicate(e, scenario)} className="text-slate-300 hover:text-blue-600 transition-colors p-1 mr-6" title="复制流程">
                                          <Copy size={16} />
                                      </button>
                                  )}
                              </div>

                              <h3 className="font-bold text-base text-slate-800 mb-2 line-clamp-1 group-hover:text-blue-600 transition-colors">{scenario.title}</h3>
                              
                              <p className="text-sm text-slate-500 mb-4 line-clamp-2 flex-1 leading-relaxed">
                                  {scenario.description || '暂无描述'}
                              </p>

                              <div className="flex flex-wrap gap-2 mb-6">
                                  {scenario.tags.map(tag => (
                                      <span key={tag} className="px-2 py-0.5 bg-slate-50 text-slate-500 text-[10px] rounded border border-slate-100 font-medium">
                                        {tag}
                                      </span>
                                  ))}
                              </div>

                              <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-auto">
                                  <div className="flex items-center gap-1.5 text-xs text-slate-400" title="调用次数">
                                      <PlayCircle size={12} className="text-slate-300" /> 
                                      {scenario.usageCount.toLocaleString()}
                                  </div>
                                  <div className="flex items-center gap-1.5 text-xs text-slate-400" title="最后更新">
                                      <Clock size={12} className="text-slate-300" />
                                      {scenario.updatedAt}
                                  </div>
                              </div>
                          </div>
                      </div>
                  )})}
              </div>
          </div>
      </div>
    );
};

export default ProcessLibrary;
