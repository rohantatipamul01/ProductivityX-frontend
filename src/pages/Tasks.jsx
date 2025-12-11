import { useEffect, useState } from 'react'
import api from '../utils/api'
import { toast } from 'react-toastify'
import { format } from 'date-fns'
import './Tasks.css'

const Tasks = () => {
  const [tasks, setTasks] = useState([])
  const [loading, setLoading] = useState(true)
  const [showModal, setShowModal] = useState(false)
  const [editingTask, setEditingTask] = useState(null)
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'other',
    priority: 'medium',
    scheduledDate: format(new Date(), 'yyyy-MM-dd'),
    scheduledTime: '09:00',
    estimatedDuration: 60
  })

  useEffect(() => {
    fetchTasks()
  }, [])

  const fetchTasks = async () => {
    try {
      const response = await api.get('/tasks')
      setTasks(response.data)
    } catch (error) {
      toast.error('Failed to fetch tasks')
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    })
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingTask) {
        await api.put(`/tasks/${editingTask._id}`, formData)
        toast.success('Task updated successfully')
      } else {
        await api.post('/tasks', formData)
        toast.success('Task created successfully')
      }
      setShowModal(false)
      setEditingTask(null)
      resetForm()
      fetchTasks()
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to save task')
    }
  }

  const handleEdit = (task) => {
    setEditingTask(task)
    setFormData({
      title: task.title,
      description: task.description || '',
      category: task.category,
      priority: task.priority,
      scheduledDate: format(new Date(task.scheduledDate), 'yyyy-MM-dd'),
      scheduledTime: task.scheduledTime,
      estimatedDuration: task.estimatedDuration || 60
    })
    setShowModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this task?')) return

    try {
      await api.delete(`/tasks/${id}`)
      toast.success('Task deleted successfully')
      fetchTasks()
    } catch (error) {
      toast.error('Failed to delete task')
    }
  }

  const handleStatusChange = async (task, newStatus) => {
    try {
      const updateData = { status: newStatus }
      if (newStatus === 'completed') {
        updateData.completedAt = new Date().toISOString()
        // Prompt for actual duration if completing
        const actualDuration = prompt('Enter actual duration in minutes:', task.estimatedDuration)
        if (actualDuration) {
          updateData.actualDuration = parseInt(actualDuration)
        }
      }
      await api.put(`/tasks/${task._id}`, updateData)
      toast.success('Task status updated')
      fetchTasks()
    } catch (error) {
      toast.error('Failed to update task status')
    }
  }

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: 'other',
      priority: 'medium',
      scheduledDate: format(new Date(), 'yyyy-MM-dd'),
      scheduledTime: '09:00',
      estimatedDuration: 60
    })
  }

  const getStatusBadgeClass = (status) => {
    const statusMap = {
      'pending': 'badge-warning',
      'in-progress': 'badge-info',
      'completed': 'badge-success',
      'cancelled': 'badge-danger'
    }
    return statusMap[status] || 'badge'
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="tasks-page">
      <div className="page-header">
        <h1>Tasks</h1>
        <button className="btn btn-primary" onClick={() => { resetForm(); setEditingTask(null); setShowModal(true) }}>
          + New Task
        </button>
      </div>

      <div className="tasks-grid">
        {tasks.map((task) => (
          <div key={task._id} className="task-card">
            <div className="task-header">
              <h3>{task.title}</h3>
              <span className={`badge ${getStatusBadgeClass(task.status)}`}>
                {task.status}
              </span>
            </div>
            {task.description && <p className="task-description">{task.description}</p>}
            <div className="task-details">
              <span className="task-detail">
                <strong>Category:</strong> {task.category}
              </span>
              <span className="task-detail">
                <strong>Priority:</strong> {task.priority}
              </span>
              <span className="task-detail">
                <strong>Date:</strong> {format(new Date(task.scheduledDate), 'MMM dd, yyyy')}
              </span>
              <span className="task-detail">
                <strong>Time:</strong> {task.scheduledTime}
              </span>
            </div>
            <div className="task-actions">
              <button
                className="btn btn-outline"
                onClick={() => handleEdit(task)}
              >
                Edit
              </button>
              {task.status !== 'completed' && (
                <button
                  className="btn btn-success"
                  onClick={() => handleStatusChange(task, task.status === 'pending' ? 'in-progress' : 'completed')}
                >
                  {task.status === 'pending' ? 'Start' : 'Complete'}
                </button>
              )}
              <button
                className="btn btn-danger"
                onClick={() => handleDelete(task._id)}
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {tasks.length === 0 && (
        <div className="card">
          <p>No tasks found. Create your first task to get started!</p>
        </div>
      )}

      {showModal && (
        <div className="modal-overlay" onClick={() => { setShowModal(false); setEditingTask(null); resetForm() }}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <h2>{editingTask ? 'Edit Task' : 'Create New Task'}</h2>
            <form onSubmit={handleSubmit}>
              <div className="form-group">
                <label className="form-label">Title *</label>
                <input
                  type="text"
                  name="title"
                  className="form-input"
                  value={formData.title}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="form-group">
                <label className="form-label">Description</label>
                <textarea
                  name="description"
                  className="form-input"
                  rows="3"
                  value={formData.description}
                  onChange={handleChange}
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select
                    name="category"
                    className="form-select"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="work">Work</option>
                    <option value="personal">Personal</option>
                    <option value="health">Health</option>
                    <option value="learning">Learning</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Priority</label>
                  <select
                    name="priority"
                    className="form-select"
                    value={formData.priority}
                    onChange={handleChange}
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Scheduled Date *</label>
                  <input
                    type="date"
                    name="scheduledDate"
                    className="form-input"
                    value={formData.scheduledDate}
                    onChange={handleChange}
                    required
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Scheduled Time *</label>
                  <input
                    type="time"
                    name="scheduledTime"
                    className="form-input"
                    value={formData.scheduledTime}
                    onChange={handleChange}
                    required
                  />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">Estimated Duration (minutes)</label>
                <input
                  type="number"
                  name="estimatedDuration"
                  className="form-input"
                  value={formData.estimatedDuration}
                  onChange={handleChange}
                  min="1"
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-outline" onClick={() => { setShowModal(false); setEditingTask(null); resetForm() }}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  {editingTask ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  )
}

export default Tasks

