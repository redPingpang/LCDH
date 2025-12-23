
import React from 'react';
import { ProcessNode, CustomerContext, BusinessScenario, GuideMessage, SOPState } from '../../types';
import ActiveProcessMode from './Flow/ActiveProcessMode';
import MessageMode from './Flow/MessageMode';

interface ProcessNavigatorProps {
  scenarioId: string;
  nodes: ProcessNode[];
  activeNodeId: string;
  completedNodeIds: string[];
  context: CustomerContext;
  onSendScript: (text: string) => void;
  onNavigate: (nodeId: string) => void;
  isProcessStarted: boolean;
  onStartProcess: () => void;
  onBack: () => void;
  scenarios: BusinessScenario[];
  onSwitchScenario: (id: string) => void;
  lastTurnIntent?: string | null;
  // New props for Message Mode
  guideMessages: GuideMessage[];
  onUpdateGuideMessage: (id: string, updates: Partial<GuideMessage>) => void;
  scenarioStates: Record<string, SOPState>;
  highlightedGuideId: string | null;
}

const ProcessNavigator: React.FC<ProcessNavigatorProps> = (props) => {
  // If process is explicitly started (user clicked "Start Process" on an intent card), show the active flow.
  if (props.isProcessStarted) {
      return (
          <ActiveProcessMode 
              scenarioId={props.scenarioId}
              nodes={props.nodes}
              activeNodeId={props.activeNodeId}
              completedNodeIds={props.completedNodeIds}
              context={props.context}
              scenarios={props.scenarios}
              onBack={props.onBack}
              onSwitchScenario={props.onSwitchScenario}
              onNavigate={props.onNavigate}
              onSendScript={props.onSendScript}
              lastTurnIntent={props.lastTurnIntent}
              guideMessages={props.guideMessages} // Pass guide messages for notifications
          />
      );
  }

  // Otherwise, show the unified Message Mode (Feed)
  return (
      <MessageMode 
          onBack={props.onBack}
          messages={props.guideMessages}
          scenarios={props.scenarios}
          currentScenarioId={props.scenarioId}
          onSwitchScenario={props.onSwitchScenario}
          onStartProcess={props.onStartProcess}
          onSendScript={props.onSendScript}
          onUpdateMessage={props.onUpdateGuideMessage}
          scenarioStates={props.scenarioStates}
          context={props.context} // Pass context for customer name display
          highlightedGuideId={props.highlightedGuideId}
      />
  );
};

export default ProcessNavigator;
