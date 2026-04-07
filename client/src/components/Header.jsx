import { useAuth } from '../contexts/AuthContext'

const Header = ({ user }) => {
  const { logout } = useAuth()
  
  const getCurrentDate = () => {
    const today = new Date()
    const options = { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    }
    return today.toLocaleDateString('vi-VN', options)
  }

  return (
    <div className="flex items-center p-4 pb-2 justify-between sticky top-0 z-20 bg-background-light/90 dark:bg-background-dark/90 backdrop-blur-md">
      <div className="flex items-center gap-3">
        <div className="bg-center bg-no-repeat aspect-square bg-cover rounded-full size-10 border-2 border-primary bg-gradient-to-br from-primary to-blue-600 flex items-center justify-center text-white font-bold">
          {user?.name?.charAt(0) || 'U'}
        </div>
        <div>
          <p className="text-xs text-text-secondary font-medium">
            {getCurrentDate()}
          </p>
          <h2 className="text-white text-sm font-bold leading-tight tracking-wide">
            Xin chào, {user?.name || 'User'}
          </h2>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <button className="flex items-center justify-center rounded-full size-10 bg-surface-highlight text-white hover:bg-surface-highlight/80 transition-colors relative">
          <span className="material-symbols-outlined" style={{fontSize: '24px'}}>
            notifications
          </span>
          <span className="absolute top-2 right-2 size-2 bg-red-500 rounded-full border border-surface-highlight"></span>
        </button>
        <button 
          onClick={logout}
          className="flex items-center justify-center rounded-full size-10 bg-surface-highlight text-white hover:bg-surface-highlight/80 transition-colors"
        >
          <span className="material-symbols-outlined" style={{fontSize: '20px'}}>
            logout
          </span>
        </button>
      </div>
    </div>
  )
}

export default Header