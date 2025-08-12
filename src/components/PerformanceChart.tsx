import React from 'react';
import { Driver } from '../types';

interface PerformanceChartProps {
  drivers: Driver[];
}

function PerformanceChart({ drivers }: PerformanceChartProps) {
  const maxHours = Math.max(...drivers.map(d => d.averageHours));

  return (
    <div className="space-y-4">
      {drivers.map(driver => (
        <div key={driver.name} className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-sm font-medium text-slate-700">{driver.name}</span>
            <div className="flex items-center space-x-4">
              <span className="text-sm text-slate-500">{driver.averageHours}h</span>
              <span className={`text-sm font-medium px-2 py-1 rounded-full ${
                driver.efficiency >= 80 ? 'bg-green-100 text-green-700' :
                driver.efficiency >= 60 ? 'bg-yellow-100 text-yellow-700' :
                'bg-red-100 text-red-700'
              }`}>
                {driver.efficiency}%
              </span>
            </div>
          </div>
          <div className="w-full bg-slate-200 rounded-full h-3">
            <div
              className={`h-3 rounded-full transition-all duration-500 ${
                driver.efficiency >= 80 ? 'bg-green-500' :
                driver.efficiency >= 60 ? 'bg-yellow-500' :
                'bg-red-500'
              }`}
              style={{ width: `${(driver.averageHours / maxHours) * 100}%` }}
            ></div>
          </div>
        </div>
      ))}
    </div>
  );
}

export default PerformanceChart;