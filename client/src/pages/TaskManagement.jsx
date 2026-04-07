import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import api from '../lib/api'

const TaskManagement = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [filter, setFilter] = useState('all')
  const [loadingTasks, setLoadingTasks] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (user) {
      fetchTasks()
    }
    const handleTasksRefresh = () => {
      if (user) {
        fetchTasks()
      }
    }

    window.addEventListener('tasks-updated', handleTasksRefresh)
    return () => window.removeEventListener('tasks-updated', handleTasksRefresh)
  }, [user, filter])

  const fetchTasks = async () => {
    try {
      setLoadingTasks(true)
      const params = filter !== 'all' ? { status: filter, limit: 100 } : { limit: 100 }
      const response = await api.get('/tasks', { params })

      const mappedTasks = (response.data.tasks || []).map((task) => ({
        id: task.id,
        title: task.title,
        description: task.description,
        category: task.assignee?.name || task.creator?.name || 'Chưa phân công',
        priority: task.priority,
        status: task.status,
        deadline: task.deadline,
        requiresFile: task.requiresFile,
        completed: task.status === 'completed'
      }))

      setTasks(mappedTasks)
    } catch (error) {
      console.error('Error fetching tasks:', error)
    } finally {
      setLoadingTasks(false)
    }
  }

  const handleTaskToggle = async (taskId) => {
    try {
      const task = tasks.find((item) => item.id === taskId)
      if (!task || task.status === 'overdue') {
        return
      }

      const nextStatus = task.status === 'completed' ? 'pending' : 'completed'
      await api.patch(`/tasks/${taskId}/status`, { status: nextStatus })

      setTasks(prev => prev.map(task => 
        task.id === taskId 
          ? { ...task, completed: nextStatus === 'completed', status: nextStatus }
          : task
      ))

      window.dispatchEvent(new Event('tasks-updated'))
    } catch (error) {
      console.error('Error updating task:', error)
    }
  }

  const getFilterCount = (status) => {
    if (status === 'all') return tasks.length
    return tasks.filter(task => task.status === status).length
  }

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-white">Đang tải...</div>
      </div>
    )
  }

  return (
    <>
      <Header user={user} />
      
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="px-4 py-2">
          <h2 className="text-white tracking-tight text-[28px] font-bold leading-tight">
            Quản lý công việc
          </h2>
        </div>

        {/* Filter Tabs */}
        <div className="px-4 py-3">
          <div className="flex gap-2 overflow-x-auto no-scrollbar">
            {[
              { key: 'all', label: 'Tất cả', count: getFilterCount('all') },
              { key: 'pending', label: 'Chờ xử lý', count: getFilterCount('pending') },
              { key: 'in_progress', label: 'Đang làm', count: getFilterCount('in_progress') },
              { key: 'completed', label: 'Hoàn thành', count: getFilterCount('completed') }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setFilter(tab.key)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium whitespace-nowrap transition-colors ${
                  filter === tab.key
                    ? 'bg-primary text-white'
                    : 'bg-surface-highlight text-text-secondary hover:text-white'
                }`}
              >
                {tab.label}
                <span className={`px-2 py-0.5 rounded-full text-xs ${
                  filter === tab.key
                    ? 'bg-white/20 text-white'
                    : 'bg-surface-dark text-text-secondary'
                }`}>
                  {tab.count}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Tasks List */}
        <div className="px-4">
          {loadingTasks ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-text-secondary">Đang tải công việc...</div>
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="material-symbols-outlined text-4xl text-text-secondary mb-2">
                task_alt
              </span>
              <p className="text-text-secondary text-center">
                {filter === 'all' ? 'Chưa có công việc nào' : `Không có công việc ${filter === 'pending' ? 'chờ xử lý' : filter === 'in_progress' ? 'đang làm' : 'hoàn thành'}`}
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              {tasks.map(task => (
                <TaskDetailItem 
                  key={task.id} 
                  task={task} 
                  onToggle={handleTaskToggle}
                />
              ))}
            </div>
          )}
        </div>

        <div className="h-24"></div>
      </div>

      <BottomNav />
    </>
  )
}

// Enhanced Task Item for Task Management page
const TaskDetailItem = ({ task, onToggle }) => {
  const [showDetails, setShowDetails] = useState(false)

  const getPriorityClasses = (priority) => {
    const priorities = {
      urgent: 'bg-red-500/10 text-red-400 border-red-500/20',
      normal: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      low: 'bg-green-500/10 text-green-400 border-green-500/20'
    }
    return priorities[priority] || priorities.normal
  }

  const getStatusClasses = (status) => {
    const statuses = {
      pending: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20',
      in_progress: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      completed: 'bg-green-500/10 text-green-400 border-green-500/20',
      overdue: 'bg-red-500/10 text-red-400 border-red-500/20'
    }
    return statuses[status] || statuses.pending
  }

  const formatDeadline = (deadline) => {
    if (!deadline) return null
    const date = new Date(deadline)
    const now = new Date()
    const isOverdue = date < now && task.status !== 'completed'
    
    return {
      text: date.toLocaleDateString('vi-VN', { 
        day: '2-digit', 
        month: '2-digit', 
        hour: '2-digit', 
        minute: '2-digit' 
      }),
      isOverdue
    }
  }

  const deadline = formatDeadline(task.deadline)

  return (
    <div className="bg-surface-dark rounded-xl border border-white/5 overflow-hidden">
      <div 
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-surface-highlight/50 transition-colors"
        onClick={() => setShowDetails(!showDetails)}
      >
        <button 
          onClick={(e) => {
            e.stopPropagation()
            onToggle(task.id)
          }}
          className={`flex items-center justify-center w-6 h-6 rounded border-2 transition-all ${
            task.completed 
              ? 'bg-primary border-primary text-white' 
              : 'border-text-secondary text-transparent hover:bg-primary hover:border-primary hover:text-white'
          }`}
        >
          <span className="material-symbols-outlined text-sm font-bold">check</span>
        </button>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className={`text-sm font-medium truncate ${task.completed ? 'text-text-secondary line-through' : 'text-white'}`}>
              {task.title}
            </p>
            {task.requiresFile && (
              <span className="material-symbols-outlined text-primary text-sm">attach_file</span>
            )}
          </div>
          <div className="flex items-center gap-2 text-xs text-text-secondary">
            <span>{task.category}</span>
            {deadline && (
              <>
                <span>•</span>
                <span className={deadline.isOverdue ? 'text-red-400' : ''}>
                  {deadline.text}
                </span>
              </>
            )}
          </div>
        </div>
        
        <div className="flex items-center gap-2">
          <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getPriorityClasses(task.priority)}`}>
            {task.priority === 'urgent' ? 'Khẩn cấp' : task.priority === 'normal' ? 'Bình thường' : 'Thấp'}
          </span>
          <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getStatusClasses(task.status)}`}>
            {task.status === 'pending' ? 'Chờ' : task.status === 'in_progress' ? 'Đang làm' : task.status === 'completed' ? 'Xong' : 'Quá hạn'}
          </span>
          <span className={`material-symbols-outlined text-text-secondary transition-transform ${showDetails ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </div>
      </div>

      {showDetails && (
        <div className="px-4 pb-4 border-t border-white/5">
          <div className="pt-3">
            {task.description && (
              <p className="text-text-secondary text-sm mb-3">{task.description}</p>
            )}
            
            {task.requiresFile && (
              <div className="flex items-center gap-2 p-3 bg-surface-highlight rounded-lg">
                <span className="material-symbols-outlined text-primary">upload_file</span>
                <div className="flex-1">
                  <p className="text-white text-sm font-medium">Yêu cầu gửi file</p>
                  <p className="text-text-secondary text-xs">
                    {task.status === 'completed' ? 'Đã gửi file' : 'Chưa gửi file'}
                  </p>
                </div>
                {task.status !== 'completed' && !deadline?.isOverdue && (
                  <button className="px-3 py-1 bg-primary text-white text-xs rounded-lg hover:bg-primary/90 transition-colors">
                    Gửi file
                  </button>
                )}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}

export default TaskManagement