import axios from 'axios'

const API_BASE_URL = 'http://localhost:8001/api'

// Short-TTL memoized GETs for the (static mock) data endpoints.
// Only successful responses are stored, so an aborted/failed request can never poison the cache.
// Entries are cloned on read so callers can sort/mutate results safely. Any mutating call clears everything.
const CACHE_TTL_MS = 30_000
const cache = new Map()

let generation = 0 // bumped on every mutation so in-flight GETs started before it can't write stale data

const cachedGet = async (url, options = {}) => {
  const hit = cache.get(url)
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS) return structuredClone(hit.data)
  const startedAt = generation
  const response = await axios.get(url, options)
  if (startedAt === generation) cache.set(url, { ts: Date.now(), data: structuredClone(response.data) })
  return response.data
}

// Run a mutation, then drop the cache whether it succeeded or not (server state may have changed).
const mutate = async (request) => {
  generation++
  try {
    const response = await request()
    return response.data
  } finally {
    generation++
    cache.clear()
  }
}

// Convention: every GET accepts an optional trailing `options` ({ signal }) forwarded to axios.
export const api = {
  async getInventory(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)

    return cachedGet(`${API_BASE_URL}/inventory?${params.toString()}`, options)
  },

  async getInventoryItem(id, options = {}) {
    return cachedGet(`${API_BASE_URL}/inventory/${id}`, options)
  },

  async getOrders(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.month && filters.month !== 'all') params.append('month', filters.month)

    return cachedGet(`${API_BASE_URL}/orders?${params.toString()}`, options)
  },

  async getQuarterlyReports(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.month && filters.month !== 'all') params.append('month', filters.month)

    return cachedGet(`${API_BASE_URL}/reports/quarterly?${params.toString()}`, options)
  },

  async getMonthlyTrends(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.month && filters.month !== 'all') params.append('month', filters.month)

    return cachedGet(`${API_BASE_URL}/reports/monthly-trends?${params.toString()}`, options)
  },

  async getMonthlyRevenue(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.month && filters.month !== 'all') params.append('month', filters.month)

    return cachedGet(`${API_BASE_URL}/orders/monthly-revenue?${params.toString()}`, options)
  },

  async getOrder(id, options = {}) {
    return cachedGet(`${API_BASE_URL}/orders/${id}`, options)
  },

  async getDemandForecasts(options = {}) {
    return cachedGet(`${API_BASE_URL}/demand`, options)
  },

  async getBacklog(options = {}) {
    return cachedGet(`${API_BASE_URL}/backlog`, options)
  },

  async getDashboardSummary(filters = {}, options = {}) {
    const params = new URLSearchParams()
    if (filters.warehouse && filters.warehouse !== 'all') params.append('warehouse', filters.warehouse)
    if (filters.category && filters.category !== 'all') params.append('category', filters.category)
    if (filters.status && filters.status !== 'all') params.append('status', filters.status)
    if (filters.month && filters.month !== 'all') params.append('month', filters.month)

    return cachedGet(`${API_BASE_URL}/dashboard/summary?${params.toString()}`, options)
  },

  async getSpendingSummary(options = {}) {
    return cachedGet(`${API_BASE_URL}/spending/summary`, options)
  },

  async getMonthlySpending(options = {}) {
    return cachedGet(`${API_BASE_URL}/spending/monthly`, options)
  },

  async getCategorySpending(options = {}) {
    return cachedGet(`${API_BASE_URL}/spending/categories`, options)
  },

  async getTransactions(options = {}) {
    return cachedGet(`${API_BASE_URL}/spending/transactions`, options)
  },

  async getTasks(options = {}) {
    const response = await axios.get(`${API_BASE_URL}/tasks`, options)
    return response.data
  },

  async createTask(taskData) {
    return mutate(() => axios.post(`${API_BASE_URL}/tasks`, taskData))
  },

  async deleteTask(taskId) {
    return mutate(() => axios.delete(`${API_BASE_URL}/tasks/${taskId}`))
  },

  async toggleTask(taskId) {
    return mutate(() => axios.patch(`${API_BASE_URL}/tasks/${taskId}`))
  },

  async createPurchaseOrder(purchaseOrderData) {
    return mutate(() => axios.post(`${API_BASE_URL}/purchase-orders`, purchaseOrderData))
  },

  async getPurchaseOrderByBacklogItem(backlogItemId, options = {}) {
    const response = await axios.get(`${API_BASE_URL}/purchase-orders/${backlogItemId}`, options)
    return response.data
  }
}
