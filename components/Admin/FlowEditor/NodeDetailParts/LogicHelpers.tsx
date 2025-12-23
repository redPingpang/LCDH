
import React from 'react';
import { Database, ChevronDown, Layers, PlusCircle, Trash2 } from 'lucide-react';
import { Condition } from '../../../../types';

export const LogicBadge: React.FC<{ type: 'AND' | 'OR'; onClick?: () => void }> = ({ type, onClick }) => (
    <button
        onClick={(e) => { e.stopPropagation(); onClick && onClick(); }}
        className={`
            relative z-10 flex items-center justify-center w-6 h-6 rounded shadow-sm text-[10px] font-bold text-white transition-transform hover:scale-110
            ${type === 'OR' ? 'bg-orange-500' : 'bg-blue-600'}
            ${!onClick ? 'cursor-default' : 'cursor-pointer'}
        `}
        title={onClick ? "点击切换逻辑关系 (且/或)" : ""}
    >
        {type === 'OR' ? '或' : '且'}
    </button>
);

export const ConditionRow: React.FC<{
    condition: Condition; 
    variables: any[];
    onChange: (field: keyof Condition, value: any) => void;
    onAddSibling: () => void;
    onRemove: () => void;
    onAddSub: () => void;
}> = ({ condition, variables, onChange, onAddSibling, onRemove, onAddSub }) => (
    <div className="flex items-center gap-3 w-full group animate-in fade-in slide-in-from-left-1 duration-200">
        
        {/* The Condition Input Group - Unified Pill */}
        <div className="flex-1 flex items-center bg-white border border-slate-200 rounded-lg shadow-sm hover:border-blue-400 hover:shadow-md transition-all overflow-hidden">
            
            {/* Variable Segment */}
            <div className="relative border-r border-slate-100 group/select bg-slate-50/30 hover:bg-white transition-colors">
                <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-hover/select:text-blue-500 transition-colors pointer-events-none">
                    <Database size={14} />
                </div>
                <select
                    value={condition.variableId || ''}
                    onChange={(e) => onChange('variableId', e.target.value)}
                    className="pl-9 pr-8 py-2.5 bg-transparent text-sm font-medium text-slate-700 outline-none cursor-pointer w-full min-w-[140px] appearance-none"
                >
                    <option value="" disabled>选择变量...</option>
                    {variables.map(v => (<option key={v.key} value={v.key}>{v.label}</option>))}
                </select>
                <div className="absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-slate-300">
                    <ChevronDown size={12} />
                </div>
            </div>

            {/* Operator Segment */}
            <div className="relative border-r border-slate-100 bg-slate-50/50">
                <select
                    value={condition.operator || '='}
                    onChange={(e) => onChange('operator', e.target.value)}
                    className="px-3 py-2.5 bg-transparent text-sm font-bold text-blue-600 outline-none cursor-pointer hover:bg-blue-50/50 transition-colors appearance-none text-center min-w-[70px]"
                >
                    <option value=">">大于</option>
                    <option value="<">小于</option>
                    <option value="=">等于</option>
                    <option value="!=">不等于</option>
                    <option value="contains">包含</option>
                </select>
            </div>

            {/* Value Segment */}
            <div className="flex-1 relative bg-white">
                <input
                    type="text"
                    value={condition.value || ''}
                    onChange={(e) => onChange('value', e.target.value)}
                    className="w-full px-4 py-2.5 text-sm text-slate-700 placeholder:text-slate-300 outline-none bg-transparent"
                    placeholder="请输入比对值"
                />
            </div>
        </div>

        {/* Action Buttons - Visible on Group Hover */}
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
             <button onClick={onAddSub} className="p-1.5 text-slate-400 hover:text-purple-600 hover:bg-purple-50 rounded-md transition-colors" title="添加子条件 (嵌套)">
                <Layers size={16} />
            </button>
            <button onClick={onAddSibling} className="p-1.5 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-md transition-colors" title="添加同级条件">
                <PlusCircle size={16} />
            </button>
            <button onClick={onRemove} className="p-1.5 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-md transition-colors" title="删除此条件">
                <Trash2 size={16} />
            </button>
        </div>
    </div>
);

export const LogicGroup: React.FC<{
    children: React.ReactNode;
    type: 'AND' | 'OR';
    onToggleType?: () => void;
    showConnector?: boolean;
}> = ({ children, type, onToggleType, showConnector = true }) => {
    return (
        <div className="flex w-full animate-in fade-in duration-300">
            {showConnector && (
                <div className="w-10 flex flex-col items-center mr-2 relative shrink-0 select-none">
                    {/* Top vertical line */}
                    <div className="h-1/2 w-px bg-slate-300 absolute top-0 left-1/2"></div>
                    {/* Bottom vertical line */}
                    <div className="h-1/2 w-px bg-slate-300 absolute bottom-0 left-1/2"></div>
                    
                    {/* Top horizontal bracket arm */}
                    <div className="absolute top-0 left-1/2 w-3 h-px bg-slate-300"></div>
                    {/* Bottom horizontal bracket arm */}
                    <div className="absolute bottom-0 left-1/2 w-3 h-px bg-slate-300"></div>

                    {/* The Badge */}
                    <div className="relative z-10 my-auto">
                        <LogicBadge type={type} onClick={onToggleType} />
                    </div>
                </div>
            )}
            <div className={`flex-1 flex flex-col gap-3 py-2 ${!showConnector ? 'pl-0' : ''}`}>
                {children}
            </div>
        </div>
    );
};

export const ConditionTreeRenderer: React.FC<{
    condition: Condition;
    variables: any[];
    onChange: (c: Condition) => void;
    onRemove: () => void;
    onAddSibling: () => void;
}> = ({ condition, variables, onChange, onRemove, onAddSibling }) => {
    // Determine if this is a group (has children) or a leaf
    const isGroup = (condition.children && condition.children.length > 0) || (!condition.variableId && !condition.value && condition.children);

    const handleFieldChange = (field: keyof Condition, value: any) => {
        onChange({ ...condition, [field]: value });
    };

    const handleChildChange = (idx: number, newChild: Condition) => {
        const newChildren = [...(condition.children || [])];
        newChildren[idx] = newChild;
        onChange({ ...condition, children: newChildren });
    };

    const handleAddChild = () => {
        const newChild: Condition = { variableId: '', operator: '=', value: '' };
        onChange({ ...condition, children: [...(condition.children || []), newChild] });
    };

    const handleRemoveChild = (idx: number) => {
        const newChildren = (condition.children || []).filter((_, i) => i !== idx);
        onChange({ ...condition, children: newChildren });
    };

    const handleToggleLogic = () => {
        const newLogic = condition.logicOperator === 'AND' ? 'OR' : 'AND';
        onChange({ ...condition, logicOperator: newLogic });
    };

    const handleAddSub = () => {
        // Convert current leaf to a group
        const currentAsChild = { 
            variableId: condition.variableId,
            operator: condition.operator,
            value: condition.value
        };
        
        onChange({
            logicOperator: 'AND', // Default new group to AND
            children: [
                currentAsChild,
                { variableId: '', operator: '=', value: '' }
            ],
            // Clear leaf properties from the parent
            variableId: undefined,
            operator: undefined,
            value: undefined
        });
    };

    if (isGroup) {
        return (
            <LogicGroup type={condition.logicOperator || 'AND'} onToggleType={handleToggleLogic}>
                {condition.children!.map((child, idx) => (
                    <ConditionTreeRenderer 
                        key={idx}
                        condition={child}
                        variables={variables}
                        onChange={(newC) => handleChildChange(idx, newC)}
                        onRemove={() => handleRemoveChild(idx)}
                        onAddSibling={handleAddChild}
                    />
                ))}
            </LogicGroup>
        );
    }

    // Leaf Node
    return (
        <ConditionRow 
            condition={condition} 
            variables={variables} 
            onChange={handleFieldChange}
            onAddSibling={onAddSibling}
            onRemove={onRemove}
            onAddSub={handleAddSub}
        />
    );
};
