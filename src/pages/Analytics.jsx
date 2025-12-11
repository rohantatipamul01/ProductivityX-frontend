import { useEffect, useState } from 'react'
import api from '../utils/api'
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'
import './Analytics.css'

const Analytics = () => {
  const [analyticsData, setAnalyticsData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })

  useEffect(() => {
    fetchAnalytics()
  }, [dateRange])

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/analytics/dashboard', {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }
      })
      setAnalyticsData(response.data)
    } catch (error) {
      console.error('Error fetching analytics:', error)
    } finally {
      setLoading(false)
    }
  }

  const handleDateChange = (e) => {
    setDateRange({
      ...dateRange,
      [e.target.name]: e.target.value
    })
  }

  const exportData = async (format) => {
    try {
      const response = await api.get('/analytics/export', {
        params: {
          format,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        },
        responseType: format === 'csv' ? 'blob' : 'json'
      })

      if (format === 'csv') {
        const url = window.URL.createObjectURL(new Blob([response.data]))
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `productivity_export_${new Date().toISOString().split('T')[0]}.csv`)
        document.body.appendChild(link)
        link.click()
        link.remove()
      } else {
        const dataStr = JSON.stringify(response.data, null, 2)
        const dataBlob = new Blob([dataStr], { type: 'application/json' })
        const url = window.URL.createObjectURL(dataBlob)
        const link = document.createElement('a')
        link.href = url
        link.setAttribute('download', `productivity_export_${new Date().toISOString().split('T')[0]}.json`)
        document.body.appendChild(link)
        link.click()
        link.remove()
      }
    } catch (error) {
      console.error('Error exporting data:', error)
    }
  }

  const COLORS = ['#6366f1', '#8b5cf6', '#10b981', '#f59e0b', '#ef4444']

  if (loading) {
    return (
      <div className="loading">
        <div className="spinner"></div>
      </div>
    )
  }

  if (!analyticsData) {
    return <div className="card">No analytics data available</div>
  }

  // Prepare data for charts
  const categoryData = Object.entries(analyticsData.taskBreakdown.byCategory).map(([name, value]) => ({
    name: name.charAt(0).toUpperCase() + name.slice(1),
    value
  }))

  const statusData = Object.entries(analyticsData.taskBreakdown.byStatus).map(([name, value]) => ({
    name: name === 'inProgress' ? 'In Progress' : name.charAt(0).toUpperCase() + name.slice(1),
    value
  }))

  return (
    <div className="analytics-page">
      <div className="analytics-header">
        <h1>Productivity Analytics</h1>
        <div className="date-range-selector">
          <input
            type="date"
            name="startDate"
            value={dateRange.startDate}
            onChange={handleDateChange}
            className="form-input"
          />
          <span>to</span>
          <input
            type="date"
            name="endDate"
            value={dateRange.endDate}
            onChange={handleDateChange}
            className="form-input"
          />
          <div className="export-buttons">
            <button className="btn btn-outline" onClick={() => exportData('json')}>
              Export JSON
            </button>
            <button className="btn btn-outline" onClick={() => exportData('csv')}>
              Export CSV
            </button>
          </div>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="analytics-summary">
        <div className="summary-card">
          <h3>Overall Productivity Score</h3>
          <p className="summary-value">{analyticsData.summary.overallProductivityScore.toFixed(1)}%</p>
        </div>
        <div className="summary-card">
          <h3>Total Tasks Completed</h3>
          <p className="summary-value">{analyticsData.summary.totalTasksCompleted}</p>
        </div>
        <div className="summary-card">
          <h3>Total Work Time</h3>
          <p className="summary-value">
            {Math.round(analyticsData.timeAnalysis.totalWorkTime / 60)}h {analyticsData.timeAnalysis.totalWorkTime % 60}m
          </p>
        </div>
        <div className="summary-card">
          <h3>Average Work Time/Day</h3>
          <p className="summary-value">
            {Math.round(analyticsData.timeAnalysis.averageWorkTimePerDay / 60)}h {Math.round(analyticsData.timeAnalysis.averageWorkTimePerDay % 60)}m
          </p>
        </div>
      </div>

      {/* Charts */}
      <div className="charts-grid">
        <div className="card">
          <h2>Productivity Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.trends.productivityTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="score" stroke="#6366f1" strokeWidth={2} name="Productivity Score" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Task Completion Trend</h2>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={analyticsData.trends.completionTrend}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="date" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Line type="monotone" dataKey="completed" stroke="#10b981" strokeWidth={2} name="Completed" />
              <Line type="monotone" dataKey="planned" stroke="#6366f1" strokeWidth={2} name="Planned" />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Tasks by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Tasks by Status</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={statusData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="value" fill="#6366f1" />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="card">
          <h2>Time by Category</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={Object.entries(analyticsData.categoryTimeBreakdown).map(([name, value]) => ({
              name: name.charAt(0).toUpperCase() + name.slice(1),
              value: Math.round(value / 60)
            }))}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip formatter={(value) => `${value} hours`} />
              <Bar dataKey="value" fill="#8b5cf6" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Power BI Integration Section */}
      <div className="card">
        <h2>Power BI Dashboard Integration</h2>
        <p>To integrate with Power BI, export your data using the buttons above and import it into Power BI Desktop.</p>
        <p>Alternatively, you can use the Power BI REST API to embed dashboards here.</p>
        <div id="powerbi-container" style={{ minHeight: '400px', marginTop: '1rem' }}>
          {/* Power BI embed container - requires Power BI embed URL and access token */}
          <p style={{ color: '#6b7280', fontStyle: 'italic' }}>
            Power BI dashboard will be embedded here. Configure your Power BI embed URL and access token in the environment variables.
          </p>
        </div>
      </div>
    </div>
  )
}

export default Analytics

