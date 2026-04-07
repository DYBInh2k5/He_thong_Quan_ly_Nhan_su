const TaskItem = ({ task, onToggle }) => {
  const getPriorityClasses = (priority) => {
    const priorities = {
      urgent: 'bg-red-500/10 text-red-400 border-red-500/20',
      normal: 'bg-blue-500/10 text-blue-400 border-blue-500/20',
      low: 'bg-green-500/10 text-green-400 border-green-500/20'
    }
    return priorities[priority] || priorities.normal
  }

  const getPriorityText = (priority) => {
    const texts = {
      urgent: 'Urgent',
      normal: 'Normal', 
      low: 'Low'
    }
    return texts[priority] || 'Normal'
  }

  return (
    <div className="group flex items-center gap-3 p-3 rounded-xl bg-surface-dark border border-transparent hover:border-primary/30 transition-all">
      <button 
        onClick={() => onToggle && onToggle(task.id)}
        className={`flex items-center justify-center w-6 h-6 rounded border-2 transition-all ${
          task.completed 
            ? 'bg-primary border-primary text-white' 
            : 'border-text-secondary text-transparent hover:bg-primary hover:border-primary hover:text-white'
        }`}
      >
        <span className="material-symbols-outlined text-sm font-bold">check</span>
      </button>
      
      <div className="flex-1 min-w-0">
        <p className={`text-sm font-medium truncate ${task.completed ? 'text-text-secondary line-through' : 'text-white'}`}>
          {task.title}
        </p>
        <p className="text-text-secondary text-xs">
          {task.time} • {task.category}
        </p>
      </div>
      
      <span className={`px-2 py-1 rounded text-[10px] font-bold border ${getPriorityClasses(task.priority)}`}>
        {getPriorityText(task.priority)}
      </span>
    </div>
  )
}

export default TaskItem