export interface Driver {
  name: string;
  shift_hours: number;
  past_week_hours: number[];
  totalHours: number;
  averageHours: number;
  efficiency: number;
}

export interface Order {
  order_id: number;
  value_rs: number;
  route_id: number;
  delivery_time: string;
  delivery_minutes: number;
  route?: Route;
}

export interface Route {
  route_id: number;
  distance_km: number;
  traffic_level: 'Low' | 'Medium' | 'High';
  base_time_min: number;
  orders?: Order[];
  totalOrders: number;
  totalValue: number;
  averageDeliveryTime: number;
}

export interface DashboardStats {
  totalDrivers: number;
  totalOrders: number;
  totalRoutes: number;
  totalRevenue: number;
  averageDeliveryTime: number;
  onTimeDeliveryRate: number;
  activeDrivers: number;
  totalDistance: number;
}