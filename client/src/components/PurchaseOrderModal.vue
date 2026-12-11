<template>
  <Teleport to="body">
    <Transition name="modal">
      <div v-if="isOpen && backlogItem" class="modal-overlay" @mousedown.self="close">
        <div ref="dialogRef" class="modal-container" role="dialog" aria-modal="true" :aria-labelledby="titleId" tabindex="-1">
          <div class="modal-header">
            <h3 :id="titleId" class="modal-title">{{ mode === 'view' ? t('po.viewTitle') : t('po.createTitle') }}</h3>
            <button type="button" class="close-button" :aria-label="t('modal.close')" @click="close">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 20 20" fill="none">
                <path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/>
              </svg>
            </button>
          </div>

          <div class="modal-body">
            <div class="item-summary">
              <div class="item-name">{{ translateProductName(backlogItem.item_name) }}</div>
              <div class="item-meta">{{ t('modal.sku') }}: {{ backlogItem.item_sku }} &middot; {{ t('modal.shortageAmount') }}: {{ t('modal.units', { count: formatNumber(shortage) }) }}</div>
            </div>

            <div v-if="error" class="form-error" role="alert">{{ error }}</div>

            <!-- View existing PO -->
            <template v-if="mode === 'view'">
              <div v-if="loading" class="state-text">{{ t('common.loading') }}</div>
              <div v-else-if="notFound" class="state-text">{{ t('po.notFound') }}</div>
              <div v-else-if="existingPO" class="info-grid">
                <div class="info-item"><div class="info-label">{{ t('po.poNumber') }}</div><div class="info-value">{{ existingPO.id }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('modal.status') }}</div><div class="info-value">{{ existingPO.status }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('po.supplier') }}</div><div class="info-value">{{ existingPO.supplier_name }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('po.quantity') }}</div><div class="info-value">{{ formatNumber(existingPO.quantity) }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('modal.unitCost') }}</div><div class="info-value">{{ formatMoney(existingPO.unit_cost) }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('po.totalCost') }}</div><div class="info-value">{{ formatMoney(existingPO.unit_cost * existingPO.quantity) }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('po.expectedDelivery') }}</div><div class="info-value">{{ formatDate(existingPO.expected_delivery_date) }}</div></div>
                <div class="info-item"><div class="info-label">{{ t('po.createdDate') }}</div><div class="info-value">{{ formatDate(existingPO.created_date) }}</div></div>
                <div v-if="existingPO.notes" class="info-item full"><div class="info-label">{{ t('po.notes') }}</div><div class="info-value">{{ existingPO.notes }}</div></div>
              </div>
            </template>

            <!-- Create PO -->
            <form v-else id="po-form" class="po-form" @submit.prevent="submit">
              <div class="form-group">
                <label for="po-supplier">{{ t('po.supplier') }}</label>
                <input id="po-supplier" v-model="form.supplier_name" type="text" required maxlength="120" />
              </div>
              <div class="form-row">
                <div class="form-group">
                  <label for="po-quantity">{{ t('po.quantity') }}</label>
                  <input id="po-quantity" v-model.number="form.quantity" type="number" min="1" step="1" required />
                </div>
                <div class="form-group">
                  <label for="po-unit-cost">{{ t('po.unitCostUsd') }}</label>
                  <input id="po-unit-cost" v-model.number="form.unit_cost" type="number" min="0.01" step="0.01" required />
                </div>
              </div>
              <div class="form-group">
                <label for="po-delivery">{{ t('po.expectedDelivery') }}</label>
                <input id="po-delivery" v-model="form.expected_delivery_date" type="date" :min="today" required />
              </div>
              <div class="form-group">
                <label for="po-notes">{{ t('po.notes') }}</label>
                <textarea id="po-notes" v-model="form.notes" rows="3" maxlength="500"></textarea>
              </div>
            </form>
          </div>

          <div class="modal-footer">
            <button type="button" class="btn-secondary" @click="close">{{ t('modal.close') }}</button>
            <button v-if="mode !== 'view'" type="submit" form="po-form" class="btn-primary" :disabled="submitting">
              {{ submitting ? t('po.creating') : t('po.create') }}
            </button>
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { api } from '../api'
import { useI18n } from '../composables/useI18n'
import { useModalA11y } from '../composables/useModalA11y'
import { formatCurrencyWithDecimals } from '../utils/currency'

const props = defineProps({
  isOpen: { type: Boolean, default: false },
  backlogItem: { type: Object, default: null },
  mode: { type: String, default: 'create' } // 'create' | 'view'
})
const emit = defineEmits(['close', 'po-created'])

const { t, currentCurrency, translateProductName, formatDate, formatNumber } = useI18n()
const close = () => emit('close')
const { dialogRef, titleId } = useModalA11y(close, () => `[data-po-row="${props.backlogItem?.id}"]`)

const formatMoney = (usd) => formatCurrencyWithDecimals(usd, currentCurrency.value, 2)

const shortage = computed(() =>
  props.backlogItem ? Math.max(props.backlogItem.quantity_needed - props.backlogItem.quantity_available, 0) : 0
)
const today = new Date().toISOString().slice(0, 10)

const emptyForm = () => ({
  supplier_name: '',
  quantity: shortage.value || 1,
  unit_cost: null,
  expected_delivery_date: '',
  notes: ''
})
const form = ref(emptyForm())
const existingPO = ref(null)
const loading = ref(false)
const submitting = ref(false)
const error = ref('')
const notFound = ref(false)

// Reset state and (in view mode) load the PO each time the modal opens; the abort guards against stale responses.
let controller = null
watch([() => props.isOpen, () => props.backlogItem?.id, () => props.mode], async ([open]) => {
  controller?.abort()
  error.value = ''
  existingPO.value = null
  notFound.value = false
  if (!open || !props.backlogItem) return
  form.value = emptyForm()
  if (props.mode !== 'view') return
  if (props.backlogItem.purchase_order) {
    existingPO.value = props.backlogItem.purchase_order
    return
  }
  const mine = controller = new AbortController()
  loading.value = true
  try {
    existingPO.value = await api.getPurchaseOrderByBacklogItem(props.backlogItem.id, { signal: mine.signal })
  } catch (err) {
    if (err.code === 'ERR_CANCELED') return
    // 404 just means no PO exists yet
    if (err.response?.status === 404) { notFound.value = true; return }
    console.error('Failed to load purchase order:', err)
    error.value = t('po.loadFailed')
  } finally {
    if (controller === mine) loading.value = false
  }
}, { immediate: true })

const submit = async () => {
  if (submitting.value) return
  submitting.value = true
  error.value = ''
  try {
    const po = await api.createPurchaseOrder({
      backlog_item_id: props.backlogItem.id,
      supplier_name: form.value.supplier_name.trim(),
      quantity: form.value.quantity,
      unit_cost: form.value.unit_cost,
      expected_delivery_date: form.value.expected_delivery_date,
      notes: form.value.notes?.trim() || null
    })
    emit('po-created', po)
  } catch (err) {
    console.error('Failed to create purchase order:', err)
    // 409: a PO already exists for this backlog item
    error.value = err.response?.status === 409 ? t('po.duplicate') : t('po.createFailed')
  } finally {
    submitting.value = false
  }
}
</script>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 1rem;
}

.modal-container {
  background: white;
  border-radius: 12px;
  box-shadow: 0 20px 50px rgba(0, 0, 0, 0.15);
  max-width: 560px;
  width: 100%;
  max-height: 90vh;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

.modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 1.5rem;
  border-bottom: 1px solid #e2e8f0;
}

.modal-title {
  font-size: 1.25rem;
  font-weight: 700;
  color: #0f172a;
  letter-spacing: -0.025em;
}

.close-button {
  background: none;
  border: none;
  color: #64748b;
  cursor: pointer;
  padding: 0.5rem;
  display: flex;
  border-radius: 6px;
}

.close-button:hover {
  background: #f1f5f9;
  color: #0f172a;
}

.modal-body {
  flex: 1;
  overflow-y: auto;
  padding: 1.5rem;
}

.item-summary {
  margin-bottom: 1.25rem;
  padding-bottom: 1rem;
  border-bottom: 1px solid #f1f5f9;
}

.item-name {
  font-weight: 700;
  color: #0f172a;
}

.item-meta,
.state-text {
  font-size: 0.875rem;
  color: #64748b;
  margin-top: 0.25rem;
}

.form-error {
  background: var(--color-danger-soft);
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: 0.75rem 1rem;
  border-radius: 8px;
  margin-bottom: 1rem;
  font-size: 0.875rem;
}

.po-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 0.375rem;
}

.form-group label,
.info-label {
  font-size: 0.75rem;
  font-weight: 600;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

.form-group input,
.form-group textarea {
  padding: 0.625rem 0.75rem;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font: inherit;
  font-size: 0.875rem;
  color: #0f172a;
}

.form-group input:focus-visible,
.form-group textarea:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 1px;
  border-color: var(--color-primary);
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 1rem;
}

.info-item.full {
  grid-column: 1 / -1;
}

.info-value {
  margin-top: 0.25rem;
  color: #0f172a;
  font-weight: 500;
}

.modal-footer {
  padding: 1rem 1.5rem;
  border-top: 1px solid #e2e8f0;
  display: flex;
  justify-content: flex-end;
  gap: 0.75rem;
}

.btn-secondary,
.btn-primary {
  padding: 0.625rem 1.25rem;
  border: none;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
}

.btn-secondary {
  background: #f1f5f9;
  color: #475569;
}

.btn-secondary:hover {
  background: #e2e8f0;
}

.btn-primary {
  background: var(--color-primary);
  color: white;
}

.btn-primary:hover:not(:disabled) {
  background: var(--color-primary-hover);
}

.btn-primary:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 480px) {
  .form-row,
  .info-grid {
    grid-template-columns: 1fr;
  }
}
</style>
