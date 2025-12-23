
import React from 'react';
import { ProcessNode, Trigger, Script, Knowledge, LogicBranch, SystemTriggerConfig, ParameterConfig, BusinessScenario, ComponentDefinition } from '../../../types';
import HeaderSection from './NodeDetailParts/HeaderSection';
import EntryConditionsSection from './NodeDetailParts/EntryConditionsSection';
import ActionSection from './NodeDetailParts/ActionSection';
import InteractionSection from './NodeDetailParts/InteractionSection';
import LogicBranchSection from './NodeDetailParts/LogicBranchSection';

interface NodeDetailProps {
    node: ProcessNode;
    nodes: ProcessNode[];
    currentScenario: BusinessScenario | null;
    availableComponents: ComponentDefinition[];
    onUpdateNode: (id: string, field: keyof ProcessNode, value: any) => void;
    onRequestDelete: (id: string) => void;
    // Triggers
    onAddTrigger: (nodeId: string, isAction: boolean) => void;
    onDeleteTrigger: (nodeId: string, index: number) => void;
    onUpdateTrigger: (nodeId: string, index: number, field: keyof Trigger | 'condition', subField: any, value?: any) => void;
    onUpdateSystemConfig: (nodeId: string, triggerIndex: number, field: keyof SystemTriggerConfig, value: any) => void;
    // System Params
    onAddParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs') => void;
    onUpdateParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number, field: keyof ParameterConfig, value: any) => void;
    onDeleteParam: (nodeId: string, triggerIndex: number, paramType: 'inputs' | 'outputs', paramIndex: number) => void;
    // Scripts
    onAddScript: (nodeId: string) => void;
    onUpdateScript: (nodeId: string, index: number, field: keyof Script | 'condition', subField: any, value?: any) => void;
    onDeleteScript: (nodeId: string, index: number) => void;
    // Knowledge
    onAddKnowledge: (nodeId: string) => void;
    onUpdateKnowledge: (nodeId: string, index: number, field: keyof Knowledge, value: any) => void;
    onDeleteKnowledge: (nodeId: string, index: number) => void;
    // Branches
    onAddBranch: (nodeId: string) => void;
    onUpdateBranch: (nodeId: string, branchIndex: number, field: keyof LogicBranch | 'condition', subField: any, value?: any) => void;
    onDeleteBranch: (nodeId: string, branchIndex: number) => void;
}

const NodeDetail: React.FC<NodeDetailProps> = ({
    node,
    nodes,
    currentScenario,
    availableComponents,
    onUpdateNode,
    onRequestDelete,
    onAddTrigger,
    onDeleteTrigger,
    onUpdateTrigger,
    onUpdateSystemConfig,
    onAddParam,
    onUpdateParam,
    onDeleteParam,
    onAddScript,
    onUpdateScript,
    onDeleteScript,
    onAddKnowledge,
    onUpdateKnowledge,
    onDeleteKnowledge,
    onAddBranch,
    onUpdateBranch,
    onDeleteBranch
}) => {
    
    return (
        <div className="flex-1 bg-slate-50/30 overflow-y-auto custom-scrollbar">
            <div className="max-w-4xl mx-auto p-8 space-y-6">
                
                <HeaderSection 
                    node={node}
                    availableComponents={availableComponents}
                    onUpdateNode={onUpdateNode}
                    onRequestDelete={onRequestDelete}
                />

                <EntryConditionsSection 
                    node={node}
                    currentScenario={currentScenario}
                    onUpdateNode={onUpdateNode}
                    onAddTrigger={onAddTrigger}
                    onDeleteTrigger={onDeleteTrigger}
                    onUpdateTrigger={onUpdateTrigger}
                />

                <ActionSection 
                    node={node}
                    onAddTrigger={onAddTrigger}
                    onDeleteTrigger={onDeleteTrigger}
                    onUpdateSystemConfig={onUpdateSystemConfig}
                    onAddParam={onAddParam}
                    onUpdateParam={onUpdateParam}
                    onDeleteParam={onDeleteParam}
                />

                <InteractionSection 
                    node={node}
                    currentScenario={currentScenario}
                    onAddScript={onAddScript}
                    onUpdateScript={onUpdateScript}
                    onDeleteScript={onDeleteScript}
                    onAddKnowledge={onAddKnowledge}
                    onUpdateKnowledge={onUpdateKnowledge}
                    onDeleteKnowledge={onDeleteKnowledge}
                />

                <LogicBranchSection 
                    node={node}
                    nodes={nodes}
                    currentScenario={currentScenario}
                    onAddBranch={onAddBranch}
                    onUpdateBranch={onUpdateBranch}
                    onDeleteBranch={onDeleteBranch}
                />

            </div>
        </div>
    );
};

export default NodeDetail;
