import React from 'react';
import { Truck, Package, Map, TrendingUp, Clock, DollarSign, Users, AlertTriangle } from 'lucide-react';
import { Driver, Order, Route } from '../types';
import KPICard from './KPICard';
import PerformanceChart from './PerformanceChart';

interface DashboardProps {
  drivers: Driver[];
  orders: Order[];
  routes: Route[];
}

function Dashboard({ drivers, orders, routes }: DashboardProps) {
  // Calculate KPIs
  const totalRevenue = orders.reduce((sum, order) => sum + order.value_rs, 0);
  const averageDeliveryTime = orders.reduce((sum, order) => sum + order.delivery_minutes, 0) / orders.length;
  const activeDrivers = drivers.filter(d => d.averageHours > 0).length;
  const totalDistance = routes.reduce((sum, route) => sum + route.distance_km, 0);
  
  // On-time delivery calculation (assuming baseline is route base_time_min)
  const onTimeDeliveries = orders.filter(order => {
    const route = routes.find(r => r.route_id === order.route_id);
    return route && order.delivery_minutes <= route.base_time_min;
  }).length;
  const onTimeRate = (onTimeDeliveries / orders.length) * 100;

  const topDrivers = [...drivers]
    .sort((a, b) => b.efficiency - a.efficiency)
    .slice(0, 5);

  const topRoutes = [...routes]
    .sort((a, b) => b.totalValue - a.totalValue)
    .slice(0, 5);

  const recentOrders = [...orders]
    .sort((a, b) => b.order_id - a.order_id)
    .slice(0, 6);

  return (
    <div className="space-y-8">
      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Total Revenue"
          value={`₹${totalRevenue.toLocaleString()}`}
          icon={DollarSign}
          trend={8.2}
          color="green"
        />
        <KPICard
          title="Active Drivers"
          value={activeDrivers.toString()}
          icon={Users}
          trend={2.1}
          color="blue"
        />
        <KPICard
          title="Total Orders"
          value={orders.length.toString()}
          icon={Package}
          trend={12.5}
          color="purple"
        />
        <KPICard
          title="On-Time Rate"
          value={`${onTimeRate.toFixed(1)}%`}
          icon={Clock}
          trend={-1.2}
          color="amber"
        />
      </div>

      {/* Charts and Analytics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Driver Performance Overview</h3>
          <PerformanceChart drivers={drivers} />
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Route Efficiency</h3>
          <div className="space-y-4">
            {topRoutes.map(route => {
              const efficiencyScore = route.averageDeliveryTime > 0 
                ? Math.max(0, 100 - ((route.averageDeliveryTime - route.base_time_min) / route.base_time_min) * 100)
                : 0;
              
              return (
                <div key={route.route_id} className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div className="flex items-center justify-center w-8 h-8 bg-blue-100 rounded-lg">
                      <Map className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-medium text-slate-900">Route {route.route_id}</p>
                      <p className="text-sm text-slate-500">{route.distance_km}km • {route.traffic_level} traffic</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="font-medium text-slate-900">{efficiencyScore.toFixed(1)}%</p>
                    <p className="text-sm text-slate-500">₹{route.totalValue.toLocaleString()}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Top Performers and Recent Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Top Drivers</h3>
          <div className="space-y-4">
            {topDrivers.map((driver, index) => (
              <div key={driver.name} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className={`flex items-center justify-center w-6 h-6 rounded-full text-xs font-medium ${
                    index === 0 ? 'bg-yellow-100 text-yellow-800' :
                    index === 1 ? 'bg-gray-100 text-gray-700' :
                    index === 2 ? 'bg-amber-100 text-amber-800' :
                    'bg-slate-100 text-slate-600'
                  }`}>
                    {index + 1}
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">{driver.name}</p>
                    <p className="text-sm text-slate-500">{driver.averageHours}h avg</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-green-600">{driver.efficiency}%</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Quick Stats</h3>
          <div className="space-y-4">
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-600">Average Delivery Time</span>
              <span className="font-medium">{Math.round(averageDeliveryTime)} min</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-600">Total Distance Covered</span>
              <span className="font-medium">{totalDistance} km</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-600">Average Order Value</span>
              <span className="font-medium">₹{Math.round(totalRevenue / orders.length)}</span>
            </div>
            <div className="flex items-center justify-between py-2">
              <span className="text-slate-600">High Traffic Routes</span>
              <span className="font-medium">{routes.filter(r => r.traffic_level === 'High').length}</span>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <h3 className="text-lg font-semibold text-slate-900 mb-4">Recent Orders</h3>
          <div className="space-y-3">
            {recentOrders.map(order => (
              <div key={order.order_id} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-100 rounded-lg">
                    <Package className="w-4 h-4 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium text-slate-900">#{order.order_id}</p>
                    <p className="text-sm text-slate-500">Route {order.route_id}</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="font-medium text-slate-900">₹{order.value_rs}</p>
                  <p className="text-sm text-slate-500">{order.delivery_time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;