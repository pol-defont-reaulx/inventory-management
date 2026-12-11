<template>
  <div class="spending">
    <div class="page-header">
      <h2>{{ t('finance.title') }}</h2>
      <p>{{ t('finance.description') }}</p>
    </div>

    <div v-if="error" class="error" role="alert">
      {{ error }}
      <button type="button" class="retry-btn" @click="loadData">{{ t('common.retry') }}</button>
    </div>
    <div v-if="revenueError && loaded" class="error" role="alert">
      {{ revenueError }}
      <button type="button" class="retry-btn" @click="loadData">{{ t('common.retry') }}</button>
    </div>
    <div v-if="loading && !loaded" class="loading">{{ t('common.loading') }}</div>
    <div v-else-if="loaded" :aria-busy="loading" :class="{ 'is-refreshing': loading }">
      <!-- Revenue & Financial KPIs -->
      <div class="stats-grid-finance">
        <div class="stat-card revenue-card">
          <div class="stat-label">{{ t('finance.totalRevenue') }}</div>
          <div class="stat-value">{{ revenueOk ? formatCurrency(revenueMetrics.totalRevenue) : '-' }}</div>
          <div v-if="revenueOk" class="stat-change positive">
            <span class="change-icon">↑</span>
            {{ t('finance.fromOrders', { count: revenueMetrics.orderCount }) }}
          </div>
        </div>
        <div class="stat-card cost-card">
          <div class="stat-label">{{ t('finance.totalCosts') }}</div>
          <div class="stat-value">{{ formatCurrency(totalCosts) }}</div>
          <div class="stat-meta">{{ t('finance.costBreakdown') }}</div>
        </div>
        <div class="stat-card profit-card">
          <div class="stat-label">{{ t('finance.netProfit') }}</div>
          <div class="stat-value">{{ revenueOk ? formatCurrency(netProfit) : '-' }}</div>
          <div class="stat-meta">{{ revenueOk ? profitMargin + '%' : '-' }} {{ t('finance.margin') }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">{{ t('finance.avgOrderValue') }}</div>
          <div class="stat-value">{{ revenueOk ? formatCurrency(revenueMetrics.avgOrderValue) : '-' }}</div>
          <div class="stat-meta">{{ t('finance.perOrderRevenue') }}</div>
        </div>
      </div>

      <!-- Monthly Revenue vs Cost Chart -->
      <div class="card chart-card">
        <div class="card-header">
          <h3 class="card-title">{{ t('finance.revenueVsCosts.title') }}</h3>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot revenue-color"></span>{{ t('finance.revenueVsCosts.revenue') }}</span>
            <span class="legend-item"><span class="legend-dot cost-color"></span>{{ t('finance.revenueVsCosts.costs') }}</span>
          </div>
        </div>
        <div class="chart-container">
          <div class="bar-chart" role="img" :aria-label="t('finance.revenueVsCosts.title')">
            <div class="y-axis">
              <span v-for="frac in [1, 0.75, 0.5, 0.25, 0]" :key="frac">{{ formatAxis(maxRevenueValue * 1000 * frac) }}</span>
            </div>
            <div class="chart-area">
              <div v-for="month in monthlyRevenue" :key="month.month" class="bar-group-revenue">
                <div class="revenue-bars">
                  <div class="revenue-bar" :style="{ height: getRevenueBarHeight(month.revenue) + '%' }" :title="`${t('finance.revenueVsCosts.revenue')}: ${formatCurrency(month.revenue)}`"></div>
                  <div class="cost-bar" :style="{ height: getRevenueBarHeight(month.costs) + '%' }" :title="`${t('finance.revenueVsCosts.costs')}: ${formatCurrency(month.costs)}`"></div>
                </div>
                <span class="bar-label">{{ translateMonth(month.month) }}</span>
              </div>
            </div>
          </div>
          <table class="sr-only">
            <caption>{{ t('finance.revenueVsCosts.title') }}</caption>
            <thead>
              <tr>
                <th>{{ t('reports.month') }}</th>
                <th>{{ t('finance.revenueVsCosts.revenue') }}</th>
                <th>{{ t('finance.revenueVsCosts.costs') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="month in monthlyRevenue" :key="month.month">
                <td>{{ translateMonth(month.month) }}</td>
                <td>{{ formatCurrency(month.revenue) }}</td>
                <td>{{ formatCurrency(month.costs) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Monthly Cost Flow Chart -->
      <div class="card chart-card">
        <div class="card-header">
          <h3 class="card-title">{{ t('finance.monthlyCostFlow.title') }}</h3>
          <div class="chart-legend">
            <span class="legend-item"><span class="legend-dot procurement"></span>{{ t('finance.monthlyCostFlow.procurement') }}</span>
            <span class="legend-item"><span class="legend-dot operational"></span>{{ t('finance.monthlyCostFlow.operational') }}</span>
            <span class="legend-item"><span class="legend-dot labor"></span>{{ t('finance.monthlyCostFlow.labor') }}</span>
            <span class="legend-item"><span class="legend-dot overhead"></span>{{ t('finance.monthlyCostFlow.overhead') }}</span>
          </div>
        </div>
        <div class="chart-container">
          <div class="bar-chart" role="group" :aria-label="t('finance.monthlyCostFlow.title')">
            <div class="y-axis" aria-hidden="true">
              <span v-for="tick in costAxisTicks" :key="tick">{{ formatAxis(tick * 1000) }}</span>
            </div>
            <div class="chart-area">
              <div v-for="month in monthlySpending" :key="month.month" class="bar-group">
                <button
                  type="button"
                  class="stacked-bar"
                  :aria-label="`${translateMonth(month.month)}: ${formatCurrency(month.procurement + month.operational + month.labor + month.overhead)}`"
                  @click="showCostDetail(month)"
                >
                  <span class="bar-segment procurement" :style="{ height: getBarHeight(month.procurement) + '%' }" :title="`${t('finance.monthlyCostFlow.procurement')}: ${formatCurrency(month.procurement)}`"></span>
                  <span class="bar-segment operational" :style="{ height: getBarHeight(month.operational) + '%' }" :title="`${t('finance.monthlyCostFlow.operational')}: ${formatCurrency(month.operational)}`"></span>
                  <span class="bar-segment labor" :style="{ height: getBarHeight(month.labor) + '%' }" :title="`${t('finance.monthlyCostFlow.labor')}: ${formatCurrency(month.labor)}`"></span>
                  <span class="bar-segment overhead" :style="{ height: getBarHeight(month.overhead) + '%' }" :title="`${t('finance.monthlyCostFlow.overhead')}: ${formatCurrency(month.overhead)}`"></span>
                </button>
                <span class="bar-label">{{ translateMonth(month.month) }}</span>
              </div>
            </div>
          </div>
          <table class="sr-only">
            <caption>{{ t('finance.monthlyCostFlow.title') }}</caption>
            <thead>
              <tr>
                <th>{{ t('reports.month') }}</th>
                <th>{{ t('finance.monthlyCostFlow.procurement') }}</th>
                <th>{{ t('finance.monthlyCostFlow.operational') }}</th>
                <th>{{ t('finance.monthlyCostFlow.labor') }}</th>
                <th>{{ t('finance.monthlyCostFlow.overhead') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="month in monthlySpending" :key="month.month">
                <td>{{ translateMonth(month.month) }}</td>
                <td>{{ formatCurrency(month.procurement) }}</td>
                <td>{{ formatCurrency(month.operational) }}</td>
                <td>{{ formatCurrency(month.labor) }}</td>
                <td>{{ formatCurrency(month.overhead) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="two-column-grid">
        <!-- Category Spending Breakdown -->
        <div class="card">
          <div class="card-header">
            <h3 class="card-title">{{ t('finance.categorySpending.title') }}</h3>
          </div>
          <div class="category-list">
            <div v-for="category in categorySpending" :key="category.category" class="category-item">
              <div class="category-info">
                <div class="category-name">{{ translateCategory(category.category) }}</div>
                <div class="category-amount">{{ formatCurrency(category.amount) }}</div>
              </div>
              <div class="category-bar-container" aria-hidden="true">
                <div class="category-bar" :style="{ width: category.percentage + '%' }"></div>
              </div>
              <div class="category-meta">
                <span class="percentage">{{ category.percentage }}% {{ t('finance.categorySpending.ofTotal') }}</span>
                <span class="change" :class="{ positive: category.change > 0, negative: category.change < 0 }">
                  {{ category.change > 0 ? '+' : '' }}{{ category.change }}%
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- Recent Transactions -->
        <div class="card transactions-card">
          <div class="card-header">
            <h3 class="card-title">{{ t('finance.transactions.title') }}</h3>
          </div>
          <div v-if="selectedTransaction" class="transaction-detail" role="status">
            <strong>{{ t('transactionDetail.title') }}:</strong>
            {{ selectedTransaction.id.toString().padStart(3, '0') }} - {{ selectedTransaction.description }},
            {{ selectedTransaction.vendor }}, {{ formatDateShort(selectedTransaction.date) }},
            {{ formatCurrency(selectedTransaction.amount) }}
            <button type="button" class="id-btn" @click="selectedTransaction = null">{{ t('transactionDetail.dismiss') }}</button>
          </div>
          <div class="transactions-table-container" tabindex="0" role="region" :aria-label="t('finance.transactions.title')">
            <table class="transactions-table">
              <thead>
                <tr>
                  <th>{{ t('finance.transactions.id') }}</th>
                  <th>{{ t('finance.transactions.description') }}</th>
                  <th>{{ t('finance.transactions.vendor') }}</th>
                  <th>{{ t('finance.transactions.date') }}</th>
                  <th class="text-right">{{ t('finance.transactions.amount') }}</th>
                </tr>
              </thead>
              <tbody>
                <tr
                  v-for="transaction in recentTransactions"
                  :key="transaction.id"
                  class="clickable-row"
                  @click="handleTransactionClick(transaction)"
                >
                  <td class="transaction-id">
                    <button type="button" class="id-btn" :aria-label="`${transaction.description} - ${transaction.vendor}`" @click.stop="handleTransactionClick(transaction)">{{ transaction.id.toString().padStart(3, '0') }}</button>
                  </td>
                  <td class="transaction-description">{{ transaction.description }}</td>
                  <td class="transaction-vendor">{{ transaction.vendor }}</td>
                  <td class="transaction-date">{{ formatDateShort(transaction.date) }}</td>
                  <td class="transaction-amount text-right">{{ formatCurrency(transaction.amount) }}</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>

    <CostDetailModal
      :is-open="showCostModal"
      :cost-data="selectedCostData"
      @close="showCostModal = false"
    />
  </div>
</template>

<script>
import { ref, onMounted, onBeforeUnmount, computed, watch } from 'vue'
import { api } from '../api'
import { useFilters } from '../composables/useFilters'
import { useI18n } from '../composables/useI18n'
import { formatCurrency as formatCurrencyUtil, convertAmount } from '../utils/currency'
import CostDetailModal from '../components/CostDetailModal.vue'

export default {
  name: 'Spending',
  components: {
    CostDetailModal
  },
  setup() {
    const { t, currentCurrency, localeTag } = useI18n()
    const loading = ref(true)
    const loaded = ref(false)
    const revenueError = ref(null)
    const error = ref(null)
    const allMonthlySpending = ref([])
    const allCategorySpending = ref([])
    const allTransactions = ref([])
    const summaryData = ref({})
    // [{ month: 'YYYY-MM', revenue, order_count }] from /api/orders/monthly-revenue
    const revenueByMonthRows = ref([])

    const selectedTransaction = ref(null)

    // Modal state
    const showCostModal = ref(false)
    const selectedCostData = ref(null)

    // Use shared filters
    const { selectedPeriod, selectedLocation, selectedCategory, selectedStatus, getCurrentFilters } = useFilters()

    // Monthly spending chart always shows all months (not filtered)
    const monthlySpending = computed(() => {
      return allMonthlySpending.value
    })

    // Filtered monthly spending for summary calculations only
    const filteredMonthlySpending = computed(() => {
      if (selectedPeriod.value === 'all') {
        return allMonthlySpending.value
      }

      // Extract month name from YYYY-MM format
      const monthMap = {
        '01': 'Jan', '02': 'Feb', '03': 'Mar', '04': 'Apr',
        '05': 'May', '06': 'Jun', '07': 'Jul', '08': 'Aug',
        '09': 'Sep', '10': 'Oct', '11': 'Nov', '12': 'Dec'
      }
      const selectedMonth = monthMap[selectedPeriod.value.split('-')[1]]
      return allMonthlySpending.value.filter(m => m.month === selectedMonth)
    })

    const categorySpending = computed(() => {
      return allCategorySpending.value
    })

    const recentTransactions = computed(() => {
      if (selectedPeriod.value === 'all') {
        return allTransactions.value
      }
      // Filter transactions by selected month
      return allTransactions.value.filter(t => {
        // Compare the YYYY-MM prefix directly; parsing via Date would shift months across UTC
        return typeof t.date === 'string' && t.date.slice(0, 7) === selectedPeriod.value
      })
    })

    const summary = computed(() => {
      // Recalculate summary based on filteredMonthlySpending (not the chart data)
      if (filteredMonthlySpending.value.length === 0) {
        return summaryData.value
      }

      const totals = filteredMonthlySpending.value.reduce((acc, month) => ({
        procurement: acc.procurement + month.procurement,
        operational: acc.operational + month.operational,
        labor: acc.labor + month.labor,
        overhead: acc.overhead + month.overhead
      }), { procurement: 0, operational: 0, labor: 0, overhead: 0 })

      return {
        total_procurement_cost: totals.procurement,
        total_operational_cost: totals.operational,
        total_labor_cost: totals.labor,
        total_overhead: totals.overhead,
        procurement_change: summaryData.value.procurement_change || 0,
        operational_change: summaryData.value.operational_change || 0,
        labor_change: summaryData.value.labor_change || 0,
        overhead_change: summaryData.value.overhead_change || 0
      }
    })

    // Revenue metrics for the selected period (or all months)
    const revenueMetrics = computed(() => {
      const rows = selectedPeriod.value === 'all'
        ? revenueByMonthRows.value
        : revenueByMonthRows.value.filter(r => r.month === selectedPeriod.value)
      const totalRevenue = rows.reduce((sum, r) => sum + (r.revenue || 0), 0)
      const orderCount = rows.reduce((sum, r) => sum + (r.order_count || 0), 0)
      const avgOrderValue = orderCount > 0 ? totalRevenue / orderCount : 0

      return {
        totalRevenue,
        orderCount,
        avgOrderValue
      }
    })

    // False after a failed revenue load so zero revenue is not shown as real data
    const revenueOk = computed(() => !revenueError.value)

    // Total costs from summary
    const totalCosts = computed(() => {
      return summary.value.total_procurement_cost +
             summary.value.total_operational_cost +
             summary.value.total_labor_cost +
             summary.value.total_overhead
    })

    // Net profit
    const netProfit = computed(() => {
      return revenueMetrics.value.totalRevenue - totalCosts.value
    })

    // Profit margin percentage
    const profitMargin = computed(() => {
      if (revenueMetrics.value.totalRevenue === 0) return 0
      return ((netProfit.value / revenueMetrics.value.totalRevenue) * 100).toFixed(1)
    })

    // Monthly revenue data for chart
    const monthlyRevenue = computed(() => {
      const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

      // Initialize all months
      const revenueByMonth = monthNames.map(month => ({
        month,
        revenue: 0,
        costs: 0
      }))

      // Fold the YYYY-MM revenue rows into calendar-month buckets
      revenueByMonthRows.value.forEach(row => {
        const monthIndex = parseInt(String(row.month).slice(5, 7), 10) - 1
        if (monthIndex >= 0 && monthIndex < 12) {
          revenueByMonth[monthIndex].revenue += row.revenue || 0
        }
      })

      // Add costs from spending data
      allMonthlySpending.value.forEach(spending => {
        const monthIndex = monthNames.indexOf(spending.month)
        if (monthIndex >= 0) {
          revenueByMonth[monthIndex].costs = spending.procurement + spending.operational + spending.labor + spending.overhead
        }
      })

      return revenueByMonth
    })

    // Max value for chart scaling
    const maxRevenueValue = computed(() => {
      const maxRevenue = Math.max(...monthlyRevenue.value.map(m => m.revenue))
      const maxCost = Math.max(...monthlyRevenue.value.map(m => m.costs))
      const max = Math.max(maxRevenue, maxCost)
      return Math.max(1, Math.ceil(max / 1000)) // Return in K
    })

    // Period is applied client-side (chart shows all months), so only send the other filters
    const revenueFilters = () => {
      const { warehouse, category, status } = getCurrentFilters()
      return { warehouse, category, status }
    }

    let controller = null
    const loadData = async () => {
      // Abort any in-flight load so a stale response cannot overwrite a newer one
      controller?.abort()
      const mine = controller = new AbortController()
      const { signal } = mine
      try {
        loading.value = true
        error.value = null
        // Revenue is loaded separately so its failure does not hide the cost data
        const [costs, revenue] = await Promise.allSettled([
          Promise.all([
            api.getSpendingSummary({ signal }),
            api.getMonthlySpending({ signal }),
            api.getCategorySpending({ signal }),
            api.getTransactions({ signal })
          ]),
          api.getMonthlyRevenue(revenueFilters(), { signal })
        ])
        if (signal.aborted) return
        // Apply revenue first so a cost failure does not discard a successful revenue result
        if (revenue.status === 'fulfilled') {
          revenueByMonthRows.value = revenue.value
          revenueError.value = null
        } else {
          // Keep any previously loaded revenue rows visible
          console.error(revenue.reason)
          revenueError.value = t('common.loadFailed', { what: t('finance.totalRevenue') })
        }
        if (costs.status === 'rejected') throw costs.reason

        const [summaryRes, monthlyRes, categoryRes, transactionsRes] = costs.value
        summaryData.value = summaryRes
        allMonthlySpending.value = monthlyRes
        allCategorySpending.value = categoryRes
        allTransactions.value = transactionsRes
        loaded.value = true
      } catch (err) {
        if (signal.aborted || err?.code === 'ERR_CANCELED') return
        console.error(err)
        error.value = t('common.loadFailed', { what: t('finance.title') })
      } finally {
        if (controller === mine) loading.value = false
      }
    }

    onBeforeUnmount(() => controller?.abort())

    watch([selectedLocation, selectedCategory, selectedStatus], loadData)

    const formatCurrency = (value) => {
      return formatCurrencyUtil(value, currentCurrency.value)
    }

    // Compact axis label (e.g. $1.5M / ¥2.3億) in the active currency; input is USD
    const formatAxis = (usd) => {
      const symbol = currentCurrency.value === 'JPY' ? '¥' : '$'
      return symbol + convertAmount(usd, currentCurrency.value).toLocaleString(localeTag.value, { notation: 'compact', maximumFractionDigits: 1 })
    }

    // Y-axis max in K, rounded up to a multiple of 5 so the 5 intervals are whole numbers
    const costAxisMaxK = computed(() => {
      const maxTotal = Math.max(0, ...monthlySpending.value.map(m => m.procurement + m.operational + m.labor + m.overhead))
      return Math.max(5, Math.ceil(maxTotal / 1000 / 5) * 5)
    })

    const costAxisTicks = computed(() => [5, 4, 3, 2, 1, 0].map(i => Math.round(costAxisMaxK.value * i / 5)))

    const getBarHeight = (value) => {
      const maxValue = costAxisMaxK.value * 1000
      return (value / maxValue) * 100
    }

    const getRevenueBarHeight = (value) => {
      const maxValue = Math.max(1, maxRevenueValue.value * 1000)
      return (value / maxValue) * 100
    }

    const formatDate = (dateString) => {
      return new Date(dateString).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric'
      })
    }

    const formatDateShort = (dateString) => {
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return '-'
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const year = date.getFullYear().toString().slice(-2)
      return `${month}/${day}/${year}`
    }

    const translateMonth = (month) => {
      const monthMap = {
        'Jan': t('months.jan'),
        'Feb': t('months.feb'),
        'Mar': t('months.mar'),
        'Apr': t('months.apr'),
        'May': t('months.may'),
        'Jun': t('months.jun'),
        'Jul': t('months.jul'),
        'Aug': t('months.aug'),
        'Sep': t('months.sep'),
        'Oct': t('months.oct'),
        'Nov': t('months.nov'),
        'Dec': t('months.dec')
      }
      return monthMap[month] || month
    }

    const translateCategory = (category) => {
      // First try spending categories
      const spendingCategoryMap = {
        'Raw Materials': t('spendingCategories.rawMaterials'),
        'Components': t('spendingCategories.components'),
        'Equipment': t('spendingCategories.equipment'),
        'Consumables': t('spendingCategories.consumables')
      }

      // Then try product categories
      const productCategoryMap = {
        'Circuit Boards': t('categories.circuitBoards'),
        'Sensors': t('categories.sensors'),
        'Actuators': t('categories.actuators'),
        'Controllers': t('categories.controllers'),
        'Power Supplies': t('categories.powerSupplies')
      }

      return spendingCategoryMap[category] || productCategoryMap[category] || category
    }

    const handleTransactionClick = (transaction) => {
      selectedTransaction.value = transaction
    }

    const showCostDetail = (monthData) => {
      selectedCostData.value = monthData
      showCostModal.value = true
    }

    onMounted(loadData)

    return {
      t,
      loadData,
      loaded,
      revenueError,
      loading,
      error,
      summary,
      monthlySpending,
      categorySpending,
      recentTransactions,
      revenueMetrics,
      totalCosts,
      netProfit,
      profitMargin,
      monthlyRevenue,
      maxRevenueValue,
      formatCurrency,
      formatAxis,
      revenueOk,
      getBarHeight,
      costAxisTicks,
      getRevenueBarHeight,
      formatDate,
      formatDateShort,
      translateMonth,
      translateCategory,
      handleTransactionClick,
      selectedTransaction,
      showCostModal,
      selectedCostData,
      showCostDetail,
      Math
    }
  }
}
</script>

<style scoped>
.is-refreshing {
  opacity: 0.6;
  transition: opacity 0.2s;
}

.retry-btn {
  margin-left: 0.75rem;
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: var(--color-primary);
  text-decoration: underline;
  cursor: pointer;
}

.retry-btn:focus-visible,
.id-btn:focus-visible,
.stacked-bar:focus-visible,
.transactions-table-container:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.id-btn {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: inherit;
  cursor: pointer;
}

.id-btn:hover {
  text-decoration: underline;
}

button.stacked-bar {
  background: none;
  border: none;
  padding: 0;
  font: inherit;
}

.transaction-detail {
  padding: 0.75rem 1.5rem;
  background: #f1f5f9;
  font-size: 0.875rem;
  color: #0f172a;
}

.transaction-detail .id-btn {
  margin-left: 0.75rem;
  text-decoration: underline;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.stat-change {
  margin-top: 0.75rem;
  font-size: 0.875rem;
  display: flex;
  align-items: center;
  gap: 0.25rem;
}

.stat-change.positive {
  color: #059669;
}

.stat-change.negative {
  color: var(--color-danger);
}

.change-icon {
  font-weight: 700;
  font-size: 1rem;
}

.chart-card {
  margin-bottom: 1.75rem;
}

.chart-legend {
  display: flex;
  gap: 1.5rem;
  font-size: 0.875rem;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  color: var(--color-muted);
}

.legend-dot {
  width: 12px;
  height: 12px;
  border-radius: 3px;
}

.legend-dot.procurement { background: #3b82f6; }
.legend-dot.operational { background: #8b5cf6; }
.legend-dot.labor { background: #10b981; }
.legend-dot.overhead { background: #f59e0b; }
.legend-dot.revenue-color { background: var(--color-heading); }
.legend-dot.cost-color { background: #ef4444; }

.stats-grid-finance {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 1.5rem;
  margin-bottom: 2rem;
}

.revenue-card {
  border-left: 4px solid var(--color-heading);
}

.cost-card {
  border-left: 4px solid #ef4444;
}

.profit-card {
  border-left: 4px solid #3b82f6;
}

.stat-meta {
  margin-top: 0.5rem;
  font-size: 0.813rem;
  color: var(--color-muted);
}

.bar-group-revenue {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.revenue-bars {
  width: 100%;
  max-width: 80px;
  display: flex;
  gap: 6px;
  justify-content: center;
  align-items: flex-end;
  height: 100%;
  padding-bottom: 2rem;
}

.revenue-bar, .cost-bar {
  width: 50%;
  max-width: 30px;
  border-radius: 6px 6px 0 0;
  transition: all 0.3s ease;
  cursor: pointer;
  min-height: 4px;
}

.revenue-bar {
  background: var(--color-heading);
}

.cost-bar {
  background: #ef4444;
}

.revenue-bar:hover, .cost-bar:hover {
  opacity: 0.8;
  transform: scaleY(1.05);
}

.chart-container {
  padding: 1.5rem 0;
}

.bar-chart {
  display: flex;
  gap: 1.5rem;
  height: 350px;
}

.y-axis {
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  padding-right: 1rem;
  font-size: 0.75rem;
  color: #64748b;
  border-right: 1px solid var(--color-border);
}

.chart-area {
  flex: 1;
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  gap: 0.5rem;
}

.bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.stacked-bar {
  width: 100%;
  max-width: 60px;
  display: flex;
  flex-direction: column-reverse;
  align-items: stretch;
  height: 100%;
  padding-bottom: 2rem;
  cursor: pointer;
  transition: opacity 0.2s ease;
}

.stacked-bar:hover {
  opacity: 0.85;
}

.bar-segment {
  display: block;
  width: 100%;
  transition: all 0.3s ease;
  cursor: pointer;
  display: block;
}

.bar-segment:first-child {
  border-radius: 0 0 6px 6px;
}

.bar-segment:last-child {
  border-radius: 6px 6px 0 0;
}

.bar-segment.procurement { background: #3b82f6; }
.bar-segment.operational { background: #8b5cf6; }
.bar-segment.labor { background: #10b981; }
.bar-segment.overhead { background: #f59e0b; }

.bar-segment:hover {
  opacity: 0.8;
}

.bar-label {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-muted);
}

.two-column-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(450px, 1fr));
  gap: 1.75rem;
}

.category-list {
  display: flex;
  flex-direction: column;
  gap: 1.5rem;
}

.category-item {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.category-info {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.category-name {
  font-weight: 600;
  color: var(--color-heading);
}

.category-amount {
  font-weight: 700;
  color: #2563eb;
  font-size: 1.125rem;
}

.category-bar-container {
  width: 100%;
  height: 8px;
  background: var(--color-hairline);
  border-radius: 4px;
  overflow: hidden;
}

.category-bar {
  height: 100%;
  background: linear-gradient(90deg, #3b82f6 0%, #2563eb 100%);
  border-radius: 4px;
  transition: width 0.6s ease;
}

.category-meta {
  display: flex;
  justify-content: space-between;
  font-size: 0.813rem;
}

.percentage {
  color: var(--color-muted);
}

.change {
  font-weight: 600;
}

.change.positive {
  color: #059669;
}

.change.negative {
  color: var(--color-danger);
}

.transactions-card {
  display: flex;
  flex-direction: column;
}

.transactions-table-container {
  overflow-y: auto;
  max-height: 400px;
}

.transactions-table {
  width: 100%;
  border-collapse: collapse;
}

.transactions-table thead {
  position: sticky;
  top: 0;
  background: var(--color-bg);
  z-index: 1;
}

.transactions-table th {
  text-align: left;
  padding: 0.625rem 0.75rem;
  font-weight: 600;
  color: var(--color-text-mid);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  border-bottom: 1px solid var(--color-border);
}

.transactions-table th.text-right {
  text-align: right;
}

.transactions-table td {
  padding: 0.75rem 0.75rem;
  border-bottom: 1px solid var(--color-hairline);
  font-size: 0.875rem;
}

.transactions-table tbody tr {
  cursor: pointer;
  transition: background-color 0.15s ease;
}

.transactions-table tbody tr:hover {
  background: var(--color-bg);
}

.transactions-table tbody tr.clickable-row:hover {
  background: #eff6ff;
}

.transaction-id {
  color: var(--color-muted);
  font-weight: 500;
  font-family: 'Monaco', 'Courier New', monospace;
  font-size: 0.813rem;
}

.transaction-description {
  color: var(--color-heading);
  font-weight: 500;
}

.transaction-vendor {
  color: var(--color-muted);
}

.transaction-date {
  color: var(--color-muted);
  font-size: 0.813rem;
}

.transaction-amount {
  font-weight: 700;
  color: var(--color-heading);
}

.text-right {
  text-align: right;
}
</style>
