import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import api from '../lib/api'

const CreateTaskModal = ({ onClose }) => {
  const { user } = useAuth()
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    assignedTo: '',
    priority: 'normal',
    deadline: '',
    requiresFile: false
  })
  const [employees, setEmployees] = useState([])
  const [loadingEmployees, setLoadingEmployees] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadEmployees = async () => {
      if (user?.role !== 'manager') {
        return
      }

      try {
        setLoadingEmployees(true)
        const response = await api.get('/users')
        setEmployees(response.data.users || [])
      } catch (requestError) {
        console.error('Error loading employees:', requestError)
      } finally {
        setLoadingEmployees(false)
      }
    }

    loadEmployees()
  }, [user])

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      setError('')

      await api.post('/tasks', {
        title: formData.title,
        description: formData.description,
        assignedToId: formData.assignedTo ? Number(formData.assignedTo) : null,
        priority: formData.priority,
        deadline: formData.deadline || null,
        requiresFile: formData.requiresFile
      })

      window.dispatchEvent(new Event('tasks-updated'))
      onClose()
    } catch (requestError) {
      setError(requestError.response?.data?.message || 'Không thể tạo công việc')
    }
  }

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }))
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-surface-dark rounded-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
        <div className="p-4 border-b border-white/10">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-white">Tạo công việc mới</h2>
            <button 
              onClick={onClose}
              className="text-text-secondary hover:text-white"
            >
              <span className="material-symbols-outlined">close</span>
            </button>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="p-4 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Tiêu đề công việc *
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary"
              placeholder="Nhập tiêu đề công việc"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Mô tả
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              rows={3}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white placeholder-text-secondary focus:outline-none focus:border-primary resize-none"
              placeholder="Mô tả chi tiết công việc"
            />
          </div>

          {user?.role === 'manager' && (
            <div>
              <label className="block text-sm font-medium text-white mb-2">
                Giao cho nhân viên
              </label>
              <select
                name="assignedTo"
                value={formData.assignedTo}
                onChange={handleChange}
                className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
              >
                <option value="">Chọn nhân viên</option>
                {loadingEmployees ? (
                  <option value="">Đang tải danh sách...</option>
                ) : (
                  employees.map((employee) => (
                    <option key={employee.id} value={employee.id}>
                      {employee.name}
                    </option>
                  ))
                )}
              </select>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Độ ưu tiên
            </label>
            <select
              name="priority"
              value={formData.priority}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
            >
              <option value="low">Thấp</option>
              <option value="normal">Bình thường</option>
              <option value="urgent">Khẩn cấp</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-white mb-2">
              Hạn chót
            </label>
            <input
              type="datetime-local"
              name="deadline"
              value={formData.deadline}
              onChange={handleChange}
              className="w-full px-3 py-2 bg-surface-highlight border border-white/10 rounded-lg text-white focus:outline-none focus:border-primary"
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="requiresFile"
              name="requiresFile"
              checked={formData.requiresFile}
              onChange={handleChange}
              className="w-4 h-4 text-primary bg-surface-highlight border-white/10 rounded focus:ring-primary"
            />
            <label htmlFor="requiresFile" className="text-sm text-white">
              Yêu cầu gửi file
            </label>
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
              className="flex-1 py-2 px-4 bg-primary text-white rounded-lg font-medium hover:bg-primary/90 transition-colors"
            >
              Tạo công việc
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default CreateTaskModal