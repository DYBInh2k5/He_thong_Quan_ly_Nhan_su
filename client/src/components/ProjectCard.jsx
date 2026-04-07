const ProjectCard = ({ project }) => {
  const getColorClasses = (color) => {
    const colors = {
      orange: {
        bg: 'bg-orange-500/20',
        text: 'text-orange-500',
        progress: 'bg-orange-500'
      },
      purple: {
        bg: 'bg-purple-500/20',
        text: 'text-purple-500',
        progress: 'bg-purple-500'
      },
      blue: {
        bg: 'bg-blue-500/20',
        text: 'text-blue-500',
        progress: 'bg-blue-500'
      },
      green: {
        bg: 'bg-green-500/20',
        text: 'text-green-500',
        progress: 'bg-green-500'
      }
    }
    return colors[color] || colors.blue
  }

  const colorClasses = getColorClasses(project.color)

  return (
    <div className="flex flex-col justify-between min-w-[240px] p-4 rounded-xl bg-surface-dark border border-white/5 snap-center">
      <div className="flex justify-between items-start mb-3">
        <div className={`${colorClasses.bg} p-2 rounded-lg ${colorClasses.text}`}>
          <span className="material-symbols-outlined text-2xl">{project.icon}</span>
        </div>
        <span className="bg-surface-highlight text-xs px-2 py-1 rounded text-text-secondary">
          {project.deadline}
        </span>
      </div>
      
      <h4 className="text-white font-bold text-base mb-1">{project.title}</h4>
      <p className="text-text-secondary text-xs mb-4">{project.category}</p>
      
      <div className="flex items-center justify-between mt-auto">
        <div className="flex -space-x-2">
          {/* Mock avatars */}
          <div className="w-7 h-7 rounded-full border-2 border-surface-dark bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-xs font-bold">
            A
          </div>
          <div className="w-7 h-7 rounded-full border-2 border-surface-dark bg-gradient-to-br from-green-400 to-green-600 flex items-center justify-center text-white text-xs font-bold">
            B
          </div>
          {project.members > 2 && (
            <div className="w-7 h-7 rounded-full border-2 border-surface-dark bg-surface-highlight flex items-center justify-center text-[10px] text-white">
              +{project.members - 2}
            </div>
          )}
        </div>
        
        <div className="w-16 h-1.5 bg-surface-highlight rounded-full overflow-hidden">
          <div 
            className={`${colorClasses.progress} h-full rounded-full transition-all duration-300`}
            style={{ width: `${project.progress}%` }}
          />
        </div>
      </div>
    </div>
  )
}

export default ProjectCard