import { Driver, Order, Route } from '../types';

const driversCSV = `name,shift_hours,past_week_hours
Amit,6,6|8|7|7|7|6|10
Priya,6,10|9|6|6|6|7|7
Rohit,10,10|6|10|7|10|9|7
Neha,9,10|8|6|7|9|8|8
Karan,7,7|8|6|6|9|6|8
Sneha,8,10|8|6|9|10|6|9
Vikram,6,10|8|10|8|10|7|6
Anjali,6,7|8|6|7|6|9|8
Manoj,9,8|7|8|8|7|8|6
Pooja,10,7|10|7|7|9|9|8`;

const ordersCSV = `order_id,value_rs,route_id,delivery_time
1,2594,7,02:07
2,1835,6,01:19
3,766,9,01:06
4,572,1,02:02
5,826,3,00:35
6,2642,2,01:02
7,1763,10,01:47
8,2367,5,01:00
9,247,2,01:12
10,1292,6,01:12
11,1402,7,01:40
12,2058,1,02:11
13,2250,3,00:40
14,635,5,01:05
15,2279,10,01:30
16,826,6,01:15
17,2409,9,00:35
18,2653,6,01:36
19,279,2,01:01
20,1459,4,00:53
21,1186,10,01:23
22,550,8,01:10
23,2381,3,00:16
24,2902,8,01:41
25,876,5,00:58
26,2684,7,01:43
27,2408,4,01:09
28,1834,6,01:33
29,2319,8,01:13
30,1215,4,00:54
31,1584,1,02:32
32,2468,4,01:27
33,1102,1,01:59
34,2784,1,02:09
35,476,1,02:16
36,490,9,00:50
37,1340,8,01:19
38,2408,3,00:44
39,2560,8,01:21
40,2137,7,01:42
41,586,2,01:05
42,1651,7,01:56
43,2112,1,02:01
44,448,7,01:51
45,647,4,01:02
46,979,9,01:03
47,774,7,01:41
48,1340,8,01:21
49,508,8,01:41
50,601,1,02:29`;

const routesCSV = `route_id,distance_km,traffic_level,base_time_min
1,25,High,125
2,12,High,48
3,6,Low,18
4,15,Medium,60
5,7,Low,35
6,15,Low,75
7,20,Medium,100
8,19,Low,76
9,9,Low,45
10,22,High,88`;

function parseTimeToMinutes(timeStr: string): number {
  const [hours, minutes] = timeStr.split(':').map(Number);
  return hours * 60 + minutes;
}

function calculateDriverEfficiency(driver: Driver): number {
  // Calculate efficiency based on consistency and total hours
  const avgHours = driver.averageHours;
  const variance = driver.past_week_hours.reduce((acc, hours) => {
    return acc + Math.pow(hours - avgHours, 2);
  }, 0) / driver.past_week_hours.length;
  
  const consistency = Math.max(0, 100 - variance * 2);
  const utilization = Math.min(100, (avgHours / 10) * 100);
  
  return Math.round((consistency * 0.4 + utilization * 0.6));
}

export async function parseCSVData(): Promise<{
  drivers: Driver[];
  orders: Order[];
  routes: Route[];
}> {
  // Parse drivers
  const driversLines = driversCSV.trim().split('\n').slice(1);
  const drivers: Driver[] = driversLines.map(line => {
    const [name, shift_hours, past_week_hours] = line.split(',');
    const weekHours = past_week_hours.split('|').map(Number);
    const totalHours = weekHours.reduce((sum, hours) => sum + hours, 0);
    const averageHours = totalHours / weekHours.length;
    
    const driver: Driver = {
      name,
      shift_hours: Number(shift_hours),
      past_week_hours: weekHours,
      totalHours,
      averageHours: Math.round(averageHours * 10) / 10,
      efficiency: 0
    };
    
    driver.efficiency = calculateDriverEfficiency(driver);
    return driver;
  });

  // Parse routes
  const routesLines = routesCSV.trim().split('\n').slice(1);
  const routes: Route[] = routesLines.map(line => {
    const [route_id, distance_km, traffic_level, base_time_min] = line.split(',');
    return {
      route_id: Number(route_id),
      distance_km: Number(distance_km),
      traffic_level: traffic_level as 'Low' | 'Medium' | 'High',
      base_time_min: Number(base_time_min),
      totalOrders: 0,
      totalValue: 0,
      averageDeliveryTime: 0
    };
  });

  // Parse orders
  const ordersLines = ordersCSV.trim().split('\n').slice(1);
  const orders: Order[] = ordersLines.map(line => {
    const [order_id, value_rs, route_id, delivery_time] = line.split(',');
    const routeData = routes.find(r => r.route_id === Number(route_id));
    
    return {
      order_id: Number(order_id),
      value_rs: Number(value_rs),
      route_id: Number(route_id),
      delivery_time,
      delivery_minutes: parseTimeToMinutes(delivery_time),
      route: routeData
    };
  });

  // Calculate route statistics
  routes.forEach(route => {
    const routeOrders = orders.filter(order => order.route_id === route.route_id);
    route.orders = routeOrders;
    route.totalOrders = routeOrders.length;
    route.totalValue = routeOrders.reduce((sum, order) => sum + order.value_rs, 0);
    route.averageDeliveryTime = routeOrders.length > 0 
      ? Math.round(routeOrders.reduce((sum, order) => sum + order.delivery_minutes, 0) / routeOrders.length)
      : 0;
  });

  return { drivers, orders, routes };
}