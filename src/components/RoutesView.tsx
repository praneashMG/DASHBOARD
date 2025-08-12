import React, { useState } from 'react';
import { Search, Filter, Download, Map, Truck, Clock, TrendingUp, AlertTriangle } from 'lucide-react';
import { Route, Order } from '../types';

interface RoutesViewProps {
  routes: Route[];
  orders: Order[];
}

function RoutesView({ routes, orders }: RoutesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTraffic, setFilterTraffic] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'route_id' | 'distance_km' | 'totalValue' | 'averageDeliveryTime'>('totalValue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredRoutes = routes
    .filter(route => {
      const matchesSearch = route.route_id.toString().includes(searchTerm);
      const matchesTraffic = filterTraffic === 'all' || route.traffic_level === filterTraffic;
      return matchesSearch && matchesTraffic;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      return ((aValue as number) - (bValue as number)) * multiplier;
    });

  const getEfficiencyScore = (route: Route) => {
    if (route.averageDeliveryTime === 0) return 0;
    return Math.max(0, 100 - ((route.averageDeliveryTime - route.base_time_min) / route.base_time_min) * 100);
  };

  const getTrafficIcon = (traffic: string) => {
    switch (traffic) {
      case 'Low':
        return <div className="w-2 h-2 bg-green-500 rounded-full"></div>;
      case 'Medium':
        return <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>;
      case 'High':
        return <div className="w-2 h-2 bg-red-500 rounded-full"></div>;
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Route Management</h2>
          <p className="text-slate-600 mt-1">Optimize delivery routes and monitor performance</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          <span>Export Routes</span>
        </button>
      </div>

      {/* Summary Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Routes</p>
              <p className="text-2xl font-bold text-slate-900">{routes.length}</p>
            </div>
            <Map className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Avg Distance</p>
              <p className="text-2xl font-bold text-slate-900">
                {(routes.reduce((sum, r) => sum + r.distance_km, 0) / routes.length).toFixed(1)}km
              </p>
            </div>
            <Truck className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">High Traffic Routes</p>
              <p className="text-2xl font-bold text-slate-900">
                {routes.filter(r => r.traffic_level === 'High').length}
              </p>
            </div>
            <AlertTriangle className="w-8 h-8 text-red-600" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search routes..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterTraffic}
          onChange={(e) => setFilterTraffic(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Traffic Levels</option>
          <option value="Low">Low Traffic</option>
          <option value="Medium">Medium Traffic</option>
          <option value="High">High Traffic</option>
        </select>
        <select
          value={`${sortBy}-${sortOrder}`}
          onChange={(e) => {
            const [field, order] = e.target.value.split('-');
            setSortBy(field as any);
            setSortOrder(order as any);
          }}
          className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="totalValue-desc">Revenue (High to Low)</option>
          <option value="totalValue-asc">Revenue (Low to High)</option>
          <option value="distance_km-asc">Distance (Short to Long)</option>
          <option value="distance_km-desc">Distance (Long to Short)</option>
          <option value="averageDeliveryTime-asc">Delivery Time (Fast)</option>
          <option value="averageDeliveryTime-desc">Delivery Time (Slow)</option>
        </select>
      </div>

      {/* Routes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredRoutes.map(route => {
          const efficiency = getEfficiencyScore(route);
          
          return (
            <div key={route.route_id} className="bg-white rounded-xl shadow-sm border border-slate-200 p-6 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-10 h-10 bg-blue-100 rounded-lg">
                    <Map className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-slate-900">Route {route.route_id}</h3>
                    <p className="text-sm text-slate-500">{route.distance_km}km distance</p>
                  </div>
                </div>
                <div className="flex items-center space-x-1">
                  {getTrafficIcon(route.traffic_level)}
                  <span className="text-xs text-slate-500">{route.traffic_level}</span>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Base Time</span>
                  <span className="font-medium">{Math.floor(route.base_time_min / 60)}h {route.base_time_min % 60}m</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total Orders</span>
                  <span className="font-medium">{route.totalOrders}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Total Revenue</span>
                  <span className="font-medium text-green-600">₹{route.totalValue.toLocaleString()}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-600">Avg Delivery</span>
                  <span className="font-medium">
                    {route.averageDeliveryTime > 0 
                      ? `${Math.floor(route.averageDeliveryTime / 60)}h ${route.averageDeliveryTime % 60}m`
                      : 'N/A'
                    }
                  </span>
                </div>
              </div>

              {/* Efficiency Bar */}
              <div className="mt-4 pt-4 border-t border-slate-200">
                <div className="flex justify-between items-center mb-2">
                  <span className="text-sm font-medium text-slate-700">Efficiency</span>
                  <span className={`text-sm font-medium ${
                    efficiency >= 80 ? 'text-green-600' :
                    efficiency >= 60 ? 'text-yellow-600' :
                    'text-red-600'
                  }`}>
                    {efficiency.toFixed(1)}%
                  </span>
                </div>
                <div className="w-full bg-slate-200 rounded-full h-2">
                  <div
                    className={`h-2 rounded-full transition-all duration-500 ${
                      efficiency >= 80 ? 'bg-green-500' :
                      efficiency >= 60 ? 'bg-yellow-500' :
                      'bg-red-500'
                    }`}
                    style={{ width: `${Math.max(efficiency, 5)}%` }}
                  ></div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default RoutesView;