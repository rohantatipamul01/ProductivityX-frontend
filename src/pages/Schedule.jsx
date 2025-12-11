import { useEffect, useState } from 'react'
import api from '../utils/api'
import { format, startOfWeek, endOfWeek, eachDayOfInterval, isSameDay } from 'date-fns'
import './Schedule.css'

const Schedule = () => {
  const [tasks, setTasks] = useState([])
  const [currentWeek, setCurrentWeek] = useState(new Date())
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchScheduleTasks()
  }, [currentWeek])

  const fetchScheduleTasks = async () => {
    try {
      const weekStart = startOfWeek(currentWeek, { weekStartsOn: 1 })
      const weekEnd = endOfWeek(currentWeek, { weekStartsOn: 1 })
      
      const response = await api.get('/tasks', {
        params: {
          startDate: format(weekStart, 'yyyy-MM-dd'),
          endDate: format(weekEnd, 'yyyy-MM-dd')
        }
      })
      setTasks(response.data)
    } catch (error) {
      console.error('Error fetching schedule:', error)
    } finally {
      setLoading(false)
    }
  }

  const weekDays = eachDayOfInterval({
    start: startOfWeek(currentWeek, { weekStartsOn: 1 }),
    end: endOfWeek(currentWeek, { weekStartsOn: 1 })
  })

  const getTasksForDay = (day) => {
    return tasks.filter(task => 
      isSameDay(new Date(task.scheduledDate), day)
    ).sort((a, b) => a.scheduledTime.localeCompare(b.scheduledTime))
  }

  const navigateWeek = (direction) => {
    setCurrentWeek(new Date(currentWeek.setDate(currentWeek.getDate() + (direction * 7))))
  }

  const getStatusColor = (status) => {
    const colors = {
      'pending': '#f59e0b',
      'in-progress': '#3b82f6',
      'completed': '#10b981',
      'cancelled': '#ef4444'
    }
    return colors[status] || '#6b7280'
  }

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  return (
    <div className="schedule-page">
      <div className="schedule-header">
        <h1>Schedule</h1>
        <div className="week-navigation">
          <button className="btn btn-outline" onClick={() => navigateWeek(-1)}>
            ← Previous Week
          </button>
          <span className="week-display">
            {format(startOfWeek(currentWeek, { weekStartsOn: 1 }), 'MMM dd')} - {format(endOfWeek(currentWeek, { weekStartsOn: 1 }), 'MMM dd, yyyy')}
          </span>
          <button className="btn btn-outline" onClick={() => navigateWeek(1)}>
            Next Week →
          </button>
          <button className="btn btn-outline" onClick={() => setCurrentWeek(new Date())}>
            Today
          </button>
        </div>
      </div>

      <div className="schedule-grid">
        {weekDays.map((day, index) => {
          const dayTasks = getTasksForDay(day)
          const isToday = isSameDay(day, new Date())
          
          return (
            <div key={index} className={`schedule-day ${isToday ? 'today' : ''}`}>
              <div className="day-header">
                <h3>{format(day, 'EEE')}</h3>
                <p className="day-date">{format(day, 'MMM dd')}</p>
              </div>
              <div className="day-tasks">
                {dayTasks.length > 0 ? (
                  dayTasks.map(task => (
                    <div
                      key={task._id}
                      className="schedule-task"
                      style={{ borderLeftColor: getStatusColor(task.status) }}
                    >
                      <div className="schedule-task-time">{task.scheduledTime}</div>
                      <div className="schedule-task-title">{task.title}</div>
                      <div className="schedule-task-meta">
                        <span className="badge badge-primary">{task.category}</span>
                        <span className="badge" style={{ backgroundColor: getStatusColor(task.status), color: 'white' }}>
                          {task.status}
                        </span>
                      </div>
                    </div>
                  ))
                ) : (
                  <p className="no-tasks">No tasks scheduled</p>
                )}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

export default Schedule

