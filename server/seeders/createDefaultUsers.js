import { User } from '../models/associations.js'

const createDefaultUsers = async () => {
  try {
    // Check if users already exist
    const existingManager = await User.findOne({ where: { email: 'manager@demo.com' } })
    const existingEmployee = await User.findOne({ where: { email: 'employee@demo.com' } })

    if (!existingManager) {
      await User.create({
        name: 'Quản lý Demo',
        email: 'manager@demo.com',
        password: '123456',
        role: 'manager'
      })
      console.log('✅ Created demo manager account')
    }

    if (!existingEmployee) {
      await User.create({
        name: 'Nhân viên Demo',
        email: 'employee@demo.com',
        password: '123456',
        role: 'employee'
      })
      console.log('✅ Created demo employee account')
    }

    console.log('🎯 Demo accounts ready:')
    console.log('   Manager: manager@demo.com / 123456')
    console.log('   Employee: employee@demo.com / 123456')
  } catch (error) {
    console.error('❌ Error creating default users:', error)
  }
}

export default createDefaultUsers