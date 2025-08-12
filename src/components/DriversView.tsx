import React, { useState } from 'react';
import { Search, Filter, Download, User, Clock, TrendingUp, AlertCircle } from 'lucide-react';
import { Driver } from '../types';

interface DriversViewProps {
  drivers: Driver[];
}

function DriversView({ drivers }: DriversViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [sortBy, setSortBy] = useState<'name' | 'efficiency' | 'totalHours' | 'averageHours'>('efficiency');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredDrivers = drivers
    .filter(driver => 
      driver.name.toLowerCase().includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      
      if (typeof aValue === 'string') {
        return aValue.localeCompare(bValue as string) * multiplier;
      }
      return ((aValue as number) - (bValue as number)) * multiplier;
    });

  const getEfficiencyBadge = (efficiency: number) => {
    if (efficiency >= 80) return 'bg-green-100 text-green-800 border-green-200';
    if (efficiency >= 60) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-red-100 text-red-800 border-red-200';
  };

  const getWeeklyTrend = (hours: number[]) => {
    if (hours.length < 2) return 0;
    const recent = hours.slice(-3).reduce((a, b) => a + b, 0) / 3;
    const earlier = hours.slice(0, 3).reduce((a, b) => a + b, 0) / 3;
    return ((recent - earlier) / earlier) * 100;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Driver Management</h2>
          <p className="text-slate-600 mt-1">Monitor driver performance and work schedules</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          <span>Export Data</span>
        </button>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search drivers..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <div className="flex space-x-2">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          >
            <option value="efficiency">Sort by Efficiency</option>
            <option value="totalHours">Sort by Total Hours</option>
            <option value="averageHours">Sort by Average Hours</option>
            <option value="name">Sort by Name</option>
          </select>
          <button
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
            className="px-3 py-2 border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors"
          >
            {sortOrder === 'asc' ? '↑' : '↓'}
          </button>
        </div>
      </div>

      {/* Drivers Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDrivers.map(driver => {
          const weeklyTrend = getWeeklyTrend(driver.past_week_hours);
          
          return (
            <div key={driver.name} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                    <User className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">{driver.name}</h3>
                    <p className="text-sm text-slate-500">Driver ID: {driver.name.substring(0, 3).toUpperCase()}</p>
                  </div>
                </div>
                <span className={`px-2 py-1 rounded-full text-xs font-medium border ${getEfficiencyBadge(driver.efficiency)}`}>
                  {driver.efficiency}% efficient
                </span>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Shift Hours</span>
                  <span className="font-medium">{driver.shift_hours}h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Weekly Average</span>
                  <span className="font-medium">{driver.averageHours}h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total Hours</span>
                  <span className="font-medium">{driver.totalHours}h</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Weekly Trend</span>
                  <div className="flex items-center space-x-1">
                    {weeklyTrend > 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-500" />
                    ) : (
                      <TrendingUp className="w-4 h-4 text-red-500 transform rotate-180" />
                    )}
                    <span className={`text-sm font-medium ${
                      weeklyTrend > 0 ? 'text-green-600' : 'text-red-600'
                    }`}>
                      {Math.abs(weeklyTrend).toFixed(1)}%
                    </span>
                  </div>
                </div>
              </div>

              {/* Weekly Hours Chart */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <p className="text-sm font-medium text-slate-700 mb-2">Weekly Hours</p>
                <div className="flex items-end space-x-1 h-16">
                  {driver.past_week_hours.map((hours, index) => (
                    <div key={index} className="flex-1 flex flex-col items-center">
                      <div
                        className="w-full bg-blue-500 rounded-t transition-all duration-300 hover:bg-blue-600"
                        style={{ height: `${(hours / Math.max(...driver.past_week_hours)) * 100}%` }}
                      ></div>
                      <span className="text-xs text-slate-500 mt-1">{['M', 'T', 'W', 'T', 'F', 'S', 'S'][index]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default DriversView;