<template>
  <div class="reports">
    <div class="page-header">
      <h2>{{ t('reports.title') }}</h2>
      <p>{{ t('reports.description') }}</p>
    </div>

    <div v-if="error" class="error" role="alert">
      {{ error }}
      <button type="button" class="retry-btn" @click="loadData">{{ t('common.retry') }}</button>
    </div>
    <div v-if="loading && !loaded" class="loading">{{ t('reports.loading') }}</div>
    <div v-else-if="loaded && isEmpty" class="card empty-state">{{ t('reports.noData') }}</div>
    <div v-else-if="loaded" :aria-busy="loading" :class="{ 'is-refreshing': loading }">
      <!-- Quarterly Performance -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">{{ t('reports.quarterlyPerformance') }}</h3>
        </div>
        <div class="table-container">
          <table class="reports-table">
            <thead>
              <tr>
                <th>{{ t('reports.quarter') }}</th>
                <th>{{ t('reports.totalOrders') }}</th>
                <th>{{ t('reports.totalRevenue') }}</th>
                <th>{{ t('reports.avgOrderValue') }}</th>
                <th>{{ t('reports.fulfillmentRate') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="q in quarterlyData" :key="q.quarter">
                <td><strong>{{ q.quarter }}</strong></td>
                <td>{{ formatNumber(q.total_orders) }}</td>
                <td>{{ money(q.total_revenue) }}</td>
                <td>{{ money(q.avg_order_value) }}</td>
                <td>
                  <span :class="getFulfillmentClass(q.fulfillment_rate ?? 0)">
                    {{ q.fulfillment_rate ?? 0 }}%
                  </span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Monthly Trends Chart -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">{{ t('reports.monthlyRevenueTrend') }}</h3>
        </div>
        <div class="chart-container">
          <div class="bar-chart" role="img" :aria-label="t('reports.chartLabel')">
            <div v-for="month in monthlyData" :key="month.month" class="bar-wrapper">
              <div class="bar-container">
                <div
                  class="bar"
                  :style="{ height: getBarHeight(month.revenue) + '%' }"
                  :title="money(month.revenue)"
                ></div>
              </div>
              <div class="bar-label">{{ formatMonth(month.month) }}</div>
            </div>
          </div>
          <!-- The same values are available in the Month-over-Month table below; this list serves screen readers -->
          <ul class="sr-only">
            <li v-for="month in monthlyData" :key="month.month">{{ formatMonth(month.month) }}: {{ money(month.revenue) }}</li>
          </ul>
        </div>
      </div>

      <!-- Month-over-Month Comparison -->
      <div class="card">
        <div class="card-header">
          <h3 class="card-title">{{ t('reports.monthOverMonth') }}</h3>
        </div>
        <div class="table-container">
          <table class="reports-table">
            <thead>
              <tr>
                <th>{{ t('reports.month') }}</th>
                <th>{{ t('reports.orders') }}</th>
                <th>{{ t('reports.revenue') }}</th>
                <th>{{ t('reports.change') }}</th>
                <th>{{ t('reports.growthRate') }}</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="row in monthRows" :key="row.month">
                <td><strong>{{ formatMonth(row.month) }}</strong></td>
                <td>{{ formatNumber(row.order_count) }}</td>
                <td>{{ money(row.revenue) }}</td>
                <td>
                  <span v-if="row.change !== null" :class="changeClass(row.change)">{{ signedMoney(row.change) }}</span>
                  <span v-else>-<span class="sr-only">{{ t('reports.noPreviousMonth') }}</span></span>
                </td>
                <td>
                  <span v-if="row.growth !== null" :class="row.growthIsNA ? '' : changeClass(row.change)">{{ row.growth }}</span>
                  <span v-else>-<span class="sr-only">{{ t('reports.noPreviousMonth') }}</span></span>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- Summary Stats -->
      <div class="stats-grid">
        <div class="stat-card">
          <div class="stat-label">{{ t('reports.totalRevenueTotal') }}</div>
          <div class="stat-value">{{ money(totalRevenue) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">{{ t('reports.avgMonthlyRevenue') }}</div>
          <div class="stat-value">{{ money(avgMonthlyRevenue) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">{{ t('reports.totalOrdersTotal') }}</div>
          <div class="stat-value">{{ formatNumber(totalOrders) }}</div>
        </div>
        <div class="stat-card">
          <div class="stat-label">{{ t('reports.bestQuarter') }}</div>
          <div class="stat-value">{{ bestQuarter || '-' }}</div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import { ref, computed, watch, onMounted, onBeforeUnmount } from 'vue'
import { api } from '../api'
import { useFilters } from '../composables/useFilters'
import { useI18n } from '../composables/useI18n'
import { formatCurrency, convertAmount } from '../utils/currency'

const MONTH_KEYS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec']

// 'YYYY-MM' of the calendar month before the given one, or null if unparsable
const previousMonthKey = (key) => {
  const [y, m] = String(key).split('-').map(Number)
  if (!y || !m) return null
  return m === 1 ? `${y - 1}-12` : `${y}-${String(m - 1).padStart(2, '0')}`
}

export default {
  name: 'Reports',
  setup() {
    const { t, currentCurrency, formatNumber } = useI18n()
    const { selectedPeriod, selectedLocation, selectedCategory, selectedStatus, getCurrentFilters } = useFilters()

    const loading = ref(true)
    const loaded = ref(false)
    const error = ref(null)
    const quarterlyData = ref([])
    const monthlyData = ref([])

    let controller = null
    const loadData = async () => {
      // Abort the previous request so a stale response cannot overwrite newer filters
      controller?.abort()
      const mine = controller = new AbortController()
      const { signal } = mine
      try {
        loading.value = true
        error.value = null
        const filters = getCurrentFilters()
        const [quarterly, monthly] = await Promise.all([
          api.getQuarterlyReports(filters, { signal }),
          api.getMonthlyTrends(filters, { signal })
        ])
        quarterlyData.value = quarterly
        monthlyData.value = monthly
        loaded.value = true
      } catch (err) {
        if (signal.aborted || err?.code === 'ERR_CANCELED') return
        console.error('Error loading reports:', err)
        // Clear stale data so the previous filter's numbers are not shown under the new one
        quarterlyData.value = []
        monthlyData.value = []
        loaded.value = false
        error.value = t('common.loadFailed', { what: t('reports.title') })
      } finally {
        if (controller === mine) loading.value = false
      }
    }

    watch([selectedPeriod, selectedLocation, selectedCategory, selectedStatus], loadData)
    onMounted(loadData)
    onBeforeUnmount(() => controller?.abort())

    const money = (value) => formatCurrency(value, currentCurrency.value)
    // Sign is decided on the converted, rounded amount so JPY never shows '+¥0'
    const signedMoney = (value) => {
      const text = money(Math.abs(value))
      const rounded = Math.round(convertAmount(Math.abs(value), currentCurrency.value))
      return rounded === 0 ? text : (value > 0 ? '+' : '-') + text
    }

    const isEmpty = computed(() => !quarterlyData.value.length && !monthlyData.value.length)
    const totalRevenue = computed(() => monthlyData.value.reduce((sum, m) => sum + m.revenue, 0))
    const avgMonthlyRevenue = computed(() => monthlyData.value.length ? totalRevenue.value / monthlyData.value.length : 0)
    const totalOrders = computed(() => monthlyData.value.reduce((sum, m) => sum + m.order_count, 0))
    const bestQuarter = computed(() => {
      let best = null
      for (const q of quarterlyData.value) {
        if (!best || q.total_revenue > best.total_revenue) best = q
      }
      return best && best.total_revenue > 0 ? best.quarter : ''
    })
    const maxRevenue = computed(() => Math.max(0, ...monthlyData.value.map(m => m.revenue)))

    // Change vs. the immediately previous calendar month; null when that month is absent from the data
    const monthRows = computed(() => {
      const byMonth = new Map(monthlyData.value.map(m => [m.month, m]))
      return monthlyData.value.map(m => {
        const prev = byMonth.get(previousMonthKey(m.month))
        if (!prev) return { ...m, change: null, growth: null, growthIsNA: false }
        const change = m.revenue - prev.revenue
        const growth = prev.revenue === 0
          ? t('reports.notAvailable')
          : (change > 0 ? '+' : '') + ((change / prev.revenue) * 100).toFixed(1) + '%'
        return { ...m, change, growth, growthIsNA: prev.revenue === 0 }
      })
    })

    const formatMonth = (monthStr) => {
      // Convert YYYY-MM to a localized short label
      const [year, month] = String(monthStr).split('-')
      const key = MONTH_KEYS[parseInt(month, 10) - 1]
      return key ? `${t('months.' + key)} ${year}` : monthStr
    }

    // Bar height as a percentage of the bar container
    const getBarHeight = (revenue) => maxRevenue.value === 0 ? 0 : (revenue / maxRevenue.value) * 100

    const getFulfillmentClass = (rate) => {
      if (rate >= 90) return 'badge success'
      if (rate >= 75) return 'badge warning'
      return 'badge danger'
    }

    const changeClass = (change) => {
      if (change === null || Math.round(convertAmount(Math.abs(change), currentCurrency.value)) === 0) return ''
      return change > 0 ? 'positive-change' : 'negative-change'
    }

    return {
      t, loading, loaded, error, loadData, quarterlyData, monthlyData, monthRows, isEmpty,
      totalRevenue, avgMonthlyRevenue, totalOrders, bestQuarter,
      money, signedMoney, formatNumber, formatMonth, getBarHeight, getFulfillmentClass, changeClass
    }
  }
}
</script>

<style scoped>
.is-refreshing {
  opacity: 0.6;
  transition: opacity 0.2s;
}

.reports {
  padding: 0;
}

.card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  margin-bottom: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
}

.card-header {
  margin-bottom: 1.5rem;
}

.card-title {
  font-size: 1.25rem;
  font-weight: 600;
  color: var(--color-heading);
  margin: 0;
}

.reports-table {
  width: 100%;
  border-collapse: collapse;
}

.reports-table th {
  background: var(--color-bg);
  padding: 0.75rem;
  text-align: left;
  font-weight: 600;
  color: var(--color-muted);
  border-bottom: 2px solid var(--color-border);
}

.reports-table td {
  padding: 0.75rem;
  border-bottom: 1px solid var(--color-border);
}

.reports-table tr:hover {
  background: var(--color-bg);
}

.chart-container {
  padding: 2rem 1rem;
  min-height: 300px;
}

.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 250px;
  gap: 0.5rem;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  max-width: 80px;
}

.bar-container {
  height: 200px;
  display: flex;
  align-items: flex-end;
  width: 100%;
}

.bar {
  width: 100%;
  background: linear-gradient(to top, #3b82f6, #60a5fa);
  border-radius: 4px 4px 0 0;
  transition: all 0.3s;
}

.bar:hover {
  background: linear-gradient(to top, #2563eb, #3b82f6);
}

.bar-label {
  margin-top: 0.5rem;
  font-size: 0.75rem;
  color: var(--color-muted);
  text-align: center;
  transform: rotate(-45deg);
  white-space: nowrap;
  margin-top: 1.5rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 1rem;
  margin-top: 1.5rem;
}

.stat-card {
  background: white;
  border-radius: 12px;
  padding: 1.5rem;
  box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
  border-left: 4px solid #3b82f6;
}

.stat-label {
  font-size: 0.875rem;
  color: var(--color-muted);
  margin-bottom: 0.5rem;
}

.stat-value {
  font-size: 1.875rem;
  font-weight: 700;
  color: var(--color-heading);
}

.badge {
  padding: 0.25rem 0.75rem;
  border-radius: 9999px;
  font-size: 0.875rem;
  font-weight: 500;
}

.badge.success {
  background: #dcfce7;
  color: #166534;
}

.badge.warning {
  background: #fef3c7;
  color: #92400e;
}

.badge.danger {
  background: #fee2e2;
  color: #991b1b;
}

.positive-change {
  color: #16a34a;
  font-weight: 600;
}

.negative-change {
  color: var(--color-danger);
  font-weight: 600;
}

.retry-btn {
  margin-left: 0.75rem;
  background: none;
  border: none;
  padding: 0;
  font: inherit;
  color: inherit;
  text-decoration: underline;
  cursor: pointer;
}

.retry-btn:focus-visible {
  outline: 2px solid #3b82f6;
  outline-offset: 2px;
}

.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}

.empty-state {
  text-align: center;
  color: #64748b;
}

.loading {
  text-align: center;
  padding: 3rem;
  color: var(--color-muted);
}

.error {
  background: #fee2e2;
  color: #991b1b;
  padding: 1rem;
  border-radius: 8px;
  margin: 1rem 0;
}
</style>
