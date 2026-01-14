
import React from 'react';

interface NutritionCircleProps {
  current: number;
  total: number;
  label: string;
}

const NutritionCircle: React.FC<NutritionCircleProps> = ({ current, total, label }) => {
  const percentage = Math.min((current / total) * 100, 100);
  const strokeWidth = 8;
  const radius = 45;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (percentage / 100) * circumference;

  const getStrokeColor = () => {
    if (percentage > 100) return '#ef4444'; // red-500
    if (percentage > 90) return '#f59e0b'; // amber-500
    return '#10b981'; // emerald-500
  };

  return (
    <div className="flex flex-col items-center">
      <div className="relative w-32 h-32 flex items-center justify-center">
        <svg className="w-full h-full transform -rotate-90">
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke="#e2e8f0"
            strokeWidth={strokeWidth}
          />
          <circle
            cx="64"
            cy="64"
            r={radius}
            fill="transparent"
            stroke={getStrokeColor()}
            strokeWidth={strokeWidth}
            strokeDasharray={circumference}
            strokeDashoffset={strokeDashoffset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s ease-in-out' }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-xl font-bold text-slate-800">{current}</span>
          <span className="text-[10px] text-slate-400 uppercase tracking-wider">/ {total} kcal</span>
        </div>
      </div>
      <p className="mt-2 text-sm font-semibold text-slate-600">{label}</p>
    </div>
  );
};

export default NutritionCircle;
