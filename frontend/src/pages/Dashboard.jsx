import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import API from '../api/axios'

const Dashboard = () => {
  const { logout } = useAuth()
  const navigate = useNavigate()
  const [user, setUser] = useState(null)
  const [tasks, setTasks] = useState([])
  const [form, setForm] = useState({ title: '', description: '', status: 'pending' })
  const [editingTask, setEditingTask] = useState(null)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    fetchUser()
    fetchTasks()
  }, [])

  const fetchUser = async () => {
    try {
      const res = await API.get('/users/me')
      setUser(res.data)
    } catch {
      handleLogout()
    }
  }

  const fetchTasks = async () => {
    try {
      const res = await API.get('/tasks/')
      setTasks(res.data)
    } catch (err) {
      setError('Failed to load tasks')
    }
  }

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value })
  }

  const showSuccess = (msg) => {
    setSuccess(msg)
    setTimeout(() => setSuccess(''), 3000)
  }

  const showError = (msg) => {
    setError(msg)
    setTimeout(() => setError(''), 3000)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      if (editingTask) {
        await API.put(`/tasks/${editingTask.id}`, form)
        showSuccess('Task updated successfully!')
        setEditingTask(null)
      } else {
        await API.post('/tasks/', form)
        showSuccess('Task created successfully!')
      }
      setForm({ title: '', description: '', status: 'pending' })
      fetchTasks()
    } catch (err) {
      showError(err.response?.data?.detail || 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setForm({ title: task.title, description: task.description || '', status: task.status })
  }

  const handleDelete = async (taskId) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return
    try {
      await API.delete(`/tasks/${taskId}`)
      showSuccess('Task deleted!')
      fetchTasks()
    } catch {
      showError('Failed to delete task')
    }
  }

  const handleCancelEdit = () => {
    setEditingTask(null)
    setForm({ title: '', description: '', status: 'pending' })
  }

  const statusColor = (status) => {
    if (status === 'completed') return '#16a34a'
    if (status === 'in_progress') return '#d97706'
    return '#6b7280'
  }

  return (
    <div style={styles.container}>
      {/* Navbar */}
      <div style={styles.navbar}>
        <h1 style={styles.logo}> PrimeTrade </h1>
        <div style={styles.navRight}>
          {user && <span style={styles.welcome}>👤 {user.username} ({user.role})</span>}
          <button style={styles.logoutBtn} onClick={handleLogout}>Logout</button>
        </div>
      </div>

      <div style={styles.content}>
        {/* Alerts */}
        {error && <div style={styles.error}>{error}</div>}
        {success && <div style={styles.success}>{success}</div>}

        {/* Task Form */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>{editingTask ? '✏️ Edit Task' : '➕ Create New Task'}</h2>
          <form onSubmit={handleSubmit}>
            <input
              style={styles.input}
              type="text"
              name="title"
              placeholder="Task title"
              value={form.title}
              onChange={handleChange}
              required
            />
            <textarea
              style={{ ...styles.input, height: '80px', resize: 'vertical' }}
              name="description"
              placeholder="Description (optional)"
              value={form.description}
              onChange={handleChange}
            />
            <select style={styles.input} name="status" value={form.status} onChange={handleChange}>
              <option value="pending">Pending</option>
              <option value="in_progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button style={styles.button} type="submit" disabled={loading}>
                {loading ? 'Saving...' : editingTask ? 'Update Task' : 'Create Task'}
              </button>
              {editingTask && (
                <button style={styles.cancelBtn} type="button" onClick={handleCancelEdit}>
                  Cancel
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Tasks List */}
        <div style={styles.card}>
          <h2 style={styles.cardTitle}>📋 My Tasks ({tasks.length})</h2>
          {tasks.length === 0 ? (
            <p style={{ color: '#888', textAlign: 'center', padding: '2rem' }}>
              No tasks yet. Create your first task above!
            </p>
          ) : (
            tasks.map((task) => (
              <div key={task.id} style={styles.taskItem}>
                <div style={styles.taskInfo}>
                  <h3 style={styles.taskTitle}>{task.title}</h3>
                  {task.description && <p style={styles.taskDesc}>{task.description}</p>}
                  <span style={{ ...styles.badge, color: statusColor(task.status) }}>
                    ● {task.status.replace('_', ' ')}
                  </span>
                </div>
                <div style={styles.taskActions}>
                  <button style={styles.editBtn} onClick={() => handleEdit(task)}>Edit</button>
                  <button style={styles.deleteBtn} onClick={() => handleDelete(task.id)}>Delete</button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  )
}

const styles = {
  container: { minHeight: '100vh', background: '#f0f2f5' },
  navbar: { background: '#4f46e5', padding: '1rem 2rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  logo: { color: '#fff', fontSize: '1.25rem' },
  navRight: { display: 'flex', alignItems: 'center', gap: '1rem' },
  welcome: { color: '#c7d2fe', fontSize: '0.9rem' },
  logoutBtn: { background: '#fff', color: '#4f46e5', border: 'none', padding: '0.5rem 1rem', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' },
  content: { maxWidth: '700px', margin: '2rem auto', padding: '0 1rem' },
  card: { background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', boxShadow: '0 2px 10px rgba(0,0,0,0.08)' },
  cardTitle: { marginBottom: '1rem', fontSize: '1.1rem' },
  input: { width: '100%', padding: '0.75rem', marginBottom: '0.75rem', borderRadius: '8px', border: '1px solid #ddd', fontSize: '1rem' },
  button: { padding: '0.75rem 1.5rem', background: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer' },
  cancelBtn: { padding: '0.75rem 1.5rem', background: '#e5e7eb', color: '#333', border: 'none', borderRadius: '8px', fontSize: '1rem', cursor: 'pointer' },
  error: { background: '#fee2e2', color: '#dc2626', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
  success: { background: '#dcfce7', color: '#16a34a', padding: '0.75rem', borderRadius: '8px', marginBottom: '1rem' },
  taskItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '1rem', borderRadius: '8px', border: '1px solid #e5e7eb', marginBottom: '0.75rem' },
  taskInfo: { flex: 1 },
  taskTitle: { fontSize: '1rem', marginBottom: '0.25rem' },
  taskDesc: { fontSize: '0.875rem', color: '#6b7280', marginBottom: '0.25rem' },
  badge: { fontSize: '0.8rem', fontWeight: 'bold', textTransform: 'capitalize' },
  taskActions: { display: 'flex', gap: '0.5rem' },
  editBtn: { padding: '0.4rem 0.8rem', background: '#fef3c7', color: '#d97706', border: 'none', borderRadius: '6px', cursor: 'pointer' },
  deleteBtn: { padding: '0.4rem 0.8rem', background: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '6px', cursor: 'pointer' },
}

export default Dashboard