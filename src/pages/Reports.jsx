import { useState } from 'react'
import api from '../utils/api'
import { toast } from 'react-toastify'
import './Reports.css'

const Reports = () => {
  const [dateRange, setDateRange] = useState({
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    endDate: new Date().toISOString().split('T')[0]
  })
  const [summary, setSummary] = useState(null)
  const [loading, setLoading] = useState(false)
  const [generating, setGenerating] = useState(false)

  const handleDateChange = (e) => {
    setDateRange({
      ...dateRange,
      [e.target.name]: e.target.value
    })
  }

  const fetchSummary = async () => {
    setLoading(true)
    try {
      const response = await api.get('/reports/summary', {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        }
      })
      setSummary(response.data)
    } catch (error) {
      toast.error('Failed to fetch report summary')
    } finally {
      setLoading(false)
    }
  }

  const generatePDF = async () => {
    setGenerating(true)
    try {
      const response = await api.get('/reports/pdf', {
        params: {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate
        },
        responseType: 'blob'
      })

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `ProductivityX_Report_${new Date().toISOString().split('T')[0]}.pdf`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      toast.success('PDF report generated and downloaded successfully!')
    } catch (error) {
      toast.error('Failed to generate PDF report')
      console.error('Error generating PDF:', error)
    } finally {
      setGenerating(false)
    }
  }

  return (
    <div className="reports-page">
      <h1>Generate Productivity Report</h1>

      <div className="card">
        <h2>Report Configuration</h2>
        <div className="form-row">
          <div className="form-group">
            <label className="form-label">Start Date</label>
            <input
              type="date"
              name="startDate"
              value={dateRange.startDate}
              onChange={handleDateChange}
              className="form-input"
            />
          </div>
          <div className="form-group">
            <label className="form-label">End Date</label>
            <input
              type="date"
              name="endDate"
              value={dateRange.endDate}
              onChange={handleDateChange}
              className="form-input"
            />
          </div>
        </div>
        <div className="report-actions">
          <button className="btn btn-primary" onClick={fetchSummary} disabled={loading}>
            {loading ? 'Loading...' : 'Preview Summary'}
          </button>
          <button className="btn btn-success" onClick={generatePDF} disabled={generating}>
            {generating ? 'Generating PDF...' : 'Generate & Download PDF'}
          </button>
        </div>
      </div>

      {summary && (
        <div className="card">
          <h2>Report Summary Preview</h2>
          <div className="summary-grid">
            <div className="summary-item">
              <strong>Date Range:</strong>
              <span>{new Date(summary.dateRange.start + 'T00:00:00').toLocaleDateString()} - {new Date(summary.dateRange.end + 'T00:00:00').toLocaleDateString()}</span>
            </div>
            <div className="summary-item">
              <strong>Total Tasks Planned:</strong>
              <span>{summary.totalTasksPlanned}</span>
            </div>
            <div className="summary-item">
              <strong>Total Tasks Completed:</strong>
              <span>{summary.totalTasksCompleted}</span>
            </div>
            <div className="summary-item">
              <strong>Completion Rate:</strong>
              <span>{summary.completionRate.toFixed(1)}%</span>
            </div>
            <div className="summary-item">
              <strong>Total Work Time:</strong>
              <span>{Math.round(summary.totalWorkTime / 60)}h {summary.totalWorkTime % 60}m</span>
            </div>
            <div className="summary-item">
              <strong>Average Productivity Score:</strong>
              <span>{summary.averageProductivityScore.toFixed(1)}%</span>
            </div>
          </div>

          <div className="summary-section">
            <h3>Tasks by Category</h3>
            <div className="category-list">
              {Object.entries(summary.categoryBreakdown).map(([category, count]) => (
                <div key={category} className="category-item">
                  <span className="category-name">{category.charAt(0).toUpperCase() + category.slice(1)}</span>
                  <span className="category-count">{count} tasks</span>
                </div>
              ))}
            </div>
          </div>

          <div className="summary-section">
            <h3>Tasks by Status</h3>
            <div className="status-list">
              {Object.entries(summary.statusBreakdown).map(([status, count]) => (
                <div key={status} className="status-item">
                  <span className="status-name">{status === 'inProgress' ? 'In Progress' : status.charAt(0).toUpperCase() + status.slice(1)}</span>
                  <span className="status-count">{count} tasks</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      <div className="card">
        <h2>Report Features</h2>
        <ul className="features-list">
          <li>✓ Comprehensive productivity statistics</li>
          <li>✓ Daily productivity breakdown</li>
          <li>✓ Task category and status analysis</li>
          <li>✓ Time tracking and work hours summary</li>
          <li>✓ Professional PDF format</li>
          <li>✓ Downloadable for offline viewing</li>
        </ul>
      </div>
    </div>
  )
}

export default Reports

