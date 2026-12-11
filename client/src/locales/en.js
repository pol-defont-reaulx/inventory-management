export default {
  // Navigation
  nav: {
    overview: 'Overview',
    inventory: 'Inventory',
    orders: 'Orders',
    finance: 'Finance',
    demandForecast: 'Demand Forecast',
    reports: 'Reports',
    companyName: 'Catalyst Components',
    subtitle: 'Inventory Management System'
  },

  // Dashboard
  dashboard: {
    title: 'Overview',
    kpi: {
      title: 'Key Performance Indicators',
      inventoryTurnover: 'Inventory Turnover Rate',
      ordersFulfilled: 'Orders Fulfilled',
      orderFillRate: 'Order Fill Rate',
      revenue: 'Revenue (Orders)',
      revenueYTD: 'Revenue (Orders) YTD',
      revenueMTD: 'Revenue (Orders) MTD',
      avgProcessingTime: 'Avg Processing Time (Days)',
      goal: 'Goal'
    },
    summary: {
      title: 'Summary'
    },
    orderHealth: {
      title: 'Order Health',
      totalOrders: 'Total Orders',
      revenue: 'Revenue',
      avgOrderValue: 'Avg Order Value',
      onTimeRate: 'On-Time Rate',
      avgFulfillmentDays: 'Avg Fulfillment (Days)',
      total: 'Total'
    },
    ordersByMonth: {
      title: 'Orders by Month'
    },
    inventoryValue: {
      title: 'Inventory Value by Category'
    },
    inventoryShortages: {
      title: 'Inventory Shortages',
      noShortages: 'No inventory shortages - all orders can be fulfilled!',
      noData: 'No inventory data for selected filters',
      orderId: 'Order ID',
      sku: 'SKU',
      itemName: 'Item Name',
      quantityNeeded: 'Quantity Needed',
      quantityAvailable: 'Quantity Available',
      shortage: 'Shortage',
      daysDelayed: 'Days Delayed',
      priority: 'Priority',
      unitsShort: 'units short',
      days: 'days'
    },
    topProducts: {
      title: 'Top Products by Revenue',
      sku: 'SKU',
      product: 'Product',
      category: 'Category',
      warehouse: 'Warehouse',
      stockStatus: 'Stock Status',
      revenue: 'Revenue',
      unitsOrdered: 'Units Ordered',
      firstOrder: 'First Order',
      inStock: 'In Stock',
      lowStock: 'Low Stock'
    }
  },

  // Inventory
  inventory: {
    title: 'Inventory',
    description: 'Track and manage all inventory items',
    stockLevels: 'Stock Levels',
    skus: 'SKUs',
    searchPlaceholder: 'Search by item name...',
    clearSearch: 'Clear search',
    totalItems: 'Total Items',
    totalValue: 'Total Value',
    lowStockItems: 'Low Stock Items',
    warehouses: 'Warehouses',
    table: {
      sku: 'SKU',
      itemName: 'Item Name',
      name: 'Name',
      category: 'Category',
      warehouse: 'Warehouse',
      quantity: 'Quantity',
      quantityOnHand: 'Quantity on Hand',
      reorderPoint: 'Reorder Point',
      unitCost: 'Unit Cost',
      unitPrice: 'Unit Price',
      totalValue: 'Total Value',
      location: 'Location',
      status: 'Status'
    }
  },

  // Orders
  orders: {
    title: 'Orders',
    description: 'View and manage customer orders',
    allOrders: 'All Orders',
    totalOrders: 'Total Orders',
    totalRevenue: 'Total Revenue',
    avgOrderValue: 'Avg Order Value',
    onTimeDelivery: 'On-Time Delivery',
    itemsCount: '{count} items',
    itemsCountOne: '{count} item',
    quantity: 'Qty',
    table: {
      orderNumber: 'Order Number',
      orderId: 'Order ID',
      orderDate: 'Order Date',
      date: 'Date',
      customer: 'Customer',
      category: 'Category',
      warehouse: 'Warehouse',
      items: 'Items',
      value: 'Value',
      totalValue: 'Total Value',
      status: 'Status',
      expectedDelivery: 'Expected Delivery',
      actualDelivery: 'Actual Delivery'
    }
  },

  // Finance/Spending
  finance: {
    title: 'Finance Dashboard',
    description: 'Track revenue, costs, and financial performance',
    totalRevenue: 'Total Revenue',
    totalCosts: 'Total Costs',
    netProfit: 'Net Profit',
    avgOrderValue: 'Avg Order Value',
    fromOrders: 'From {count} orders',
    costBreakdown: 'Procurement + Operational + Labor + Overhead',
    margin: 'margin',
    perOrderRevenue: 'Per order revenue',
    revenueVsCosts: {
      title: 'Monthly Revenue vs Costs',
      revenue: 'Revenue',
      costs: 'Total Costs'
    },
    monthlyCostFlow: {
      title: 'Monthly Cost Flow',
      procurement: 'Procurement',
      operational: 'Operational',
      labor: 'Labor',
      overhead: 'Overhead'
    },
    categorySpending: {
      title: 'Spending by Category',
      ofTotal: 'of total'
    },
    transactions: {
      title: 'Recent Transactions',
      id: 'ID',
      description: 'Description',
      vendor: 'Vendor',
      date: 'Date',
      amount: 'Amount'
    }
  },

  // Demand Forecast
  demand: {
    title: 'Demand Forecast',
    description: 'Analyze demand trends and forecasts',
    increasingDemand: 'Increasing Demand',
    stableDemand: 'Stable Demand',
    decreasingDemand: 'Decreasing Demand',
    itemsCount: '{count} items',
    itemsCountOne: '{count} item',
    more: 'more...',
    demandForecasts: 'Demand Forecasts',
    table: {
      sku: 'SKU',
      itemName: 'Item Name',
      currentDemand: 'Current Demand',
      forecastedDemand: 'Forecasted Demand',
      change: 'Change',
      trend: 'Trend',
      period: 'Period'
    }
  },

  // Filters
  filters: {
    timePeriod: 'Time Period',
    location: 'Location',
    category: 'Category',
    orderStatus: 'Order Status',
    all: 'All',
    allMonths: 'All Months'
  },

  // Statuses
  status: {
    delivered: 'Delivered',
    shipped: 'Shipped',
    processing: 'Processing',
    backordered: 'Backordered',
    inStock: 'In Stock',
    lowStock: 'Low Stock',
    adequate: 'Adequate'
  },

  // Trends
  trends: {
    increasing: 'increasing',
    stable: 'stable',
    decreasing: 'decreasing'
  },

  // Priority
  priority: {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
  },

  // Categories
  categories: {
    circuitBoards: 'Circuit Boards',
    sensors: 'Sensors',
    actuators: 'Actuators',
    controllers: 'Controllers',
    powerSupplies: 'Power Supplies'
  },

  // Spending Categories
  spendingCategories: {
    rawMaterials: 'Raw Materials',
    components: 'Components',
    equipment: 'Equipment',
    consumables: 'Consumables'
  },

  // Warehouses
  warehouses: {
    sanFrancisco: 'San Francisco',
    london: 'London',
    tokyo: 'Tokyo'
  },

  // Months
  months: {
    jan: 'Jan',
    feb: 'Feb',
    mar: 'Mar',
    apr: 'Apr',
    may: 'May',
    jun: 'Jun',
    jul: 'Jul',
    aug: 'Aug',
    sep: 'Sep',
    oct: 'Oct',
    nov: 'Nov',
    dec: 'Dec',
    january: 'January',
    february: 'February',
    march: 'March',
    april: 'April',
    june: 'June',
    july: 'July',
    august: 'August',
    september: 'September',
    october: 'October',
    november: 'November',
    december: 'December'
  },

  // Profile Menu
  profile: {
    profileDetails: 'Profile Details',
    myTasks: 'My Tasks',
    logout: 'Logout'
  },

  // Profile Details Modal
  profileDetails: {
    title: 'Profile Details',
    email: 'Email',
    department: 'Department',
    location: 'Location',
    phone: 'Phone',
    joinDate: 'Join Date',
    employeeId: 'Employee ID',
    close: 'Close'
  },

  // Tasks Modal
  tasks: {
    title: 'My Tasks',
    taskTitle: 'Task Title',
    taskTitlePlaceholder: 'Enter task title...',
    priority: 'Priority',
    dueDate: 'Due Date',
    addTask: 'Add Task',
    noTasks: 'No tasks yet. Add your first task above!'
  },

  // Shared modal dialogs (detail modals)
  modal: {
    close: 'Close',
    shortageDetails: 'Inventory Shortage Details',
    costBreakdown: '{month} Cost Breakdown',
    inventoryDetails: 'Inventory Item Details',
    productDetails: 'Product Details',
    sku: 'SKU',
    units: '{count} units',
    days: '{count} days',
    priorityBadge: '{priority} Priority',
    shortageAmount: 'Shortage Amount',
    daysDelayed: 'Days Delayed',
    orderId: 'Order ID',
    itemSku: 'Item SKU',
    quantityNeeded: 'Quantity Needed',
    quantityAvailable: 'Quantity Available',
    expectedDate: 'Expected Date',
    status: 'Status',
    backordered: 'Backordered',
    totalCosts: 'Total Costs',
    procurement: 'Procurement',
    operational: 'Operational',
    labor: 'Labor',
    overhead: 'Overhead',
    percentOfTotal: '{pct}% of total',
    quantityOnHand: 'Quantity on Hand',
    stockLevel: 'Stock Level',
    vsReorderPoint: 'vs. reorder point',
    category: 'Category',
    location: 'Location',
    reorderPoint: 'Reorder Point',
    unitsRemaining: 'Units Remaining',
    shortBy: 'Short by {count} units',
    unitCost: 'Unit Cost',
    totalValue: 'Total Value',
    warehouse: 'Warehouse',
    unitsOrdered: 'Units Ordered',
    totalRevenue: 'Total Revenue',
    currentStock: 'Current Stock',
    firstOrderDate: 'First Order Date',
    stockStatus: 'Stock Status',
    outOfStock: 'Out of Stock',
    unknown: 'Unknown'
  },

  // App shell
  shell: {
    skipToContent: 'Skip to main content',
    mainNav: 'Main navigation',
    openMenu: 'Open navigation menu',
    closeMenu: 'Close navigation menu',
    expandSidebar: 'Expand sidebar',
    collapseSidebar: 'Collapse sidebar',
    resetFilters: 'Reset all filters',
    dismiss: 'Dismiss',
    tasksLoadFailed: 'Could not load tasks.',
    taskAddFailed: 'Could not add the task.',
    taskDeleteFailed: 'Could not delete the task.',
    taskToggleFailed: 'Could not update the task.',
    deleteTask: 'Delete task'
  },

  // Purchase order modal
  po: {
    createTitle: 'Create Purchase Order',
    viewTitle: 'Purchase Order',
    poNumber: 'PO Number',
    supplier: 'Supplier',
    quantity: 'Quantity',
    unitCostUsd: 'Unit Cost (USD)',
    totalCost: 'Total Cost',
    expectedDelivery: 'Expected Delivery',
    createdDate: 'Created',
    notes: 'Notes',
    create: 'Create PO',
    creating: 'Creating...',
    loadFailed: 'Could not load the purchase order.',
    createFailed: 'Could not create the purchase order. Please try again.',
    duplicate: 'A purchase order already exists for this item.',
    notFound: 'No purchase order has been created for this item yet.'
  },

  // Language
  language: {
    english: 'English',
    japanese: 'Japanese',
    selectLanguage: 'Select Language'
  },

  // Reports
  reports: {
    title: 'Performance Reports',
    description: 'View quarterly performance metrics and monthly trends',
    loading: 'Loading reports...',
    quarterlyPerformance: 'Quarterly Performance',
    monthlyRevenueTrend: 'Monthly Revenue Trend',
    monthOverMonth: 'Month-over-Month Analysis',
    quarter: 'Quarter',
    totalOrders: 'Total Orders',
    totalRevenue: 'Total Revenue',
    avgOrderValue: 'Avg Order Value',
    fulfillmentRate: 'Fulfillment Rate',
    month: 'Month',
    orders: 'Orders',
    revenue: 'Revenue',
    change: 'Change',
    growthRate: 'Growth Rate',
    totalRevenueYtd: 'Total Revenue (YTD)',
    avgMonthlyRevenue: 'Avg Monthly Revenue',
    totalOrdersYtd: 'Total Orders (YTD)',
    bestQuarter: 'Best Performing Quarter',
    notAvailable: 'N/A',
    chartLabel: 'Bar chart of monthly revenue',
    noData: 'No report data for the selected filters.',
    totalRevenueTotal: 'Total Revenue',
    totalOrdersTotal: 'Total Orders',
    periodChangeUnavailable: 'Change unavailable: previous month is not consecutive.',
    noPreviousMonth: 'No previous month in the current selection'
  },

  // Dashboard extras
  dashboardExtra: {
    createPO: 'Create PO',
    viewPO: 'View PO',
    orderHealthSummary: 'Order status breakdown: {summary}',
    statusCount: '{label}: {count} ({percent}%)'
  },

  // Backlog
  backlog: {
    title: 'Backlog Management',
    description: 'Track and resolve inventory shortages',
    loading: 'Loading backlog...',
    highPriority: 'High Priority',
    mediumPriority: 'Medium Priority',
    lowPriority: 'Low Priority',
    totalItems: 'Total Backlog Items',
    itemsTitle: 'Backlog Items',
    noItems: 'No backlog items - all orders can be fulfilled!'
  },

  // Transaction details
  transactionDetail: {
    title: 'Transaction Details',
    dismiss: 'Dismiss'
  },

  // Common
  common: {
    loading: 'Loading...',
    error: 'Error',
    noData: 'No data available',
    viewDetails: 'View Details',
    close: 'Close',
    save: 'Save',
    cancel: 'Cancel',
    search: 'Search',
    filter: 'Filter',
    export: 'Export',
    items: 'items',
    retry: 'Retry',
    actions: 'Actions',
    loadFailed: 'Failed to load {what}. Please try again.',
    chartValues: 'Chart values'
  }
}
