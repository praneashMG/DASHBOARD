import React from 'react';
import { BarChart3, PieChart, TrendingUp, Clock } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from 'recharts';
import { Driver, Order, Route } from '../types';

interface AnalyticsViewProps {
  drivers: Driver[];
  orders: Order[];
  routes: Route[];
}

// Simple helper for traffic icon (customize as needed)
const getTrafficIcon = (level: string) => {
  const color =
    level === 'Low' ? 'text-green-500' :
    level === 'Medium' ? 'text-yellow-500' :
    'text-red-500';

  return <span className={color}>●</span>;
};

function AnalyticsView({ drivers, orders, routes }: AnalyticsViewProps) {
  // Calculate analytics
  const totalRevenue = orders.reduce((sum, order) => sum + (order.value_rs || 0), 0);
  const averageOrderValue = orders.length ? totalRevenue / orders.length : 0;

  // Compute route distribution with orders count and total value per route
  const routeDistribution = routes.map(route => {
    const routeOrders = orders.filter(o => o.route_id === route.route_id);
    const totalOrders = routeOrders.length;
    const totalValue = routeOrders.reduce((sum, o) => sum + (o.value_rs || 0), 0);
    return {
      ...route,
      totalOrders,
      totalValue,
      percentage: orders.length ? (totalOrders / orders.length) * 100 : 0,
    };
  });

  // Prepare data for bar chart: orders count per route
  const barChartData = routeDistribution.map(route => ({
    name: `Route ${route.route_id}`,
    orders: route.totalOrders,
  }));

  // Delivery time distribution ranges
  const timeRanges = [
    { label: '0-30 min', min: 0, max: 30 },
    { label: '31-60 min', min: 31, max: 60 },
    { label: '61-90 min', min: 61, max: 90 },
    { label: '91-120 min', min: 91, max: 120 },
    { label: '120+ min', min: 121, max: Infinity },
  ];

  // Calculate delivery time distribution (delivery_minutes expected on Order)
  const deliveryTimeDistribution = timeRanges.map(range => {
    const count = orders.filter(
      order => (order as any).delivery_minutes !== undefined &&
               (order as any).delivery_minutes >= range.min &&
               (order as any).delivery_minutes <= range.max
    ).length;
    return { ...range, count };
  });

  // Driver performance computations
  const driverPerformance = drivers.map(driver => {
    const totalHours = driver.past_week_hours.reduce((a, b) => a + b, 0);
    const hoursPerDay = totalHours / 7;
    const avgHours = hoursPerDay;
    const efficiency = Math.min(100, Math.round((hoursPerDay / driver.shift_hours) * 100));
    const productivityScore = (efficiency + (avgHours / driver.shift_hours) * 100) / 2;
    return { ...driver, hoursPerDay, averageHours: avgHours, efficiency, productivityScore };
  });

  // Traffic impact on delivery times
  const trafficImpact = routes.map(route => {
    const routeOrders = orders.filter(o => o.route_id === route.route_id && (o as any).delivery_minutes !== undefined);
    const avgDeliveryTime =
      routeOrders.length > 0
        ? routeOrders.reduce((sum, o) => sum + (o as any).delivery_minutes, 0) / routeOrders.length
        : 0;
    const delay = avgDeliveryTime > route.base_time_min ? avgDeliveryTime - route.base_time_min : 0;
    return {
      ...route,
      avgDeliveryTime,
      delay,
      delayPercentage: route.base_time_min > 0 ? (delay / route.base_time_min) * 100 : 0,
    };
  });

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h2 className="text-2xl font-bold text-slate-900">Analytics Dashboard</h2>
        <p className="text-slate-600 mt-1">Comprehensive insights into delivery operations</p>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-blue-100 text-sm">Average Order Value</p>
              <p className="text-2xl font-bold">₹{Math.round(averageOrderValue)}</p>
            </div>
            <BarChart3 className="w-8 h-8 text-blue-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-green-500 to-green-600 rounded-xl text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-green-100 text-sm">Driver Efficiency</p>
              <p className="text-2xl font-bold">
                {drivers.length
                  ? Math.round(driverPerformance.reduce((sum, d) => sum + d.efficiency, 0) / drivers.length)
                  : 0}%
              </p>
            </div>
            <TrendingUp className="w-8 h-8 text-green-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-purple-100 text-sm">Revenue per Route</p>
              <p className="text-2xl font-bold">
                ₹{routes.length ? Math.round(totalRevenue / routes.length) : 0}
              </p>
            </div>
            <PieChart className="w-8 h-8 text-purple-200" />
          </div>
        </div>

        <div className="bg-gradient-to-r from-amber-500 to-amber-600 rounded-xl text-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-amber-100 text-sm">Avg Delivery Time</p>
              <p className="text-2xl font-bold">
                {orders.length && (orders as any)[0].delivery_minutes !== undefined
                  ? `${Math.round(orders.reduce((sum, o) => sum + (o as any).delivery_minutes, 0) / orders.length)} min`
                  : 'N/A'}
              </p>
            </div>
            <Clock className="w-8 h-8 text-amber-200" />
          </div>
        </div>
      </div>

      {/* Bar Chart: Orders per Route */}
      <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
        <h3 className="text-lg font-semibold text-slate-900 mb-6">Orders per Route</h3>
        <ResponsiveContainer width="100%" height={300}>
          <BarChart data={barChartData} margin={{ top: 20, right: 30, left: 20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="name" />
            <YAxis />
            <Tooltip />
            <Bar dataKey="orders" fill="#8884d8" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      {/* Add your other UI blocks such as deliveryTimeDistribution, trafficImpact, driverPerformance analysis here */}
      {/* Use similar patterns and premade components to visualize as needed */}

    </div>
  );
}

export default AnalyticsView;
