import { ref, computed } from 'vue'
import { useI18n } from './useI18n'

// Base user data (language-independent)
const baseUserData = {
  id: 1,
  email: 'john.doe@example.com',
  phone: '+1 (555) 010-0100',
  avatar: null,
  joinDate: '2022-03-15'
}

// Mock tasks kept in module-level reactive state (separate from the translated titles)
const mockTasks = ref([
  { id: 1, title: { en: 'Review Q4 inventory levels', ja: '第4四半期の在庫レベルを確認' }, priority: 'high', dueDate: '2025-10-08', status: 'pending' },
  { id: 2, title: { en: 'Approve Tokyo warehouse orders', ja: '東京倉庫の注文を承認' }, priority: 'medium', dueDate: '2025-10-06', status: 'pending' },
  { id: 3, title: { en: 'Update reorder points for Circuit Boards', ja: '回路基板の再注文点を更新' }, priority: 'medium', dueDate: '2025-10-10', status: 'pending' },
  { id: 4, title: { en: 'Review monthly spending report', ja: '月次支出レポートを確認' }, priority: 'low', dueDate: '2025-10-15', status: 'pending' }
])

const isMockTask = (id) => mockTasks.value.some(task => task.id === id)
const toggleMockTask = (id) => {
  const task = mockTasks.value.find(t => t.id === id)
  if (task) task.status = task.status === 'pending' ? 'completed' : 'pending'
}
const deleteMockTask = (id) => {
  mockTasks.value = mockTasks.value.filter(task => task.id !== id)
}

// Mock current user data with language-aware fields
const createCurrentUser = () => {
  const { currentLocale } = useI18n()

  return computed(() => {
    const isJapanese = currentLocale.value === 'ja'

    return {
      ...baseUserData,
      name: isJapanese ? '田中 太郎' : 'John Doe',
      jobTitle: isJapanese ? 'オペレーションマネージャー' : 'Operations Manager',
      department: isJapanese ? 'サプライチェーン運営部' : 'Supply Chain Operations',
      location: isJapanese ? 'サンフランシスコ' : 'San Francisco',
      // Titles follow the locale; status lives in module-level state so edits survive re-computation
      tasks: mockTasks.value.map(task => ({ ...task, title: isJapanese ? task.title.ja : task.title.en }))
    }
  })
}

const currentUser = createCurrentUser()

export function useAuth() {
  const isAuthenticated = ref(true)

  const logout = () => {
    // In a real app, this would clear tokens, etc.
    console.log('Logout clicked - would redirect to login')
    alert('Logout functionality - in a real app, this would clear session and redirect to login')
  }

  const getInitials = (name) => {
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
  }

  return {
    currentUser,
    isAuthenticated,
    logout,
    getInitials,
    isMockTask,
    toggleMockTask,
    deleteMockTask
  }
}
