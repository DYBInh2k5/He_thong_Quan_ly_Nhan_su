import express from 'express'
import multer from 'multer'
import path from 'path'
import { body, validationResult } from 'express-validator'
import { Task, User } from '../models/associations.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { Op } from 'sequelize'
import sequelize from '../config/database.js'

const router = express.Router()

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, process.env.UPLOAD_PATH || './uploads')
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9)
    cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname))
  }
})

const upload = multer({ 
  storage,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024 // 10MB
  },
  fileFilter: (req, file, cb) => {
    // Allow common file types
    const allowedTypes = /jpeg|jpg|png|gif|pdf|doc|docx|txt|zip|rar/
    const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase())
    const mimetype = allowedTypes.test(file.mimetype)
    
    if (mimetype && extname) {
      return cb(null, true)
    } else {
      cb(new Error('Invalid file type'))
    }
  }
})

// Get all tasks (filtered by user role)
router.get('/', authenticate, async (req, res) => {
  try {
    const { status, priority, page = 1, limit = 10 } = req.query
    const offset = (page - 1) * limit

    let whereClause = {}
    
    // Employees can only see their assigned tasks
    if (req.user.role === 'employee') {
      whereClause.assignedToId = req.user.id
    }

    // Add filters
    if (status) whereClause.status = status
    if (priority) whereClause.priority = priority

    const tasks = await Task.findAndCountAll({
      where: whereClause,
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

    res.json({
      tasks: tasks.rows,
      totalCount: tasks.count,
      totalPages: Math.ceil(tasks.count / limit),
      currentPage: parseInt(page)
    })
  } catch (error) {
    console.error('Get tasks error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Create new task (managers only)
router.post('/', [
  body('title').notEmpty().withMessage('Title is required'),
  body('priority').isIn(['low', 'normal', 'urgent']).withMessage('Invalid priority'),
  body('assignedToId').optional().isInt().withMessage('Invalid assignee ID')
], authenticate, authorize('manager'), async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const taskData = {
      ...req.body,
      createdById: req.user.id
    }

    // Validate assignee exists and is an employee
    if (taskData.assignedToId) {
      const assignee = await User.findByPk(taskData.assignedToId)
      if (!assignee || assignee.role !== 'employee') {
        return res.status(400).json({ message: 'Invalid assignee' })
      }
    }

    const task = await Task.create(taskData)
    
    // Load task with associations
    const createdTask = await Task.findByPk(task.id, {
      include: [
        { model: User, as: 'creator', attributes: ['id', 'name', 'email'] },
        { model: User, as: 'assignee', attributes: ['id', 'name', 'email'] }
      ]
    })

    // Send real-time notification
    if (taskData.assignedToId) {
      const io = req.app.get('io')
      io.to(`user-${taskData.assignedToId}`).emit('new-task', createdTask)
    }

    res.status(201).json({
      message: 'Task created successfully',
      task: createdTask
    })
  } catch (error) {
    console.error('Create task error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update task status
router.patch('/:id/status', [
  body('status').isIn(['pending', 'in_progress', 'completed', 'overdue']).withMessage('Invalid status')
], authenticate, async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { id } = req.params
    const { status } = req.body

    const task = await Task.findByPk(id)
    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    // Check permissions
    if (req.user.role === 'employee' && task.assignedToId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' })
    }

    // Check if task is overdue and trying to submit
    if (task.deadline && new Date() > new Date(task.deadline) && status === 'completed') {
      return res.status(400).json({ 
        message: 'Cannot complete task after deadline. Task is overdue.' 
      })
    }

    await task.update({ status })

    // Send notification to manager
    const io = req.app.get('io')
    io.to(`user-${task.createdById}`).emit('task-updated', {
      taskId: task.id,
      status,
      updatedBy: req.user.name
    })

    res.json({
      message: 'Task status updated successfully',
      task
    })
  } catch (error) {
    console.error('Update task status error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Submit file for task
router.post('/:id/submit-file', authenticate, upload.single('file'), async (req, res) => {
  try {
    const { id } = req.params
    
    const task = await Task.findByPk(id)
    if (!task) {
      return res.status(404).json({ message: 'Task not found' })
    }

    // Check if user is assigned to this task
    if (task.assignedToId !== req.user.id) {
      return res.status(403).json({ message: 'Access denied' })
    }

    // Check if task requires file submission
    if (!task.requiresFile) {
      return res.status(400).json({ message: 'This task does not require file submission' })
    }

    // Check if deadline has passed
    if (task.deadline && new Date() > new Date(task.deadline)) {
      return res.status(400).json({ 
        message: 'Cannot submit file after deadline has passed' 
      })
    }

    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' })
    }

    await task.update({
      submittedFile: req.file.filename,
      submittedAt: new Date(),
      status: 'completed'
    })

    // Send notification to manager
    const io = req.app.get('io')
    io.to(`user-${task.createdById}`).emit('file-submitted', {
      taskId: task.id,
      fileName: req.file.originalname,
      submittedBy: req.user.name
    })

    res.json({
      message: 'File submitted successfully',
      task
    })
  } catch (error) {
    console.error('Submit file error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get task statistics (for dashboard)
router.get('/stats', authenticate, async (req, res) => {
  try {
    let whereClause = {}
    
    // Employees can only see their assigned tasks stats
    if (req.user.role === 'employee') {
      whereClause.assignedToId = req.user.id
    }

    const stats = await Task.findAll({
      where: whereClause,
      attributes: [
        'status',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count']
      ],
      group: ['status'],
      raw: true
    })

    const totalTasks = stats.reduce((sum, stat) => sum + parseInt(stat.count), 0)
    const completedTasks = stats.find(s => s.status === 'completed')?.count || 0
    const progress = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0

    res.json({
      stats,
      totalTasks,
      completedTasks,
      progress
    })
  } catch (error) {
    console.error('Get stats error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router