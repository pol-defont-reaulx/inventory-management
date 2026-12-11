<template>
  <div class="filters-bar">
    <div class="filters-container">
      <div class="filters-grid">
        <div class="filter-group">
          <label for="filter-timePeriod">{{ t('filters.timePeriod') }}</label>
          <select id="filter-timePeriod" v-model="selectedPeriod" class="filter-select">
            <option value="all">{{ t('filters.allMonths') }}</option>
            <option v-for="m in months" :key="m.value" :value="m.value">{{ t(`months.${m.key}`) }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label for="filter-location">{{ t('filters.location') }}</label>
          <select id="filter-location" v-model="selectedLocation" class="filter-select">
            <option value="all">{{ t('filters.all') }}</option>
            <option value="San Francisco">{{ t('warehouses.sanFrancisco') }}</option>
            <option value="London">{{ t('warehouses.london') }}</option>
            <option value="Tokyo">{{ t('warehouses.tokyo') }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label for="filter-category">{{ t('filters.category') }}</label>
          <select id="filter-category" v-model="selectedCategory" class="filter-select">
            <option value="all">{{ t('filters.all') }}</option>
            <option value="circuit boards">{{ t('categories.circuitBoards') }}</option>
            <option value="sensors">{{ t('categories.sensors') }}</option>
            <option value="actuators">{{ t('categories.actuators') }}</option>
            <option value="controllers">{{ t('categories.controllers') }}</option>
            <option value="power supplies">{{ t('categories.powerSupplies') }}</option>
          </select>
        </div>

        <div class="filter-group">
          <label for="filter-orderStatus">{{ t('filters.orderStatus') }}</label>
          <select id="filter-orderStatus" v-model="selectedStatus" class="filter-select">
            <option value="all">{{ t('filters.all') }}</option>
            <option value="delivered">{{ t('status.delivered') }}</option>
            <option value="shipped">{{ t('status.shipped') }}</option>
            <option value="processing">{{ t('status.processing') }}</option>
            <option value="backordered">{{ t('status.backordered') }}</option>
          </select>
        </div>
      </div>

      <button
        class="reset-filters-btn"
        @click="resetFilters"
        :disabled="!hasActiveFilters"
        type="button"
        :title="t('shell.resetFilters')"
        :aria-label="t('shell.resetFilters')"
      >
        <svg aria-hidden="true" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20" fill="currentColor">
          <path fill-rule="evenodd" d="M4 2a1 1 0 011 1v2.101a7.002 7.002 0 0111.601 2.566 1 1 0 11-1.885.666A5.002 5.002 0 005.999 7H9a1 1 0 010 2H4a1 1 0 01-1-1V3a1 1 0 011-1zm.008 9.057a1 1 0 011.276.61A5.002 5.002 0 0014.001 13H11a1 1 0 110-2h5a1 1 0 011 1v5a1 1 0 11-2 0v-2.101a7.002 7.002 0 01-11.601-2.566 1 1 0 01.61-1.276z" clip-rule="evenodd" />
        </svg>
      </button>
    </div>
  </div>
</template>

<script>
import { useFilters } from '../composables/useFilters'
import { useI18n } from '../composables/useI18n'

export default {
  name: 'FilterBar',
  setup() {
    const {
      selectedPeriod,
      selectedLocation,
      selectedCategory,
      selectedStatus,
      hasActiveFilters,
      resetFilters
    } = useFilters()

    const { t } = useI18n()

    // Order data covers calendar year 2025 only; month values must match the API's YYYY-MM format
    const DATA_YEAR = 2025
    const monthKeys = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december']
    const months = monthKeys.map((key, i) => ({ key, value: `${DATA_YEAR}-${String(i + 1).padStart(2, '0')}` }))

    return {
      t,
      months,
      selectedPeriod,
      selectedLocation,
      selectedCategory,
      selectedStatus,
      hasActiveFilters,
      resetFilters
    }
  }
}
</script>

<style scoped>
.filters-bar {
  flex: 1;
  min-width: 0;
}

.filters-container {
  display: flex;
  align-items: center;
  gap: var(--space-2);
}

.filters-grid {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--space-2) var(--space-4);
  flex: 1;
}

.filter-group {
  display: flex;
  align-items: center;
  gap: 0.5rem;
}

.filter-group label {
  font-size: 0.75rem;
  font-weight: 600;
  color: var(--color-muted);
  white-space: nowrap;
}

.filter-select {
  padding: 0.4rem 0.75rem;
  border: 1px solid var(--color-border-strong);
  border-radius: 6px;
  font-size: 0.813rem;
  color: var(--color-heading);
  background: white;
  cursor: pointer;
  transition: all 0.2s;
  font-weight: 500;
  min-width: 120px;
}

.filter-select:hover {
  border-color: var(--color-faint);
}

.filter-select:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
  border-color: var(--color-primary);
  box-shadow: 0 0 0 3px var(--color-primary-ring);
}

.reset-filters-btn {
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 0.4rem;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  color: var(--color-muted);
  cursor: pointer;
  transition: all 0.2s;
  flex-shrink: 0;
}

.reset-filters-btn:hover:not(:disabled) {
  background: var(--color-bg);
  border-color: var(--color-border-strong);
  color: var(--color-heading);
}

.reset-filters-btn:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.reset-filters-btn:disabled {
  opacity: 0.3;
  cursor: not-allowed;
}

.reset-filters-btn svg {
  width: 18px;
  height: 18px;
}
</style>
