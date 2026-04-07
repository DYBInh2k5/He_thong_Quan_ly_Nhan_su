import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import ProgressCard from '../components/ProgressCard'
import TaskItem from '../components/TaskItem'
import api from '../lib/api'

const Dashboard = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [tasks, setTasks] = useState([])
  const [stats, setStats] = useState({
    progress: 0,
    totalTasks: 0,
    completedTasks: 0
  })
  const [loadingDashboard, setLoadingDashboard] = useState(true)

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        setLoadingDashboard(true)

        const [tasksResponse, statsResponse] = await Promise.all([
          api.get('/tasks', { params: { limit: 5 } }),
          api.get('/tasks/stats')
        ])

        const mappedTasks = (tasksResponse.data.tasks || []).map((task) => ({
          id: task.id,
          title: task.title,
          time: task.deadline
            ? new Date(task.deadline).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' })
            : 'Chưa có deadline',
          category: task.assignee?.name || task.creator?.name || 'Chưa phân công',
          priority: task.priority,
          completed: task.status === 'completed'
        }))

        setTasks(mappedTasks)
        setStats({
          progress: statsResponse.data.progress || 0,
          totalTasks: statsResponse.data.totalTasks || 0,
          completedTasks: statsResponse.data.completedTasks || 0
        })
      } catch (error) {
        console.error('Error loading dashboard:', error)
      } finally {
        setLoadingDashboard(false)
      }
    }

    if (user) {
      loadDashboard()
    }

    const handleDashboardRefresh = () => {
      if (user) {
        loadDashboard()
      }
    }

    window.addEventListener('tasks-updated', handleDashboardRefresh)
    return () => window.removeEventListener('tasks-updated', handleDashboardRefresh)
  }, [user])

  if (loading) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-white">Đang tải...</div>
      </div>
    )
  }

  if (!user) {
    return null
  }

  return (
    <>
      <Header user={user} />
      
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Headline */}
        <div className="px-4 py-2">
          <h2 className="text-white tracking-tight text-[28px] font-bold leading-tight">
            Tổng quan hôm nay
          </h2>
        </div>

        {/* Search Bar */}
        <div className="px-4 py-3">
          <label className="flex flex-col h-12 w-full">
            <div className="flex w-full flex-1 items-stretch rounded-xl h-full bg-surface-highlight overflow-hidden">
              <div className="text-text-secondary flex items-center justify-center pl-4 pr-2">
                <span className="material-symbols-outlined">search</span>
              </div>
              <input 
                className="flex w-full min-w-0 flex-1 bg-transparent text-white focus:outline-0 placeholder:text-text-secondary px-2 text-base font-normal" 
                placeholder="Tìm kiếm tác vụ, dự án..." 
              />
            </div>
          </label>
        </div>

        {/* Progress Card */}
        <ProgressCard 
          progress={stats.progress}
          completedTasks={stats.completedTasks}
          totalTasks={stats.totalTasks}
        />

        <div className="px-4 py-2">
          <div className="grid grid-cols-3 gap-3">
            {[
              { label: 'Tổng công việc', value: stats.totalTasks, icon: 'assignment', tone: 'text-blue-400' },
              { label: 'Đã hoàn thành', value: stats.completedTasks, icon: 'check_circle', tone: 'text-green-400' },
              { label: 'Tiến độ', value: `${stats.progress}%`, icon: 'trending_up', tone: 'text-primary' }
            ].map((card) => (
              <div key={card.label} className="rounded-xl bg-surface-dark border border-white/5 p-4">
                <div className={`mb-3 inline-flex rounded-lg p-2 ${card.tone} bg-white/5`}>
                  <span className="material-symbols-outlined text-lg">{card.icon}</span>
                </div>
                <p className="text-text-secondary text-xs mb-1">{card.label}</p>
                <p className="text-white text-lg font-bold">{card.value}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="px-4 pt-4">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-white text-lg font-bold leading-tight">
              Công việc gần đây
            </h3>
            <button 
              onClick={() => navigate('/tasks')}
              className="text-primary text-sm font-semibold"
            >
              Xem tất cả
            </button>
          </div>

          {loadingDashboard ? (
            <div className="rounded-xl bg-surface-dark border border-white/5 p-4 text-text-secondary text-sm">
              Đang tải dữ liệu...
            </div>
          ) : tasks.length === 0 ? (
            <div className="rounded-xl bg-surface-dark border border-white/5 p-4 text-text-secondary text-sm">
              Chưa có công việc nào được giao.
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              {tasks.map(task => (
                <TaskItem key={task.id} task={task} />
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

export default Dashboard