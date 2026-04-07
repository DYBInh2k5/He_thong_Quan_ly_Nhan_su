# Hệ thống Quản lý Nhân sự

Một hệ thống quản lý nhân sự hiện đại với giao diện đẹp, được xây dựng bằng React + Node.js + PostgreSQL.

## ✨ Tính năng chính

### Cho Quản lý (Manager):
- 📊 Dashboard tổng quan với thống kê tiến độ
- 👥 Quản lý nhân viên (thêm, sửa, vô hiệu hóa)
- 📋 Tạo và phân công công việc cho nhân viên
- ⏰ Đặt deadline và độ ưu tiên cho công việc
- 📎 Yêu cầu gửi file cho các công việc cụ thể
- 🔔 Nhận thông báo real-time khi nhân viên hoàn thành công việc
- 📈 Xem thống kê hiệu suất của từng nhân viên

### Cho Nhân viên (Employee):
- 📱 Xem danh sách công việc được giao
- ✅ Đánh dấu hoàn thành công việc
- 📎 Gửi file cho các công việc yêu cầu
- ⚠️ **Hạn chế quan trọng**: Không thể gửi file sau deadline
- 🚫 Tài khoản bị khóa nếu không hoàn thành công việc đúng hạn
- 📊 Xem tiến độ công việc cá nhân

## 🛠️ Công nghệ sử dụng

### Frontend:
- **React 18** - UI framework
- **Tailwind CSS** - Styling với theme tối hiện đại
- **React Router** - Navigation
- **React Query** - State management và API calls
- **Axios** - HTTP client
- **Vite** - Build tool

### Backend:
- **Node.js + Express** - Server framework
- **PostgreSQL** - Database
- **Sequelize** - ORM
- **JWT** - Authentication
- **Socket.io** - Real-time notifications
- **Multer** - File upload handling
- **bcryptjs** - Password hashing

## 🚀 Cài đặt và chạy

### 1. Cài đặt dependencies

```bash
# Root project
npm install

# Client
cd client && npm install

# Server
cd ../server && npm install
```

### 2. Cấu hình Database

Tạo database PostgreSQL:
```sql
CREATE DATABASE hr_management;
```

Tạo file `.env` trong thư mục `server`:
```bash
cp server/.env.example server/.env
```

Cập nhật thông tin database trong `server/.env`:
```env
DB_HOST=localhost
DB_PORT=5432
DB_NAME=hr_management
DB_USER=postgres
DB_PASSWORD=your_password
JWT_SECRET=your-super-secret-jwt-key
```

### 3. Chạy ứng dụng

```bash
# Chạy cả client và server
npm run dev

# Hoặc chạy riêng lẻ:
# Server (port 5000)
npm run server

# Client (port 5173)
npm run client
```

## 👤 Tài khoản demo

Hệ thống tự động tạo 2 tài khoản demo:

**Quản lý:**
- Email: `manager@demo.com`
- Password: `123456`

**Nhân viên:**
- Email: `employee@demo.com`
- Password: `123456`

## 📱 Giao diện

Hệ thống có giao diện mobile-first với:
- 🌙 Dark theme hiện đại
- 📱 Responsive design
- 🎨 Material Design icons
- ✨ Smooth animations
- 🔄 Real-time updates

## 🔧 API Endpoints

### Authentication
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/me` - Lấy thông tin user hiện tại
- `POST /api/auth/logout` - Đăng xuất

### Tasks
- `GET /api/tasks` - Lấy danh sách công việc
- `POST /api/tasks` - Tạo công việc mới (Manager only)
- `PATCH /api/tasks/:id/status` - Cập nhật trạng thái công việc
- `POST /api/tasks/:id/submit-file` - Gửi file cho công việc
- `GET /api/tasks/stats` - Thống kê công việc

### Users
- `GET /api/users` - Lấy danh sách nhân viên (Manager only)
- `POST /api/auth/register` - Tạo nhân viên mới (Manager only)
- `PATCH /api/users/:id/status` - Cập nhật trạng thái nhân viên

## 🔒 Bảo mật

- JWT authentication
- Role-based access control (RBAC)
- Password hashing với bcrypt
- File upload validation
- SQL injection protection với Sequelize ORM

## 📋 Quy tắc nghiệp vụ

1. **Deadline Management**: Nhân viên không thể gửi file sau deadline
2. **Account Locking**: Tài khoản bị khóa nếu không hoàn thành công việc đúng hạn
3. **File Requirements**: Một số công việc bắt buộc phải gửi file
4. **Real-time Notifications**: Thông báo ngay lập tức khi có cập nhật
5. **Role Permissions**: Chỉ Manager mới có thể tạo công việc và quản lý nhân viên

## 🚀 Deployment

### Production Build
```bash
# Build client
cd client && npm run build

# Start server
cd ../server && npm start
```

### Environment Variables
Đảm bảo set các biến môi trường production:
- `NODE_ENV=production`
- `DB_HOST`, `DB_USER`, `DB_PASSWORD`
- `JWT_SECRET`
- `CLIENT_URL`

## 📞 Hỗ trợ

Nếu gặp vấn đề, hãy kiểm tra:
1. PostgreSQL đã chạy chưa
2. Database đã tạo chưa
3. File `.env` đã cấu hình đúng chưa
4. Port 5000 và 5173 có bị chiếm không

---

**Lưu ý**: Đây là phiên bản demo. Trong production cần thêm các tính năng bảo mật và tối ưu hóa khác.