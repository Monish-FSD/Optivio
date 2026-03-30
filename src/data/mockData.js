// Mock data for Optivio - Sales Intelligence Platform

export const monthlySales = [
  { month: 'Apr', actual: 42000, predicted: 40000, revenue: 42000, profit: 12600, orders: 320 },
  { month: 'May', actual: 48000, predicted: 45000, revenue: 48000, profit: 15360, orders: 375 },
  { month: 'Jun', actual: 45000, predicted: 47000, revenue: 45000, profit: 13500, orders: 350 },
  { month: 'Jul', actual: 52000, predicted: 50000, revenue: 52000, profit: 18200, orders: 410 },
  { month: 'Aug', actual: 58000, predicted: 55000, revenue: 58000, profit: 20300, orders: 460 },
  { month: 'Sep', actual: 54000, predicted: 57000, revenue: 54000, profit: 16200, orders: 425 },
  { month: 'Oct', actual: 61000, predicted: 59000, revenue: 61000, profit: 22570, orders: 480 },
  { month: 'Nov', actual: 67000, predicted: 64000, revenue: 67000, profit: 25460, orders: 530 },
  { month: 'Dec', actual: 71000, predicted: 69000, revenue: 71000, profit: 27690, orders: 560 },
  { month: 'Jan', actual: 65000, predicted: 70000, revenue: 65000, profit: 22750, orders: 510 },
  { month: 'Feb', actual: 69000, predicted: 67000, revenue: 69000, profit: 24150, orders: 545 },
  { month: 'Mar', actual: 75000, predicted: 72000, revenue: 75000, profit: 30000, orders: 590 },
];

export const dailySales = Array.from({ length: 30 }, (_, i) => ({
  day: `Mar ${i + 1}`,
  sales: Math.floor(1800 + Math.random() * 1200),
  orders: Math.floor(15 + Math.random() * 20),
}));

export const topProducts = [
  { rank: 1, name: 'Premium Wireless Headphones', category: 'Electronics', sales: 9840, revenue: 295200, growth: 22.4 },
  { rank: 2, name: 'Ergonomic Office Chair', category: 'Furniture', sales: 7620, revenue: 228600, growth: 18.7 },
  { rank: 3, name: 'Smart Fitness Tracker', category: 'Wearables', sales: 6540, revenue: 163500, growth: 31.2 },
  { rank: 4, name: 'Coffee Maker Pro', category: 'Appliances', sales: 5890, revenue: 117800, growth: 9.8 },
  { rank: 5, name: 'Laptop Stand Adjustable', category: 'Accessories', sales: 5120, revenue: 71680, growth: 14.5 },
];

export const regionData = [
  { region: 'North', sales: 185000, growth: 18.2, color: '#3b82f6' },
  { region: 'South', sales: 142000, growth: 12.5, color: '#60a5fa' },
  { region: 'East', sales: 167000, growth: 22.1, color: '#0ea5e9' },
  { region: 'West', sales: 134000, growth: 7.8, color: '#0d9488' },
  { region: 'Central', sales: 98000, growth: -3.2, color: '#64748b' },
];

export const demandForecast = {
  highDemand: [
    { product: 'Premium Wireless Headphones', currentStock: 240, predicted: 420, change: 75 },
    { product: 'Smart Fitness Tracker', currentStock: 180, predicted: 310, change: 72 },
    { product: 'Gaming Mechanical Keyboard', currentStock: 150, predicted: 245, change: 63 },
    { product: 'Electric Standing Desk', currentStock: 90, predicted: 145, change: 61 },
    { product: '4K Webcam Pro', currentStock: 130, predicted: 205, change: 58 },
  ],
  lowDemand: [
    { product: 'Vintage Desk Lamp', currentStock: 450, predicted: 120, change: -73 },
    { product: 'Fax Machine Classic', currentStock: 200, predicted: 40, change: -80 },
    { product: 'Cable USB-A (Pack 5)', currentStock: 600, predicted: 180, change: -70 },
    { product: 'Wired Mouse Basic', currentStock: 380, predicted: 95, change: -75 },
    { product: 'CRT Monitor 17"', currentStock: 80, predicted: 12, change: -85 },
  ],
};

export const alerts = [
  { id: 1, type: 'danger', title: 'Sales Drop Alert', desc: 'Central region sales dropped 18% below threshold', time: '2 min ago', icon: '📉' },
  { id: 2, type: 'warning', title: 'Low Stock Warning', desc: 'Smart Fitness Tracker stock at 23 units (critical low)', time: '15 min ago', icon: '📦' },
  { id: 3, type: 'success', title: 'Sales Spike Detected', desc: 'Electronics category +34% surge — restock recommended', time: '1 hr ago', icon: '🚀' },
  { id: 4, type: 'warning', title: 'High Demand Alert', desc: 'Premium Headphones demand 75% above forecast', time: '2 hr ago', icon: '⚡' },
  { id: 5, type: 'danger', title: 'Out of Stock Risk', desc: 'Gaming Keyboard predicted OOS in 3 days', time: '3 hr ago', icon: '⚠️' },
  { id: 6, type: 'info', title: 'Revenue Milestone', desc: 'March revenue has crossed ₹75L target early', time: '5 hr ago', icon: '🏆' },
];

export const customers = [
  { id: 1, name: 'Ravi Kumar', type: 'returning', orders: 24, totalSpend: 48600, lastOrder: '2 days ago', gradient: 'linear-gradient(135deg,#3b82f6,#60a5fa)' },
  { id: 2, name: 'Priya Sharma', type: 'new', orders: 3, totalSpend: 12400, lastOrder: '1 day ago', gradient: 'linear-gradient(135deg,#0ea5e9,#bae6fd)' },
  { id: 3, name: 'Arun Patel', type: 'returning', orders: 18, totalSpend: 38900, lastOrder: '5 days ago', gradient: 'linear-gradient(135deg,#0d9488,#0ea5e9)' },
  { id: 4, name: 'Meena Joshi', type: 'returning', orders: 31, totalSpend: 67200, lastOrder: '1 day ago', gradient: 'linear-gradient(135deg,#64748b,#334155)' },
  { id: 5, name: 'Vikram Singh', type: 'new', orders: 1, totalSpend: 4800, lastOrder: 'Today', gradient: 'linear-gradient(135deg,#94a3b8,#60a5fa)' },
  { id: 6, name: 'Ananya Gupta', type: 'returning', orders: 12, totalSpend: 29400, lastOrder: '3 days ago', gradient: 'linear-gradient(135deg,#3b82f6,#0ea5e9)' },
];

export const inventory = [
  { id: 1, name: 'Premium Wireless Headphones', sku: 'ELEC-001', stock: 240, threshold: 50, sold30d: 310, status: 'in', daysLeft: 23 },
  { id: 2, name: 'Smart Fitness Tracker', sku: 'WEAR-002', stock: 23, threshold: 50, sold30d: 280, status: 'low', daysLeft: 2 },
  { id: 3, name: 'Gaming Mechanical Keyboard', sku: 'ACCS-003', stock: 0, threshold: 30, sold30d: 195, status: 'out', daysLeft: 0 },
  { id: 4, name: 'Ergonomic Office Chair', sku: 'FURN-004', stock: 180, threshold: 20, sold30d: 145, status: 'in', daysLeft: 37 },
  { id: 5, name: 'Coffee Maker Pro', sku: 'APPL-005', stock: 42, threshold: 40, sold30d: 120, status: 'low', daysLeft: 10 },
  { id: 6, name: 'Laptop Stand Adjustable', sku: 'ACCS-006', stock: 320, threshold: 25, sold30d: 180, status: 'in', daysLeft: 53 },
  { id: 7, name: '4K Webcam Pro', sku: 'ELEC-007', stock: 0, threshold: 20, sold30d: 160, status: 'out', daysLeft: 0 },
  { id: 8, name: 'Electric Standing Desk', sku: 'FURN-008', stock: 35, threshold: 15, sold30d: 95, status: 'in', daysLeft: 11 },
];

export const chatResponses = {
  'total sales': { text: 'Total sales for March 2026 is ₹75,000. This is a 8.7% increase from February.', data: null },
  'revenue': { text: 'Total Revenue this month: ₹75,000. YTD Revenue: ₹7,26,000.', data: null },
  'top product': { text: 'Top-performing product this month:', data: topProducts.slice(0, 3) },
  'profit': { text: 'Total profit for March 2026 is ₹30,000 (40% margin). Up 24.3% from last month.', data: null },
  'orders': { text: 'Total orders this month: 590. Average order value: ₹1,271.', data: null },
  'alert': { text: 'You have 3 active alerts: 1 critical (sales drop), 2 warnings (low stock & high demand).', data: null },
  'stock': { text: 'Current inventory status:', data: inventory.slice(0, 4) },
  'growth': { text: 'Sales growth this month is +8.7%. North region leads with 18.2% growth.', data: null },
  'region': { text: 'Region-wise performance:', data: regionData },
  'forecast': { text: 'Next month sales prediction: ₹80,400 (based on Linear Regression model with 94.3% accuracy).', data: null },
  'customer': { text: 'Customer analytics:', data: customers.slice(0, 3) },
};

export const healthScoreData = {
  score: 78,
  status: 'Good',
  color: '#0d9488',
  breakdown: [
    { label: 'Sales Growth', score: 82, color: '#3b82f6' },
    { label: 'Profit Margin', score: 75, color: '#0d9488' },
    { label: 'Customer Retention', score: 68, color: '#0ea5e9' },
    { label: 'Inventory Health', score: 70, color: '#64748b' },
    { label: 'Order Volume', score: 88, color: '#60a5fa' },
  ],
};

export const insights = [
  { icon: '📈', type: 'positive', text: 'Sales increased <strong>8.7%</strong> this month — best quarter performance in 2 years.' },
  { icon: '🏆', text: 'North Region is <strong>outperforming</strong> all other regions with 18.2% growth.', type: 'positive' },
  { icon: '🚀', text: 'Electronics category shows a <strong>31.2% demand surge</strong> — consider increasing budget.', type: 'positive' },
  { icon: '⚠️', text: 'Central region growth dropped <strong>3.2%</strong> — market research recommended.', type: 'negative' },
  { icon: '📦', text: '<strong>2 products</strong> are critically low on stock and may go out within 2-3 days.', type: 'negative' },
  { icon: '💰', text: 'Average order value increased to <strong>₹1,271</strong> (+12.4% vs last month).', type: 'positive' },
  { icon: '👥', text: 'Returning customer ratio is <strong>68%</strong> — strong loyalty indicators.', type: 'positive' },
  { icon: '🔮', text: 'ML model predicts <strong>₹80,400</strong> revenue next month with 94.3% confidence.', type: 'neutral' },
];

export const predictionData = {
  nextMonthPrediction: 80400,
  accuracy: 94.3,
  confidence: 'High',
  history: monthlySales,
};
