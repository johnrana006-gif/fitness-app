
import React from 'react';
import { FoodItem, HealthScore } from '../types';

const getHealthScoreColor = (score: HealthScore) => {
  switch (score) {
    case HealthScore.A: return 'bg-emerald-100 text-emerald-700';
    case HealthScore.B: return 'bg-green-100 text-green-700';
    case HealthScore.C: return 'bg-amber-100 text-amber-700';
    case HealthScore.D: return 'bg-orange-100 text-orange-700';
    case HealthScore.E: return 'bg-red-100 text-red-700';
  }
};

const FoodLogItem: React.FC<{ item: FoodItem }> = ({ item }) => {
  return (
    <div className="flex items-center justify-between p-3 mb-2 bg-white rounded-xl shadow-sm border border-slate-100">
      <div className="flex-1">
        <h4 className="font-semibold text-slate-800">{item.name}</h4>
        <p className="text-xs text-slate-500">{item.portion} • {item.calories} kcal</p>
      </div>
      <div className="flex items-center gap-3">
        <div className="text-right">
          <div className="flex gap-1">
            <div className="w-1.5 h-1.5 rounded-full bg-blue-400" title="Protein"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-orange-400" title="Carbs"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-yellow-400" title="Fat"></div>
          </div>
        </div>
        <span className={`px-2 py-0.5 rounded text-xs font-bold ${getHealthScoreColor(item.healthScore)}`}>
          {item.healthScore}
        </span>
      </div>
    </div>
  );
};

export default FoodLogItem;
