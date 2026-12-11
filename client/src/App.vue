<template>
  <div class="app">
    <a href="#main-content" class="skip-link">{{ t('shell.skipToContent') }}</a>
    <div v-if="isNarrow && mobileNavOpen" class="sidebar-backdrop" @click="mobileNavOpen = false"></div>
    <aside
      id="sidebar"
      class="sidebar"
      :class="{ collapsed: sidebarCollapsed, 'mobile-open': isNarrow && mobileNavOpen }"
      :inert="isNarrow && !mobileNavOpen ? '' : null"
      :role="isNarrow && mobileNavOpen ? 'dialog' : null"
      :aria-modal="isNarrow && mobileNavOpen ? 'true' : null"
      :aria-label="isNarrow && mobileNavOpen ? t('shell.mainNav') : null"
    >
      <div class="logo">
        <h1>{{ t('nav.companyName') }}</h1>
        <span class="subtitle">{{ t('nav.subtitle') }}</span>
      </div>
      <nav class="sidebar-nav" :aria-label="t('shell.mainNav')" @click="mobileNavOpen = false">
        <router-link to="/" :class="{ active: $route.path === '/' }" :title="sidebarCollapsed ? t('nav.overview') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="3" width="7" height="9" rx="1"/><rect x="14" y="3" width="7" height="5" rx="1"/><rect x="14" y="12" width="7" height="9" rx="1"/><rect x="3" y="16" width="7" height="5" rx="1"/></svg>
          <span class="nav-label">{{ t('nav.overview') }}</span>
        </router-link>
        <router-link to="/inventory" :class="{ active: $route.path === '/inventory' }" :title="sidebarCollapsed ? t('nav.inventory') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 8l-9-5-9 5 9 5 9-5z"/><path d="M3 8v8l9 5 9-5V8"/><path d="M12 13v8"/></svg>
          <span class="nav-label">{{ t('nav.inventory') }}</span>
        </router-link>
        <router-link to="/orders" :class="{ active: $route.path === '/orders' }" :title="sidebarCollapsed ? t('nav.orders') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5H6a1 1 0 00-1 1v14a1 1 0 001 1h12a1 1 0 001-1V6a1 1 0 00-1-1h-3"/><rect x="9" y="3" width="6" height="4" rx="1"/><path d="M9 12h6M9 16h4"/></svg>
          <span class="nav-label">{{ t('nav.orders') }}</span>
        </router-link>
        <router-link to="/spending" :class="{ active: $route.path === '/spending' }" :title="sidebarCollapsed ? t('nav.finance') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 3v18h18"/><path d="M7 15l4-4 3 3 5-6"/></svg>
          <span class="nav-label">{{ t('nav.finance') }}</span>
        </router-link>
        <router-link to="/demand" :class="{ active: $route.path === '/demand' }" :title="sidebarCollapsed ? t('nav.demandForecast') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 17l6-6 4 4 8-8"/><path d="M15 7h6v6"/></svg>
          <span class="nav-label">{{ t('nav.demandForecast') }}</span>
        </router-link>
        <router-link to="/reports" :class="{ active: $route.path === '/reports' }" :title="sidebarCollapsed ? t('nav.reports') : null">
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M14 3H7a1 1 0 00-1 1v16a1 1 0 001 1h10a1 1 0 001-1V7l-4-4z"/><path d="M14 3v4h4M9 13h6M9 17h6"/></svg>
          <span class="nav-label">{{ t('nav.reports') }}</span>
        </router-link>
      </nav>
      <button
        v-if="!isNarrow"
        class="sidebar-toggle"
        type="button"
        :aria-label="sidebarCollapsed ? t('shell.expandSidebar') : t('shell.collapseSidebar')"
        :aria-expanded="!sidebarCollapsed"
        aria-controls="sidebar"
        @click="toggleSidebar"
      >
        <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
          <path v-if="sidebarCollapsed" d="M9 6l6 6-6 6"/>
          <path v-else d="M15 6l-6 6 6 6"/>
        </svg>
      </button>
    </aside>

    <div class="content-column" :inert="isNarrow && mobileNavOpen ? '' : null">
      <header class="top-bar">
        <button
          v-if="isNarrow"
          class="mobile-nav-toggle"
          type="button"
          :aria-label="mobileNavOpen ? t('shell.closeMenu') : t('shell.openMenu')"
          :aria-expanded="mobileNavOpen"
          aria-controls="sidebar"
          ref="menuButton"
          @click="mobileNavOpen = !mobileNavOpen"
        >
          <svg class="nav-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" aria-hidden="true"><path d="M4 6h16M4 12h16M4 18h16"/></svg>
        </button>
        <FilterBar />
        <LanguageSwitcher />
        <ProfileMenu
          @show-profile-details="showProfileDetails = true"
          @show-tasks="showTasks = true"
        />
      </header>
      <main id="main-content" class="main-content" tabindex="-1">
        <router-view />
      </main>
    </div>

    <div v-if="notice" class="toast" role="alert">
      <span>{{ notice }}</span>
      <button type="button" class="toast-close" :aria-label="t('shell.dismiss')" @click="notice = ''">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" aria-hidden="true"><path d="M15 5L5 15M5 5L15 15" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
      </button>
    </div>

    <ProfileDetailsModal
      :is-open="showProfileDetails"
      @close="showProfileDetails = false"
    />

    <TasksModal
      :is-open="showTasks"
      :tasks="tasks"
      @close="showTasks = false"
      @add-task="addTask"
      @delete-task="deleteTask"
      @toggle-task="toggleTask"
    />
  </div>
</template>

<script>
import { ref, watch, nextTick, onMounted, onUnmounted, computed } from 'vue'
import { api } from './api'
import { useAuth } from './composables/useAuth'
import { useI18n } from './composables/useI18n'
import FilterBar from './components/FilterBar.vue'
import ProfileMenu from './components/ProfileMenu.vue'
import ProfileDetailsModal from './components/ProfileDetailsModal.vue'
import TasksModal from './components/TasksModal.vue'
import LanguageSwitcher from './components/LanguageSwitcher.vue'

export default {
  name: 'App',
  components: {
    FilterBar,
    ProfileMenu,
    ProfileDetailsModal,
    TasksModal,
    LanguageSwitcher
  },
  setup() {
    const { currentUser, isMockTask, toggleMockTask, deleteMockTask } = useAuth()
    const { t } = useI18n()
    const showProfileDetails = ref(false)
    const showTasks = ref(false)
    const apiTasks = ref([])

    // Sidebar: manual collapse on desktop; below 900px it is an off-canvas drawer opened from the top bar
    const collapsed = ref(false)
    const mobileNavOpen = ref(false)
    const menuButton = ref(null)
    const narrowQuery = window.matchMedia('(max-width: 900px)')
    const isNarrow = ref(narrowQuery.matches)
    const onNarrowChange = (e) => { isNarrow.value = e.matches; mobileNavOpen.value = false }
    const toggleSidebar = () => { collapsed.value = !collapsed.value }
    const sidebarCollapsed = computed(() => !isNarrow.value && collapsed.value)
    const onEscape = (e) => { if (e.key === 'Escape' && mobileNavOpen.value) mobileNavOpen.value = false }
    // Drawer focus management: into the first link on open, back to the hamburger on close
    watch(mobileNavOpen, async (open) => {
      await nextTick()
      if (open) document.querySelector('#sidebar .sidebar-nav a')?.focus()
      else menuButton.value?.focus()
    })
    document.addEventListener('keydown', onEscape)
    onUnmounted(() => document.removeEventListener('keydown', onEscape))

    // User-visible failure feedback (role="alert" toast), auto-dismissed
    const notice = ref('')
    let noticeTimer = null
    const notify = (key) => {
      notice.value = t(key)
      clearTimeout(noticeTimer)
      noticeTimer = setTimeout(() => { notice.value = '' }, 6000)
    }
    onUnmounted(() => clearTimeout(noticeTimer))
    narrowQuery.addEventListener('change', onNarrowChange)
    onUnmounted(() => narrowQuery.removeEventListener('change', onNarrowChange))

    // Merge mock tasks from currentUser with API tasks
    const tasks = computed(() => {
      return [...currentUser.value.tasks, ...apiTasks.value]
    })

    const loadTasks = async () => {
      try {
        apiTasks.value = await api.getTasks()
      } catch (err) {
        console.error('Failed to load tasks:', err)
        notify('shell.tasksLoadFailed')
      }
    }

    const addTask = async (taskData) => {
      try {
        const newTask = await api.createTask(taskData)
        // Add new task to the beginning of the array
        apiTasks.value.unshift(newTask)
      } catch (err) {
        console.error('Failed to add task:', err)
        notify('shell.taskAddFailed')
      }
    }

    const deleteTask = async (taskId) => {
      try {
        if (isMockTask(taskId)) {
          deleteMockTask(taskId)
        } else {
          // Remove from API tasks
          await api.deleteTask(taskId)
          apiTasks.value = apiTasks.value.filter(t => t.id !== taskId)
        }
      } catch (err) {
        console.error('Failed to delete task:', err)
        notify('shell.taskDeleteFailed')
      }
    }

    const toggleTask = async (taskId) => {
      try {
        if (isMockTask(taskId)) {
          toggleMockTask(taskId)
        } else {
          // Toggle API task
          const updatedTask = await api.toggleTask(taskId)
          const index = apiTasks.value.findIndex(t => t.id === taskId)
          if (index !== -1) {
            apiTasks.value[index] = updatedTask
          }
        }
      } catch (err) {
        console.error('Failed to toggle task:', err)
        notify('shell.taskToggleFailed')
      }
    }

    onMounted(loadTasks)

    return {
      t,
      sidebarCollapsed,
      isNarrow,
      mobileNavOpen,
      menuButton,
      notice,
      toggleSidebar,
      showProfileDetails,
      showTasks,
      tasks,
      addTask,
      deleteTask,
      toggleTask
    }
  }
}
</script>

<style>
:root {
  --color-text: #1e293b;
  --color-heading: #0f172a;
  --color-text-soft: #334155;
  --color-text-mid: #475569;
  --color-muted: #64748b;
  --color-faint: #64748b; /* was #94a3b8, which fails AA contrast as text on white */
  --color-border: #e2e8f0;
  --color-border-strong: #cbd5e1;
  --color-hairline: #f1f5f9;
  --color-bg: #f8fafc;
  --color-surface: #ffffff;
  --color-sidebar: #0f172a;
  --color-sidebar-text: #94a3b8;
  --color-sidebar-hover: rgba(255, 255, 255, 0.06);
  --color-primary: #0d9488;
  --color-primary-hover: #0f766e;
  --color-primary-soft: #f0fdfa;
  --color-primary-ring: rgba(13, 148, 136, 0.18);
  --color-success: #059669;
  --color-info: #2563eb;
  --color-warning: #ea580c;
  --color-danger: #dc2626;
  --color-danger-soft: #fef2f2;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-6: 24px;
  --space-8: 32px;

  --radius: 12px;
  --radius-sm: 8px;
  --shadow-sm: 0 1px 2px rgba(15, 23, 42, 0.05);
  --shadow-md: 0 8px 20px rgba(15, 23, 42, 0.08);
  --sidebar-width: 240px;
  --sidebar-collapsed: 64px;
  --topbar-height: 56px;
  --font: 'Instrument Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

body {
  font-family: var(--font);
  background: var(--color-bg);
  color: var(--color-text);
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
}

.app {
  display: flex;
  height: 100vh;
  overflow: hidden;
}

/* Sidebar */
.sidebar {
  width: var(--sidebar-width);
  flex-shrink: 0;
  background: var(--color-sidebar);
  color: var(--color-sidebar-text);
  display: flex;
  flex-direction: column;
  padding: var(--space-4) var(--space-3);
  gap: var(--space-6);
  transition: width 0.2s ease;
  overflow-x: hidden;
  overflow-y: auto;
  z-index: 100;
}

.sidebar.collapsed {
  width: var(--sidebar-collapsed);
}

.logo {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  padding: var(--space-2) var(--space-3) 0;
  white-space: nowrap;
}

.logo h1 {
  font-size: 1.25rem;
  font-weight: 700;
  color: #ffffff;
  letter-spacing: -0.025em;
}

.subtitle {
  font-size: 0.75rem;
  color: var(--color-sidebar-text);
}

.sidebar.collapsed .logo {
  display: none;
}

.sidebar-nav {
  display: flex;
  flex-direction: column;
  gap: var(--space-1);
  flex: 1;
}

.sidebar-nav a {
  position: relative;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  padding: var(--space-2) var(--space-3);
  height: 40px;
  color: var(--color-sidebar-text);
  text-decoration: none;
  font-weight: 500;
  font-size: 0.938rem;
  border-radius: var(--radius-sm);
  white-space: nowrap;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar-nav a:hover {
  color: #ffffff;
  background: var(--color-sidebar-hover);
}

.sidebar-nav a.active {
  color: #ffffff;
  background: rgba(13, 148, 136, 0.18);
}

.sidebar-nav a.active::before {
  content: '';
  position: absolute;
  left: calc(-1 * var(--space-3));
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 3px 3px 0;
  background: var(--color-primary);
}

.sidebar-nav a.active .nav-icon {
  color: #2dd4bf;
}

.nav-icon {
  width: 20px;
  height: 20px;
  flex-shrink: 0;
}

.sidebar.collapsed .nav-label {
  display: none;
}

.sidebar.collapsed .sidebar-nav a {
  justify-content: center;
  padding: var(--space-2);
}

.sidebar-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 40px;
  background: transparent;
  border: 1px solid rgba(255, 255, 255, 0.1);
  border-radius: var(--radius-sm);
  color: var(--color-sidebar-text);
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}

.sidebar-toggle:hover {
  background: var(--color-sidebar-hover);
  color: #ffffff;
}

.sidebar a:focus-visible,
.sidebar-toggle:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

/* Content column */
.content-column {
  flex: 1;
  min-width: 0;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
}

.top-bar {
  position: sticky;
  top: 0;
  z-index: 90;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  min-height: var(--topbar-height);
  /* The column is an overflow container, so without this the bar shrinks and wrapped filters spill over the page */
  flex-shrink: 0;
  padding: var(--space-2) var(--space-6);
  background: rgba(248, 250, 252, 0.92);
  backdrop-filter: blur(8px);
  border-bottom: 1px solid var(--color-border);
}

.main-content {
  flex: 1;
  width: 100%;
  max-width: 1600px;
  margin: 0 auto;
  padding: var(--space-6);
}

/* Visible keyboard focus everywhere unless a component defines its own */
:focus-visible {
  outline: 2px solid var(--color-primary);
  outline-offset: 2px;
}

.skip-link {
  position: absolute;
  left: var(--space-2);
  top: -48px;
  z-index: 3000;
  padding: var(--space-2) var(--space-4);
  background: var(--color-heading);
  color: #ffffff;
  border-radius: var(--radius-sm);
  text-decoration: none;
}

.skip-link:focus {
  top: var(--space-2);
}

.mobile-nav-toggle {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  flex-shrink: 0;
  background: white;
  border: 1px solid var(--color-border);
  border-radius: 6px;
  color: var(--color-text-soft);
  cursor: pointer;
}

.sidebar-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.5);
  z-index: 150;
}

.toast {
  position: fixed;
  right: var(--space-6);
  bottom: var(--space-6);
  z-index: 3000;
  display: flex;
  align-items: center;
  gap: var(--space-3);
  max-width: min(420px, calc(100vw - 2 * var(--space-4)));
  padding: var(--space-3) var(--space-4);
  background: var(--color-danger-soft);
  border: 1px solid #fecaca;
  color: #991b1b;
  border-radius: var(--radius-sm);
  box-shadow: var(--shadow-md);
  font-size: 0.875rem;
}

.toast-close {
  display: flex;
  background: none;
  border: none;
  color: inherit;
  cursor: pointer;
  padding: var(--space-1);
  border-radius: 4px;
}

@media (max-width: 900px) {
  .top-bar {
    padding: var(--space-2) var(--space-4);
    flex-wrap: wrap;
  }

  .main-content {
    padding: var(--space-4);
  }

  /* Off-canvas drawer; labels shown when open */
  .sidebar {
    position: fixed;
    top: 0;
    bottom: 0;
    left: 0;
    z-index: 200;
    transform: translateX(-100%);
    transition: transform 0.2s ease; /* closed drawer is made unreachable via the inert attribute, not visibility */
  }

  .sidebar.mobile-open {
    transform: none;
  }
}

@media (max-width: 600px) {
  .top-bar {
    padding: var(--space-2) var(--space-3);
    gap: var(--space-2);
  }

  .mobile-nav-toggle {
    margin-right: auto;
  }

  .top-bar .filters-bar {
    order: 4;
    flex-basis: 100%;
  }

  .top-bar .filters-grid {
    display: grid;
    grid-template-columns: 1fr 1fr;
  }

  .top-bar .filter-group {
    flex-direction: column;
    align-items: stretch;
    gap: var(--space-1);
  }

  .top-bar .filter-select {
    min-width: 0;
    width: 100%;
  }

  .top-bar .language-label,
  .top-bar .profile-name {
    display: none;
  }

  .toast {
    left: var(--space-4);
    right: var(--space-4);
    bottom: var(--space-4);
  }
}

/* Global utilities */
.page-header {
  margin-bottom: var(--space-6);
}

.page-header h2 {
  font-size: 1.75rem;
  font-weight: 700;
  color: var(--color-heading);
  margin-bottom: var(--space-1);
  letter-spacing: -0.025em;
}

.page-header p {
  color: var(--color-muted);
  font-size: 0.938rem;
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: var(--space-4);
  margin-bottom: var(--space-6);
}

.stat-card {
  background: var(--color-surface);
  padding: var(--space-4) var(--space-6);
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  transition: transform 0.2s ease, box-shadow 0.2s ease, border-color 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  border-color: var(--color-border-strong);
  box-shadow: var(--shadow-md);
}

.stat-label {
  color: var(--color-muted);
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  margin-bottom: var(--space-2);
}

.stat-value {
  font-size: 2rem;
  font-weight: 700;
  color: var(--color-heading);
  letter-spacing: -0.025em;
}

.stat-card.warning .stat-value {
  color: var(--color-warning);
}

.stat-card.success .stat-value {
  color: var(--color-success);
}

.stat-card.danger .stat-value {
  color: var(--color-danger);
}

.stat-card.info .stat-value {
  color: var(--color-info);
}

.card {
  background: var(--color-surface);
  border-radius: var(--radius);
  padding: var(--space-6);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  margin-bottom: var(--space-4);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: var(--space-4);
  padding-bottom: var(--space-3);
  border-bottom: 1px solid var(--color-border);
}

.card-title {
  font-size: 1.063rem;
  font-weight: 700;
  color: var(--color-heading);
  letter-spacing: -0.02em;
}

.table-container {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
}

thead {
  background: var(--color-bg);
  border-top: 1px solid var(--color-border);
  border-bottom: 1px solid var(--color-border);
}

th {
  text-align: left;
  padding: var(--space-2) var(--space-3);
  font-weight: 600;
  color: var(--color-text-mid);
  font-size: 0.75rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
}

td {
  padding: var(--space-2) var(--space-3);
  border-top: 1px solid var(--color-hairline);
  color: var(--color-text-soft);
  font-size: 0.875rem;
}

tbody tr {
  transition: background-color 0.15s ease;
}

tbody tr:hover {
  background: var(--color-bg);
}

.badge {
  display: inline-block;
  padding: var(--space-1) var(--space-3);
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.025em;
}

.badge.success {
  background: #d1fae5;
  color: #065f46;
}

.badge.warning {
  background: #fed7aa;
  color: #92400e;
}

.badge.danger {
  background: #fecaca;
  color: #991b1b;
}

.badge.info {
  background: #dbeafe;
  color: #1e40af;
}

.badge.increasing {
  background: #d1fae5;
  color: #065f46;
}

.badge.decreasing {
  background: #fecaca;
  color: #991b1b;
}

.badge.stable {
  background: #e0e7ff;
  color: #3730a3;
}

.badge.high {
  background: #fecaca;
  color: #991b1b;
}

.badge.medium {
  background: #fed7aa;
  color: #92400e;
}

.badge.low {
  background: #dbeafe;
  color: #1e40af;
}

.loading {
  text-align: center;
  padding: var(--space-8);
  color: var(--color-muted);
  font-size: 0.938rem;
}

.error {
  background: var(--color-danger-soft);
  border: 1px solid #fecaca;
  color: #991b1b;
  padding: var(--space-4);
  border-radius: var(--radius-sm);
  margin: var(--space-4) 0;
  font-size: 0.938rem;
}

/* Staggered fade-up on load (CSS only) */
@keyframes fade-up {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: none;
  }
}

.stat-card,
.card {
  animation: fade-up 0.4s ease both;
}

.stats-grid > :nth-child(2),
.card:nth-of-type(2) { animation-delay: 0.05s; }
.stats-grid > :nth-child(3),
.card:nth-of-type(3) { animation-delay: 0.1s; }
.stats-grid > :nth-child(4),
.card:nth-of-type(4) { animation-delay: 0.15s; }
.stats-grid > :nth-child(n+5),
.card:nth-of-type(n+5) { animation-delay: 0.2s; }

@media (prefers-reduced-motion: reduce) {
  .stat-card,
  .card {
    animation: none;
  }

  .sidebar,
  .stat-card {
    transition: none;
  }
}
</style>
