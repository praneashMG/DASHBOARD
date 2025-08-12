import React, { useState } from 'react';
import { Search, Filter, Download, Package, Clock, MapPin, DollarSign } from 'lucide-react';
import { Order, Route } from '../types';

interface OrdersViewProps {
  orders: Order[];
  routes: Route[];
}

function OrdersView({ orders, routes }: OrdersViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterRoute, setFilterRoute] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'order_id' | 'value_rs' | 'delivery_minutes'>('order_id');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');

  const filteredOrders = orders
    .filter(order => {
      const matchesSearch = order.order_id.toString().includes(searchTerm) ||
                          order.value_rs.toString().includes(searchTerm);
      const matchesRoute = filterRoute === 'all' || order.route_id.toString() === filterRoute;
      return matchesSearch && matchesRoute;
    })
    .sort((a, b) => {
      const aValue = a[sortBy];
      const bValue = b[sortBy];
      const multiplier = sortOrder === 'asc' ? 1 : -1;
      return ((aValue as number) - (bValue as number)) * multiplier;
    });

  const getDeliveryStatus = (order: Order) => {
    const route = routes.find(r => r.route_id === order.route_id);
    if (!route) return 'unknown';
    
    if (order.delivery_minutes <= route.base_time_min * 0.9) return 'early';
    if (order.delivery_minutes <= route.base_time_min) return 'on-time';
    return 'delayed';
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'early':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'on-time':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'delayed':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const formatTime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return `${hours.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}`;
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
        <div>
          <h2 className="text-2xl font-bold text-slate-900">Order Management</h2>
          <p className="text-slate-600 mt-1">Track and analyze delivery orders</p>
        </div>
        <button className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors">
          <Download className="w-4 h-4" />
          <span>Export Orders</span>
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Orders</p>
              <p className="text-2xl font-bold text-slate-900">{orders.length}</p>
            </div>
            <Package className="w-8 h-8 text-purple-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Total Revenue</p>
              <p className="text-2xl font-bold text-slate-900">₹{orders.reduce((sum, o) => sum + o.value_rs, 0).toLocaleString()}</p>
            </div>
            <DollarSign className="w-8 h-8 text-green-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">Avg Delivery Time</p>
              <p className="text-2xl font-bold text-slate-900">
                {formatTime(Math.round(orders.reduce((sum, o) => sum + o.delivery_minutes, 0) / orders.length))}
              </p>
            </div>
            <Clock className="w-8 h-8 text-blue-600" />
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-sm border border-slate-200 p-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-600">On-Time Rate</p>
              <p className="text-2xl font-bold text-slate-900">
                {((orders.filter(o => getDeliveryStatus(o) !== 'delayed').length / orders.length) * 100).toFixed(1)}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-amber-600" />
          </div>
        </div>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 w-4 h-4" />
          <input
            type="text"
            placeholder="Search orders..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
          />
        </div>
        <select
          value={filterRoute}
          onChange={(e) => setFilterRoute(e.target.value)}
          className="px-3 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
        >
          <option value="all">All Routes</option>
          {routes.map(route => (
            <option key={route.route_id} value={route.route_id.toString()}>
              Route {route.route_id}
            </option>
          ))}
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
          <option value="order_id-desc">Order ID (Newest)</option>
          <option value="order_id-asc">Order ID (Oldest)</option>
          <option value="value_rs-desc">Value (High to Low)</option>
          <option value="value_rs-asc">Value (Low to High)</option>
          <option value="delivery_minutes-asc">Delivery Time (Fast)</option>
          <option value="delivery_minutes-desc">Delivery Time (Slow)</option>
        </select>
      </div>

      {/* Orders Table */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Order
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Value
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Route
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Delivery Time
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase tracking-wider">
                  Traffic
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              {filteredOrders.map(order => {
                const status = getDeliveryStatus(order);
                const route = routes.find(r => r.route_id === order.route_id);
                
                return (
                  <tr key={order.order_id} className="hover:bg-slate-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg mr-3">
                          <Package className="w-4 h-4 text-purple-600" />
                        </div>
                        <div>
                          <div className="text-sm font-medium text-slate-900">#{order.order_id}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">₹{order.value_rs.toLocaleString()}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <MapPin className="w-4 h-4 text-slate-400 mr-1" />
                        <span className="text-sm text-slate-900">Route {order.route_id}</span>
                      </div>
                      {route && (
                        <div className="text-xs text-slate-500">{route.distance_km}km</div>
                      )}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-slate-900">{order.delivery_time}</div>
                      <div className="text-xs text-slate-500">{order.delivery_minutes} minutes</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${getStatusBadge(status)}`}>
                        {status === 'early' && 'Early'}
                        {status === 'on-time' && 'On Time'}
                        {status === 'delayed' && 'Delayed'}
                        {status === 'unknown' && 'Unknown'}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      {route && (
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          route.traffic_level === 'Low' ? 'bg-green-100 text-green-800' :
                          route.traffic_level === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                          'bg-red-100 text-red-800'
                        }`}>
                          {route.traffic_level}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default OrdersView;