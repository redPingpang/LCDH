import React from 'react';
import { FileText, Calculator, Receipt, Layout, List, AlertCircle } from 'lucide-react';
import { TransferLimitItem, RefundUsageItem, ComponentProperty } from '../../types';

// Data Interfaces matching the context structure
export interface TransferLimitData {
    nonCounter: TransferLimitItem;
    electronic: TransferLimitItem;
    sms: TransferLimitItem;
    face: TransferLimitItem;
    icCard: string;
    usbKey: TransferLimitItem;
}

export interface RefundCalcData {
    membershipFee: number;
    usedVouchers: number;
    estimatedRefund: number;
    usageHistory: RefundUsageItem[];
}

export const TransferLimitTable: React.FC<{ data?: TransferLimitData }> = ({ data }) => {
    if (!data) return <div className="p-4 text-xs text-red-400 bg-red-50 border border-red-200 rounded">暂无数据 (No Data Provided)</div>;

    const formatMoney = (val: number) => val.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

    const renderRow = (label: string, limit: TransferLimitItem | string) => {
        return (
            <div className="flex border-b border-slate-100 last:border-0 text-xs">
                <div className="w-1/3 bg-blue-50/30 p-2 text-slate-600 font-medium border-r border-slate-100 flex items-center">
                    {label}
                </div>
                <div className="w-2/3 p-2 text-slate-700 bg-white leading-relaxed">
                    {typeof limit === 'string' ? limit : (
                        <>
                            单笔{formatMoney(limit.single)}、日累计{formatMoney(limit.daily)}。
                            <br />
                            <span className="text-slate-400">当日剩余: {formatMoney(limit.remaining)}。</span>
                        </>
                    )}
                </div>
            </div>
        );
    }

    return (
        <div className="mb-4 border border-slate-200 rounded-md overflow-hidden shadow-sm bg-white">
            <div className="bg-slate-100 px-3 py-2 border-b border-slate-200 flex items-center gap-2">
                <FileText size={14} className="text-slate-500" />
                <span className="font-bold text-xs text-slate-700">用户转账限额设置</span>
            </div>
            <div>
                {renderRow('非柜面支付限额', data.nonCounter)}
                {renderRow('电子渠道转账限额', data.electronic)}
                {renderRow('短信认证限额', data.sms)}
                {renderRow('人脸识别认证限额', data.face)}
                {renderRow('IC卡认证限额', data.icCard)}
                {renderRow('USBKey认证', data.usbKey)}
            </div>
        </div>
    );
};

export const RefundCalcTable: React.FC<{ data?: RefundCalcData }> = ({ data }) => {
    if (!data) return <div className="p-4 text-xs text-red-400 bg-red-50 border border-red-200 rounded">暂无数据 (No Data Provided)</div>;
    
    return (
        <div className="mb-4 border border-slate-200 rounded-md overflow-hidden shadow-sm bg-white">
            <div className="bg-blue-50 px-3 py-2 border-b border-blue-100 flex items-center gap-2">
                <Calculator size={14} className="text-blue-600" />
                <span className="font-bold text-xs text-blue-800">系统权益核算结果</span>
            </div>
            <div className="bg-white">
                <div className="flex text-xs border-b border-slate-100">
                    <div className="w-1/2 p-2 border-r border-slate-100 text-slate-500">会员实付金额</div>
                    <div className="w-1/2 p-2 font-mono text-slate-800 text-right">¥ {data.membershipFee.toFixed(2)}</div>
                </div>
                <div className="flex text-xs border-b border-slate-100">
                    <div className="w-1/2 p-2 border-r border-slate-100 text-slate-500">已用回本券</div>
                    <div className="w-1/2 p-2 font-mono text-red-500 text-right">- ¥ {data.usedVouchers.toFixed(2)}</div>
                </div>
                <div className="bg-slate-50 p-2">
                    <div className="text-[10px] text-slate-400 mb-1">权益使用明细:</div>
                    {data.usageHistory.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[10px] text-slate-500 mb-1 last:mb-0">
                            <span>{item.name}</span>
                            <span className="font-mono">{item.date.split(' ')[0]} (¥{item.amount})</span>
                        </div>
                    ))}
                </div>
                <div className="flex text-sm font-bold bg-green-50 p-2 border-t border-green-100">
                    <div className="w-1/2 text-green-700 flex items-center gap-1"><Receipt size={14}/> 预计退款</div>
                    <div className="w-1/2 text-right text-green-700">¥ {data.estimatedRefund.toFixed(2)}</div>
                </div>
            </div>
        </div>
    );
};

// A Generic Fallback Component for new/custom definitions without React implementation
export const GenericDataCard: React.FC<{ title: string; data: any }> = ({ title, data }) => (
    <div className="mb-4 border border-slate-200 rounded-md overflow-hidden shadow-sm bg-white">
        <div className="bg-slate-50 px-3 py-2 border-b border-slate-200 flex items-center justify-between">
            <span className="font-bold text-xs text-slate-700">{title}</span>
            <span className="text-[10px] text-slate-400 uppercase tracking-wider">Generic View</span>
        </div>
        <div className="p-3">
            {typeof data === 'object' && data !== null ? (
                <div className="space-y-2">
                    {Object.entries(data).map(([k, v]) => (
                        <div key={k} className="flex text-xs">
                            <span className="text-slate-500 w-1/3 shrink-0">{k}:</span>
                            <span className="text-slate-800 font-mono break-all">{typeof v === 'object' ? JSON.stringify(v) : String(v)}</span>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-xs text-slate-600">{String(data)}</div>
            )}
        </div>
    </div>
);

// --- COMPONENT STYLE REGISTRY ---
// Defines available styles and their data requirements (Schema)

interface StyleDefinition {
    name: string;
    icon: React.ReactNode;
    component: React.FC<any>;
    description: string;
    requiredProperties: ComponentProperty[];
}

export const COMPONENT_STYLES: Record<string, StyleDefinition> = {
    'TRANSFER_LIMIT_STYLE': {
        name: '转账限额详情表',
        icon: <List size={16} />,
        component: TransferLimitTable,
        description: '专用于展示银行卡非柜面、电子渠道等各类限额信息的表格样式。',
        requiredProperties: [
            { name: 'nonCounter', type: 'Object', description: '非柜面渠道限额对象', requiredByStyle: true },
            { name: 'electronic', type: 'Object', description: '电子渠道限额对象', requiredByStyle: true },
            { name: 'sms', type: 'Object', description: '短信渠道限额对象', requiredByStyle: true },
            { name: 'face', type: 'Object', description: '人脸识别限额对象', requiredByStyle: true },
            { name: 'usbKey', type: 'Object', description: 'USB Key限额对象', requiredByStyle: true },
            { name: 'icCard', type: 'String', description: 'IC卡开通状态字符串', requiredByStyle: true }
        ]
    },
    'REFUND_CALC_STYLE': {
        name: '退款核算结果卡片',
        icon: <Calculator size={16} />,
        component: RefundCalcTable,
        description: '展示会员费实付、扣除已用权益及最终退款金额的计算结果。',
        requiredProperties: [
            { name: 'membershipFee', type: 'Number', description: '会员实付费用', requiredByStyle: true },
            { name: 'usedVouchers', type: 'Number', description: '已使用优惠券总额', requiredByStyle: true },
            { name: 'estimatedRefund', type: 'Number', description: '计算后的预计退款', requiredByStyle: true },
            { name: 'usageHistory', type: 'Array', description: '券使用记录列表 [{name, amount, date}]', requiredByStyle: true }
        ]
    },
    'GENERIC_CARD': {
        name: '通用数据卡片',
        icon: <Layout size={16} />,
        component: GenericDataCard,
        description: '通用键值对展示卡片，适用于简单的对象数据展示。',
        requiredProperties: [] // No strict requirements, accepts flexible data
    }
};