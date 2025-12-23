import React from 'react';
import { GitBranch, AlertTriangle } from 'lucide-react';
import NodeList from './NodeList';
import NodeDetail from './NodeDetail';
import { ProcessNode, BusinessScenario, ComponentDefinition } from '../../../types';

interface FlowEditorProps {
    nodes: ProcessNode[];
    selectedNodeId: string | null;
    currentScenario: BusinessScenario | null;
    availableComponents: ComponentDefinition[]; // New Prop
    nodeSearchTerm: string;
    deleteTargetId: string | null;
    // Handlers
    onNodeSearchChange: (term: string) => void;
    onSelectNode: (id: string) => void;
    onDragStart: (e: React.DragEvent, index: number) => void;
    onDragOver: (e: React.DragEvent) => void;
    onDrop: (e: React.DragEvent, index: number) => void;
    onAddNode: () => void;
    onRequestDeleteNode: (id: string) => void;
    onCancelDelete: () => void;
    onConfirmDelete: () => void;
    // Node Detail Handlers (passed through)
    onUpdateNode: (id: string, field: any, value: any) => void;
    onAddTrigger: any;
    onDeleteTrigger: any;
    onUpdateTrigger: any;
    onUpdateSystemConfig: any;
    onAddParam: any;
    onUpdateParam: any;
    onDeleteParam: any;
    onAddScript: any;
    onUpdateScript: any;
    onDeleteScript: any;
    onAddKnowledge: any;
    onUpdateKnowledge: any;
    onDeleteKnowledge: any;
    onAddBranch: any;
    onUpdateBranch: any;
    onDeleteBranch: any;
}

const FlowEditor: React.FC<FlowEditorProps> = (props) => {
    const selectedNode = props.nodes.find(n => n.id === props.selectedNodeId);

    return (
        <div className="flex h-full relative">
            {/* Sidebar Node List */}
            <NodeList 
                nodes={props.nodes}
                selectedNodeId={props.selectedNodeId}
                searchTerm={props.nodeSearchTerm}
                onSearchChange={props.onNodeSearchChange}
                onSelect={props.onSelectNode}
                onDragStart={props.onDragStart}
                onDragOver={props.onDragOver}
                onDrop={props.onDrop}
                onDeleteRequest={props.onRequestDeleteNode}
                onAdd={props.onAddNode}
            />

            {/* Detail Editor */}
            {selectedNode ? (
                <NodeDetail 
                    node={selectedNode}
                    nodes={props.nodes}
                    currentScenario={props.currentScenario}
                    availableComponents={props.availableComponents}
                    onUpdateNode={props.onUpdateNode}
                    onRequestDelete={props.onRequestDeleteNode}
                    onAddTrigger={props.onAddTrigger}
                    onDeleteTrigger={props.onDeleteTrigger}
                    onUpdateTrigger={props.onUpdateTrigger}
                    onUpdateSystemConfig={props.onUpdateSystemConfig}
                    onAddParam={props.onAddParam}
                    onUpdateParam={props.onUpdateParam}
                    onDeleteParam={props.onDeleteParam}
                    onAddScript={props.onAddScript}
                    onUpdateScript={props.onUpdateScript}
                    onDeleteScript={props.onDeleteScript}
                    onAddKnowledge={props.onAddKnowledge}
                    onUpdateKnowledge={props.onUpdateKnowledge}
                    onDeleteKnowledge={props.onDeleteKnowledge}
                    onAddBranch={props.onAddBranch}
                    onUpdateBranch={props.onUpdateBranch}
                    onDeleteBranch={props.onDeleteBranch}
                />
            ) : (
                <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/30">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4"><GitBranch size={32} className="text-slate-300" /></div>
                    <p>选择左侧节点以配置详情</p>
                </div>
            )}

            {/* DELETE CONFIRMATION MODAL */}
            {props.deleteTargetId && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm p-4 animate-in fade-in duration-200">
                    <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm border border-slate-100 overflow-hidden transform transition-all scale-100">
                        <div className="p-6 text-center">
                            <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto mb-4">
                                <AlertTriangle className="text-red-500" size={24} />
                            </div>
                            <h3 className="text-lg font-bold text-slate-800 mb-2">确认删除节点?</h3>
                            <p className="text-sm text-slate-500 mb-6">
                                您正在尝试删除节点 <span className="font-mono bg-slate-100 px-1 rounded">{props.deleteTargetId}</span>。<br/>
                                此操作无法撤销，可能会影响流程流转。
                            </p>
                            <div className="flex gap-3">
                                <button 
                                    onClick={props.onCancelDelete}
                                    className="flex-1 px-4 py-2 border border-slate-200 rounded-lg text-slate-600 text-sm font-medium hover:bg-slate-50 transition-colors"
                                >
                                    取消
                                </button>
                                <button 
                                    onClick={props.onConfirmDelete}
                                    className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 shadow-md shadow-red-100 transition-colors"
                                >
                                    确认删除
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default FlowEditor;