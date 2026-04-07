import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNavigate } from 'react-router-dom'
import Header from '../components/Header'
import BottomNav from '../components/BottomNav'
import api from '../lib/api'

const EmployeeManagement = () => {
  const { user, loading } = useAuth()
  const navigate = useNavigate()
  const [employees, setEmployees] = useState([])
  const [loadingEmployees, setLoadingEmployees] = useState(true)
  const [showCreateModal, setShowCreateModal] = useState(false)

  useEffect(() => {
    if (!loading && !user) {
      navigate('/login')
    }
  }, [user, loading, navigate])

  useEffect(() => {
    if (user) {
      fetchEmployees()
    }
    const handleEmployeesRefresh = () => {
      if (user) {
        fetchEmployees()
      }
    }

    window.addEventListener('employees-updated', handleEmployeesRefresh)
    return () => window.removeEventListener('employees-updated', handleEmployeesRefresh)
  }, [user])

  const fetchEmployees = async () => {
    try {
      setLoadingEmployees(true)
      const response = await api.get('/users')
      setEmployees(response.data.users || [])
    } catch (error) {
      console.error('Error fetching employees:', error)
    } finally {
      setLoadingEmployees(false)
    }
  }

  const handleToggleStatus = async (employeeId) => {
    try {
      const employee = employees.find((item) => item.id === employeeId)
      if (!employee) {
        return
      }

      const nextIsActive = !employee.isActive
      await api.patch(`/users/${employeeId}/status`, { isActive: nextIsActive })

      setEmployees(prev => prev.map(emp => 
        emp.id === employeeId 
          ? { ...emp, isActive: nextIsActive }
          : emp
      ))

      window.dispatchEvent(new Event('employees-updated'))
    } catch (error) {
      console.error('Error updating employee status:', error)
    }
  }

  if (loading || !user) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-white">Đang tải...</div>
      </div>
    )
  }

  // Only managers can access this page
  if (user.role !== 'manager') {
    return (
      <div className="flex-1 flex items-center justify-center p-4">
        <div className="text-center">
          <span className="material-symbols-outlined text-4xl text-text-secondary mb-2">
            block
          </span>
          <p className="text-white text-lg font-medium mb-1">Không có quyền truy cập</p>
          <p className="text-text-secondary">Chỉ quản lý mới có thể xem trang này</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <Header user={user} />
      
      <div className="flex-1 overflow-y-auto pb-24">
        {/* Header */}
        <div className="px-4 py-2">
          <div className="flex items-center justify-between">
            <h2 className="text-white tracking-tight text-[28px] font-bold leading-tight">
              Quản lý nhân viên
            </h2>
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors"
            >
              <span className="material-symbols-outlined text-lg">person_add</span>
              Thêm nhân viên
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="px-4 py-3">
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-surface-dark p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                <div className="bg-green-500/20 p-2 rounded-lg text-green-500">
                  <span className="material-symbols-outlined">group</span>
                </div>
                <div>
                  <p className="text-text-secondary text-xs">Tổng nhân viên</p>
                  <p className="text-white text-lg font-bold">{employees.length}</p>
                </div>
              </div>
            </div>
            <div className="bg-surface-dark p-4 rounded-xl border border-white/5">
              <div className="flex items-center gap-3">
                <div className="bg-blue-500/20 p-2 rounded-lg text-blue-500">
                  <span className="material-symbols-outlined">check_circle</span>
                </div>
                <div>
                  <p className="text-text-secondary text-xs">Đang hoạt động</p>
                  <p className="text-white text-lg font-bold">
                    {employees.filter(emp => emp.isActive).length}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Employees List */}
        <div className="px-4">
          {loadingEmployees ? (
            <div className="flex items-center justify-center py-8">
              <div className="text-text-secondary">Đang tải danh sách nhân viên...</div>
            </div>
          ) : employees.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-12">
              <span className="material-symbols-outlined text-4xl text-text-secondary mb-2">
                group_off
              </span>
              <p className="text-text-secondary text-center">Chưa có nhân viên nào</p>
            </div>
          ) : (
            <div className="space-y-3">
              {employees.map(employee => (
                <EmployeeCard 
                  key={employee.id} 
                  employee={employee} 
                  onToggleStatus={handleToggleStatus}
                />
              ))}
            </div>
          )}
        </div>

        <div className="h-24"></div>
      </div>

      <BottomNav />

      {showCreateModal && (
        <CreateEmployeeModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  )
}

const EmployeeCard = ({ employee, onToggleStatus }) => {
  const [showDetails, setShowDetails] = useState(false)

  const formatLastLogin = (lastLogin) => {
    if (!lastLogin) return 'Chưa đăng nhập'
    const date = new Date(lastLogin)
    return date.toLocaleDateString('vi-VN', { 
      day: '2-digit', 
      month: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  const getProgressPercentage = () => {
    const { total, completed } = employee.taskStats
    return total > 0 ? Math.round((completed / total) * 100) : 0
  }

  return (
    <div className="bg-surface-dark rounded-xl border border-white/5 overflow-hidden">
      <div 
        className="flex items-center gap-3 p-4 cursor-pointer hover:bg-surface-highlight/50 transition-colors"
        onClick={() => setShowDetails(!showDetails)}
      >
        <div className="bg-gradient-to-br from-primary to-blue-600 rounded-full size-12 flex items-center justify-center text-white font-bold text-lg">
          {employee.name.charAt(0)}
        </div>
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <p className="text-white text-sm font-medium truncate">{employee.name}</p>
            <span className={`w-2 h-2 rounded-full ${employee.isActive ? 'bg-green-500' : 'bg-red-500'}`} />
          </div>
          <p className="text-text-secondary text-xs truncate">{employee.email}</p>
          <p className="text-text-secondary text-xs">
            Lần cuối: {formatLastLogin(employee.lastLogin)}
          </p>
        </div>
        
        <div className="flex items-center gap-2">
          <div className="text-right">
            <p className="text-white text-sm font-medium">{getProgressPercentage()}%</p>
            <p className="text-text-secondary text-xs">
              {employee.taskStats.completed}/{employee.taskStats.total} hoàn thành
            </p>
          </div>
          <span className={`material-symbols-outlined text-text-secondary transition-transform ${showDetails ? 'rotate-180' : ''}`}>
            expand_more
          </span>
        </div>
      </div>

      {showDetails && (
        <div className="px-4 pb-4 border-t border-white/5">
          <div className="pt-3 space-y-3">
            {/* Task Statistics */}
            <div className="grid grid-cols-3 gap-3">
              <div className="text-center">
                <p className="text-yellow-400 text-lg font-bold">{employee.taskStats.pending}</p>
                <p className="text-text-secondary text-xs">Chờ xử lý</p>
              </div>
              <div className="text-center">
                <p className="text-blue-400 text-lg font-bold">{employee.taskStats.inProgress}</p>
                <p className="text-text-secondary text-xs">Đang làm</p>
              </div>
              <div className="text-center">
                <p className="text-green-400 text-lg font-bold">{employee.taskStats.completed}</p>
                <p className="text-text-secondary text-xs">Hoàn thành</p>
              </div>
            </div>

            {/* Progress Bar */}
            <div className="w-full h-2 bg-surface-highlight rounded-full overflow-hidden">
              <div 
                className="bg-primary h-full rounded-full transition-all duration-300"
                style={{ width: `${getProgressPercentage()}%` }}
              />
            </div>

            {/* Actions */}
            <div className="flex gap-2 pt-2">
              <button 
                onClick={() => onToggleStatus(employee.id)}
                className={`flex-1 py-2 px-4 rounded-lg text-sm font-medium transition-colors ${
                  employee.isActive
                    ? 'bg-red-500/10 text-red-400 border border-red-500/20 hover:bg-red-500/20'
                    : 'bg-green-500/10 text-green-400 border border-green-500/20 hover:bg-green-500/20'
                }`}
              >
                {employee.isActive ? 'Vô hiệu hóa' : 'Kích hoạt'}
              </button>
              <button className="flex-1 py-2 px-4 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary/90 transition-colors">
                Giao việc
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

const CreateEmployeeModal = ({ onClose }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: ''
  })
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (formData.password !== formData.confirmPassword) {
      alert('Mật khẩu không khớp')
      return
    }

    setLoading(true)
    try {
      await api.post('/auth/register', {
        name: formData.name,
        email: formData.email,
        password: formData.password,
        role: 'employee'
      })

      window.dispatchEvent(new Event('employees-updated'))
      onClose()
    } catch (error) {
      console.error('Error creating employee:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }))
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-dark rounded-xl w-full max-w-md">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Thêm nhân viên mới</h2>
            <button 
              onClick={onClose}
              className="text-text-secondary hover:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Họ và tên *
            </label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary"
              placeholder="Nhập họ và tên"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Email *
            </label>
            <input
              type="email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary"
              placeholder="Nhập email"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Mật khẩu *
            </label>
            <input
              type="password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary"
              placeholder="Nhập mật khẩu"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Xác nhận mật khẩu *
            </label>
            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary"
              placeholder="Nhập lại mật khẩu"
              required
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2 px-4 bg-surface-highlight text-white rounded-lg font-medium hover:bg-surface-highlight/80 transition-colors"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 disabled:opacity-50 transition-colors"
            >
              {loading ? 'Đang tạo...' : 'Tạo nhân viên'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default EmployeeManagement