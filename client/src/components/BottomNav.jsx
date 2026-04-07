import { useNavigate, useLocation } from 'react-router-dom'
import { useState } from 'react'
import { useAuth } from '../contexts/AuthContext'
import CreateTaskModal from './CreateTaskModal'

const BottomNav = () => {
  const navigate = useNavigate()
  const location = useLocation()
  const [showCreateModal, setShowCreateModal] = useState(false)
  const { user } = useAuth()

  const isActive = (path) => location.pathname === path
  const canCreateTask = user?.role === 'manager'

  return (
    <>
      <div className="absolute bottom-0 w-full">
        {/* Floating Action Button */}
        {canCreateTask && (
          <div className="absolute -top-6 left-1/2 -translate-x-1/2 z-30">
            <button 
              onClick={() => setShowCreateModal(true)}
              className="flex items-center justify-center w-14 h-14 rounded-full bg-primary text-white shadow-[0_8px_16px_rgba(19,127,236,0.4)] hover:scale-105 transition-transform"
            >
              <span className="material-symbols-outlined text-3xl">add</span>
            </button>
          </div>
        )}

        {/* Tab Bar */}
        <div className="flex justify-between items-center px-6 py-4 bg-surface-dark/95 backdrop-blur-lg border-t border-white/5 pb-8">
          <button 
            onClick={() => navigate('/')}
            className={`flex flex-col items-center gap-1 ${isActive('/') ? 'text-primary' : 'text-text-secondary hover:text-white'} transition-colors`}
          >
            <span className={`material-symbols-outlined ${isActive('/') ? 'fill-1' : ''}`}>
              dashboard
            </span>
            <span className="text-[10px] font-medium">Tổng quan</span>
          </button>

          <button 
            onClick={() => navigate('/tasks')}
            className={`flex flex-col items-center gap-1 ${isActive('/tasks') ? 'text-primary' : 'text-text-secondary hover:text-white'} transition-colors`}
          >
            <span className="material-symbols-outlined">calendar_today</span>
            <span className="text-[10px] font-medium">Công việc</span>
          </button>

          <div className="w-8"></div> {/* Spacer for FAB */}

          <button 
            onClick={() => navigate('/employees')}
            className={`flex flex-col items-center gap-1 ${isActive('/employees') ? 'text-primary' : 'text-text-secondary hover:text-white'} transition-colors`}
          >
            <span className="material-symbols-outlined">group</span>
            <span className="text-[10px] font-medium">Nhân viên</span>
          </button>

          <button className="flex flex-col items-center gap-1 text-text-secondary hover:text-white transition-colors">
            <span className="material-symbols-outlined">settings</span>
            <span className="text-[10px] font-medium">Cài đặt</span>
          </button>
        </div>
      </div>

      {showCreateModal && (
        <CreateTaskModal onClose={() => setShowCreateModal(false)} />
      )}
    </>
  )
}

export default BottomNav