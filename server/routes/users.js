import express from 'express'
import { body, validationResult } from 'express-validator'
import { User, Task } from '../models/associations.js'
import { authenticate, authorize } from '../middleware/auth.js'
import { Op } from 'sequelize'

const router = express.Router()

// Get all employees (managers only)
router.get('/', authenticate, authorize('manager'), async (req, res) => {
  try {
    const { page = 1, limit = 10, search } = req.query
    const offset = (page - 1) * limit

    let whereClause = { role: 'employee' }
    
    if (search) {
      whereClause = {
        ...whereClause,
        [Op.or]: [
          { name: { [Op.iLike]: `%${search}%` } },
          { email: { [Op.iLike]: `%${search}%` } }
        ]
      }
    }

    const users = await User.findAndCountAll({
      where: whereClause,
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Task,
          as: 'assignedTasks',
          attributes: ['id', 'status'],
          required: false
        }
      ],
      order: [['createdAt', 'DESC']],
      limit: parseInt(limit),
      offset: parseInt(offset)
    })

    // Calculate task statistics for each user
    const usersWithStats = users.rows.map(user => {
      const tasks = user.assignedTasks || []
      const totalTasks = tasks.length
      const completedTasks = tasks.filter(task => task.status === 'completed').length
      const pendingTasks = tasks.filter(task => task.status === 'pending').length
      const inProgressTasks = tasks.filter(task => task.status === 'in_progress').length

      return {
        ...user.toJSON(),
        taskStats: {
          total: totalTasks,
          completed: completedTasks,
          pending: pendingTasks,
          inProgress: inProgressTasks
        }
      }
    })

    res.json({
      users: usersWithStats,
      totalCount: users.count,
      totalPages: Math.ceil(users.count / limit),
      currentPage: parseInt(page)
    })
  } catch (error) {
    console.error('Get users error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get user profile
router.get('/profile', authenticate, async (req, res) => {
  try {
    const user = await User.findByPk(req.user.id, {
      attributes: { exclude: ['password'] },
      include: [
        {
          model: Task,
          as: 'assignedTasks',
          attributes: ['id', 'title', 'status', 'priority', 'deadline'],
          limit: 5,
          order: [['createdAt', 'DESC']]
        }
      ]
    })

    res.json({ user })
  } catch (error) {
    console.error('Get profile error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update user status (managers only)
router.patch('/:id/status', [
  body('isActive').isBoolean().withMessage('isActive must be boolean')
], authenticate, authorize('manager'), async (req, res) => {
  try {
    const errors = validationResult(req)
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() })
    }

    const { id } = req.params
    const { isActive } = req.body

    const user = await User.findByPk(id)
    if (!user) {
      return res.status(404).json({ message: 'User not found' })
    }

    if (user.role !== 'employee') {
      return res.status(400).json({ message: 'Can only update employee status' })
    }

    await user.update({ isActive })

    res.json({
      message: `User ${isActive ? 'activated' : 'deactivated'} successfully`,
      user
    })
  } catch (error) {
    console.error('Update user status error:', error)
    res.status(500).json({ message: 'Server error' })
  }
})

export default router