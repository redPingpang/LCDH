
import { Condition, CustomerContext } from '../../../types';

export const checkCondition = (condition: Condition | undefined, context: CustomerContext, lastIntent?: string | null): boolean => {
    if (!condition) return true; // No condition means always show

    if (condition.type === 'INTENT') {
        return lastIntent === condition.value;
    }

    const variableId = condition.variableId;
    if (!variableId) return true;

    const contextValue = (context as any)[variableId];
    if (contextValue === undefined) return false;

    const strContextVal = String(contextValue);
    const strTargetVal = condition.value;

    switch(condition.operator) {
        case '>': return Number(strContextVal) > Number(strTargetVal);
        case '<': return Number(strContextVal) < Number(strTargetVal);
        case '!=': return strContextVal !== strTargetVal;
        case 'contains': return strContextVal.includes(strTargetVal);
        case '=': 
        default:
            return strContextVal === strTargetVal;
    }
};
