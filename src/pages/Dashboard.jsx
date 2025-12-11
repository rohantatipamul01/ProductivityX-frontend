import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import api from '../utils/api'
import { format } from 'date-fns'
import './Dashboard.css'

const Dashboard = () => {
  const [stats, setStats] = useState(null)
  const [recentTasks, setRecentTasks] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchDashboardData()
  }, [])

  const fetchDashboardData = async () => {
    try {
      const [statsRes, tasksRes, productivityRes] = await Promise.all([
        api.get('/productivity/stats?days=7'),
        api.get('/tasks?status=completed&limit=5'),
        api.get('/productivity/current')
      ])

      setStats(statsRes.data)
      setRecentTasks(tasksRes.data.slice(0, 5))
    } catch (error) {
      console.error('Error fetching dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="dashboard">
      <h1>Dashboard</h1>
      <div className="stats-grid">
        <div className="stat-card">
          <h3>Tasks Completed (7 days)</h3>
          <p className="stat-value">{stats?.totalTasksCompleted || 0}</p>
        </div>
        <div className="stat-card">
          <h3>Average Productivity</h3>
          <p className="stat-value">{stats?.averageProductivityScore?.toFixed(1) || 0}%</p>
        </div>
        <div className="stat-card">
          <h3>Total Work Time</h3>
          <p className="stat-value">
            {stats?.totalWorkTime ? `${Math.round(stats.totalWorkTime / 60)}h ${stats.totalWorkTime % 60}m` : '0h 0m'}
          </p>
        </div>
        <div className="stat-card">
          <h3>Average Tasks/Day</h3>
          <p className="stat-value">{stats?.averageTasksPerDay?.toFixed(1) || 0}</p>
        </div>
      </div>

      <div className="dashboard-content">
        <div className="card">
          <h2>Recent Completed Tasks</h2>
          {recentTasks.length > 0 ? (
            <ul className="task-list">
              {recentTasks.map((task) => (
                <li key={task._id} className="task-item">
                  <div>
                    <strong>{task.title}</strong>
                    <span className="task-meta">
                      {format(new Date(task.completedAt), 'MMM dd, yyyy')}
                    </span>
                  </div>
                  <span className={`badge badge-${task.category}`}>
                    {task.category}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p>No completed tasks yet. <Link to="/tasks">Create your first task</Link></p>
          )}
        </div>

        <div className="card">
          <h2>Quick Actions</h2>
          <div className="quick-actions">
            <Link to="/tasks" className="btn btn-primary">View All Tasks</Link>
            <Link to="/schedule" className="btn btn-primary">Schedule Task</Link>
            <Link to="/analytics" className="btn btn-secondary">View Analytics</Link>
            <Link to="/reports" className="btn btn-secondary">Generate Report</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard

