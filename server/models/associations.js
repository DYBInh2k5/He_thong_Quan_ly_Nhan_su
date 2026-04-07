import User from './User.js'
import Task from './Task.js'

// User - Task associations
User.hasMany(Task, { 
  foreignKey: 'createdById', 
  as: 'createdTasks' 
})

User.hasMany(Task, { 
  foreignKey: 'assignedToId', 
  as: 'assignedTasks' 
})

Task.belongsTo(User, { 
  foreignKey: 'createdById', 
  as: 'creator' 
})

Task.belongsTo(User, { 
  foreignKey: 'assignedToId', 
  as: 'assignee' 
})

export { User, Task }