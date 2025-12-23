
import React from 'react';

interface StatusBadge {
    label: string;
    value: string;
    color: string;
}

interface StatusHeaderProps {
    badges: StatusBadge[];
}

const StatusHeader: React.FC<StatusHeaderProps> = ({ badges }) => {
    return (
        <div className="grid grid-cols-3 gap-2">
            {badges.map((badge, idx) => (
                <div key={idx} className={`${badge.color} rounded p-2 text-center transition-colors duration-500`}>
                    <div className="text-[10px] uppercase tracking-wider opacity-70 mb-1">{badge.label}</div>
                    <div className="font-bold text-sm truncate">{badge.value}</div>
                </div>
            ))}
        </div>
    );
};

export default StatusHeader;
