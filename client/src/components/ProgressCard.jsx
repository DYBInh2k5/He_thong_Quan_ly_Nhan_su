const ProgressCard = ({ progress = 0, completedTasks = 0, totalTasks = 0 }) => {
  const displayProgress = Number.isFinite(progress) ? progress : 0

  return (
    <div className="px-4 py-2">
      <div className="flex items-center justify-between gap-4 rounded-xl bg-gradient-to-br from-primary/20 to-surface-dark p-5 border border-white/5 relative overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute -right-10 -top-10 w-40 h-40 bg-primary/10 rounded-full blur-3xl"></div>
        
        <div className="flex flex-col gap-3 z-10">
          <div>
            <p className="text-white text-lg font-bold leading-tight">Tiến độ công việc</p>
            <p className="text-primary-300 text-sm font-medium mt-1">
              {displayProgress >= 80 ? 'Tuyệt vời, tiếp tục nhé!' : 'Tiếp tục hoàn thành các nhiệm vụ còn lại'}
            </p>
          </div>
          <div className="flex items-center gap-2 mt-2">
            <div className="h-8 px-3 rounded-lg bg-primary flex items-center justify-center text-white text-xs font-bold shadow-lg shadow-primary/20">
              {displayProgress}% Xong
            </div>
            <p className="text-text-secondary text-xs">{completedTasks}/{totalTasks} Tác vụ</p>
          </div>
        </div>

        {/* Circular Progress (SVG) */}
        <div className="relative size-20 flex-shrink-0 z-10">
          <svg className="size-full -rotate-90" viewBox="0 0 36 36" xmlns="http://www.w3.org/2000/svg">
            {/* Background Circle */}
            <path 
              className="text-surface-highlight" 
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
              fill="none" 
              stroke="currentColor" 
              strokeWidth="4"
            />
            {/* Progress Circle */}
            <path 
              className="text-primary drop-shadow-[0_0_4px_rgba(19,127,236,0.5)]" 
              d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" 
              fill="none" 
              stroke="currentColor" 
              strokeDasharray={`${displayProgress}, 100`}
              strokeLinecap="round" 
              strokeWidth="4"
            />
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="material-symbols-outlined text-primary text-2xl">trending_up</span>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProgressCard