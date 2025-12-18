import React, { useState, useEffect } from 'react'
import axios from 'axios'
import './App.css'

// Use proxy in development, absolute URL in production
const API_URL = import.meta.env.DEV ? '/api' : 'http://localhost:5000/api'

function App() {
  const [businesses, setBusinesses] = useState([])
  const [upcomingContacts, setUpcomingContacts] = useState([])
  const [reminders, setReminders] = useState([])
  const [showForm, setShowForm] = useState(false)
  const [editingBusiness, setEditingBusiness] = useState(null)
  const [voiceEnabled, setVoiceEnabled] = useState(false)
  const [formData, setFormData] = useState({
    business_name: '',
    location: '',
    contact_info_name: '',
    contact_info_number: '',
    contact_info_mail: '',
    contact_info_web: '',
    owner_contact_name: '',
    status: 'Not Started',
    notes: '',
    contact_date: '',
    future_contact_date: '',
    reminder_date: '',
    reminder_notes: ''
  })

  useEffect(() => {
    fetchBusinesses()
    fetchUpcomingContacts()
    fetchReminders()
    // Check for notifications every minute
    const interval = setInterval(() => {
      fetchUpcomingContacts()
      fetchReminders()
    }, 60000) // 60 seconds
    
    return () => clearInterval(interval)
  }, [])

  const fetchBusinesses = async () => {
    try {
      const response = await axios.get(`${API_URL}/businesses`)
      setBusinesses(response.data)
    } catch (error) {
      console.error('Error fetching businesses:', error)
      if (error.code === 'ECONNREFUSED') {
        alert('Cannot connect to server. Please make sure the backend server is running on port 5000.')
      }
    }
  }

  const fetchUpcomingContacts = async () => {
    try {
      const response = await axios.get(`${API_URL}/businesses/notifications/upcoming`)
      const contacts = response.data
      setUpcomingContacts(contacts)
      
      // Request browser notification permission and show notifications
      if (contacts.length > 0 && 'Notification' in window && Notification.permission === 'granted') {
        contacts.forEach(business => {
          const days = getDaysUntilContact(business.future_contact_date)
          if (days !== null && days <= 1) {
            const businessName = business.business_name || 'Unnamed Business'
            const message = days === 0 
              ? `Contact ${businessName} TODAY!`
              : `Contact ${businessName} TOMORROW`
            
            new Notification('Upcoming Contact', {
              body: message,
              icon: '/favicon.ico',
              tag: `contact-${business.id}` // Prevent duplicate notifications
            })
          }
        })
      }
    } catch (error) {
      console.error('Error fetching upcoming contacts:', error)
    }
  }

  const fetchReminders = async () => {
    try {
      const response = await axios.get(`${API_URL}/businesses/reminders/today`)
      const newReminders = response.data
      
      // Check if there are new reminders to announce
      if (newReminders.length > 0 && voiceEnabled) {
        newReminders.forEach(business => {
          const message = `Reminder: ${business.business_name || 'Business'} - ${business.reminder_notes || 'No notes'}`
          speakReminder(message)
        })
      }
      
      setReminders(newReminders)
    } catch (error) {
      console.error('Error fetching reminders:', error)
    }
  }

  const speakReminder = (text) => {
    if ('speechSynthesis' in window && voiceEnabled) {
      const utterance = new SpeechSynthesisUtterance(text)
      utterance.rate = 0.9
      utterance.pitch = 1
      utterance.volume = 1
      speechSynthesis.speak(utterance)
    }
  }

  const getDaysUntilContact = (dateStr) => {
    if (!dateStr) return null
    const today = new Date()
    today.setHours(0, 0, 0, 0)
    const contactDate = new Date(dateStr)
    contactDate.setHours(0, 0, 0, 0)
    const diffTime = contactDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  const formatNotificationMessage = (business) => {
    const days = getDaysUntilContact(business.future_contact_date)
    const businessName = business.business_name || 'Unnamed Business'
    
    if (days === 0) {
      return `Contact ${businessName} TODAY!`
    } else if (days === 1) {
      return `Contact ${businessName} TOMORROW`
    } else {
      return `Contact ${businessName} in ${days} days`
    }
  }

  const handleInputChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    try {
      if (editingBusiness) {
        await axios.put(`${API_URL}/businesses/${editingBusiness.id}`, formData)
      } else {
        await axios.post(`${API_URL}/businesses`, formData)
      }
      fetchBusinesses()
      fetchUpcomingContacts()
      fetchReminders()
      resetForm()
    } catch (error) {
      console.error('Error saving business:', error)
      const errorMessage = error.response?.data?.error || error.message || 'Unknown error occurred'
      alert(`Error saving business: ${errorMessage}`)
    }
  }

  const handleEdit = (business) => {
    setEditingBusiness(business)
    setFormData({
      business_name: business.business_name || '',
      location: business.location || '',
      contact_info_name: business.contact_info_name || '',
      contact_info_number: business.contact_info_number || '',
      contact_info_mail: business.contact_info_mail || '',
      contact_info_web: business.contact_info_web || '',
      owner_contact_name: business.owner_contact_name || '',
      status: business.status || 'Not Started',
      notes: business.notes || '',
      contact_date: business.contact_date || '',
      future_contact_date: business.future_contact_date || '',
      reminder_date: business.reminder_date || '',
      reminder_notes: business.reminder_notes || ''
    })
    setShowForm(true)
  }

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this business?')) {
      try {
        await axios.delete(`${API_URL}/businesses/${id}`)
        fetchBusinesses()
      } catch (error) {
        console.error('Error deleting business:', error)
        alert('Error deleting business. Please try again.')
      }
    }
  }

  const resetForm = () => {
    setFormData({
      business_name: '',
      location: '',
      contact_info_name: '',
      contact_info_number: '',
      contact_info_mail: '',
      contact_info_web: '',
      owner_contact_name: '',
      status: 'Not Started',
      notes: '',
      contact_date: '',
      future_contact_date: '',
      reminder_date: '',
      reminder_notes: ''
    })
    setEditingBusiness(null)
    setShowForm(false)
  }

  return (
    <div className="app">
      <header className="header">
        <h1>FunFinder CMS</h1>
        <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
          {showForm ? 'Cancel' : '+ Add Business'}
        </button>
      </header>

      {reminders.length > 0 && (
        <div className="notifications-container reminders-container">
          <div className="notifications-header">
            <h2>🔔 Reminders Today</h2>
            <span className="notification-count reminder-count">{reminders.length}</span>
          </div>
          <div className="notifications-list">
            {reminders.map(business => (
              <div key={business.id} className="notification-item notification-reminder">
                <div className="notification-content">
                  <strong>🔔 {business.business_name || 'Unnamed Business'}</strong>
                  <div className="notification-details">
                    {business.reminder_notes && <span>📝 {business.reminder_notes}</span>}
                    {business.location && <span>📍 {business.location}</span>}
                    <span>📅 {business.reminder_date}</span>
                  </div>
                </div>
                <button 
                  className="btn btn-small"
                  onClick={() => handleEdit(business)}
                >
                  View
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {upcomingContacts.length > 0 && (
        <div className="notifications-container">
          <div className="notifications-header">
            <h2>📅 Upcoming Contact Dates</h2>
            <span className="notification-count">{upcomingContacts.length}</span>
          </div>
          <div className="notifications-list">
            {upcomingContacts.map(business => {
              const days = getDaysUntilContact(business.future_contact_date)
              const isToday = days === 0
              const isTomorrow = days === 1
              
              return (
                <div 
                  key={business.id} 
                  className={`notification-item ${isToday ? 'notification-urgent' : isTomorrow ? 'notification-warning' : ''}`}
                >
                  <div className="notification-content">
                    <strong>{formatNotificationMessage(business)}</strong>
                    <div className="notification-details">
                      {business.location && <span>📍 {business.location}</span>}
                      {business.contact_info_name && <span>👤 {business.contact_info_name}</span>}
                      <span>📅 {business.future_contact_date}</span>
                    </div>
                  </div>
                  <button 
                    className="btn btn-small"
                    onClick={() => handleEdit(business)}
                  >
                    View
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {showForm && (
        <div className="form-container">
          <form onSubmit={handleSubmit} className="business-form">
            <h2>{editingBusiness ? 'Edit Business' : 'Add New Business'}</h2>
            
            <div className="form-row">
              <div className="form-group">
                <label>Business Name</label>
                <input
                  type="text"
                  name="business_name"
                  value={formData.business_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Contact Information</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Contact Name</label>
                  <input
                    type="text"
                    name="contact_info_name"
                    value={formData.contact_info_name}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Contact Number</label>
                  <input
                    type="tel"
                    name="contact_info_number"
                    value={formData.contact_info_number}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>Contact Email</label>
                  <input
                    type="email"
                    name="contact_info_mail"
                    value={formData.contact_info_mail}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Website</label>
                  <input
                    type="url"
                    name="contact_info_web"
                    value={formData.contact_info_web}
                    onChange={handleInputChange}
                  />
                </div>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Owner Contact Name</label>
                <input
                  type="text"
                  name="owner_contact_name"
                  value={formData.owner_contact_name}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Complete">Complete</option>
                  <option value="active">Active</option>
                  <option value="inactive">Inactive</option>
                  <option value="pending">Pending</option>
                </select>
              </div>
            </div>

            <div className="form-row">
              <div className="form-group">
                <label>Contact Date</label>
                <input
                  type="date"
                  name="contact_date"
                  value={formData.contact_date}
                  onChange={handleInputChange}
                />
              </div>
              <div className="form-group">
                <label>Future Contact Date</label>
                <input
                  type="date"
                  name="future_contact_date"
                  value={formData.future_contact_date}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="form-section">
              <h3>Reminder</h3>
              <div className="form-row">
                <div className="form-group">
                  <label>Reminder Date</label>
                  <input
                    type="date"
                    name="reminder_date"
                    value={formData.reminder_date}
                    onChange={handleInputChange}
                  />
                </div>
                <div className="form-group">
                  <label>Reminder Notes</label>
                  <input
                    type="text"
                    name="reminder_notes"
                    value={formData.reminder_notes}
                    onChange={handleInputChange}
                    placeholder="What to remind about..."
                  />
                </div>
              </div>
            </div>

            <div className="form-group">
              <label>Notes</label>
              <textarea
                name="notes"
                value={formData.notes}
                onChange={handleInputChange}
                rows="4"
              />
            </div>

            <div className="form-actions">
              <button type="submit" className="btn btn-primary">
                {editingBusiness ? 'Update' : 'Create'} Business
              </button>
              <button type="button" className="btn btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="businesses-container">
        {businesses.length === 0 ? (
          <div className="empty-state">
            <p>No businesses found. Add your first business to get started!</p>
          </div>
        ) : (
          <div className="businesses-grid">
            {businesses.map(business => (
              <div key={business.id} className="business-card">
                <div className="business-header">
                  <h3>{business.business_name || 'Unnamed Business'}</h3>
                  <span className={`status-badge status-${business.status}`}>
                    {business.status}
                  </span>
                </div>
                
                <div className="business-details">
                  {business.location && (
                    <div className="detail-item">
                      <strong>Location:</strong> {business.location}
                    </div>
                  )}
                  {business.contact_info_name && (
                    <div className="detail-item">
                      <strong>Contact:</strong> {business.contact_info_name}
                    </div>
                  )}
                  {business.contact_info_number && (
                    <div className="detail-item">
                      <strong>Phone:</strong> {business.contact_info_number}
                    </div>
                  )}
                  {business.contact_info_mail && (
                    <div className="detail-item">
                      <strong>Email:</strong> {business.contact_info_mail}
                    </div>
                  )}
                  {business.contact_info_web && (
                    <div className="detail-item">
                      <strong>Website:</strong>{' '}
                      <a href={business.contact_info_web} target="_blank" rel="noopener noreferrer">
                        {business.contact_info_web}
                      </a>
                    </div>
                  )}
                  {business.owner_contact_name && (
                    <div className="detail-item">
                      <strong>Owner:</strong> {business.owner_contact_name}
                    </div>
                  )}
                  {business.contact_date && (
                    <div className="detail-item">
                      <strong>Contact Date:</strong> {business.contact_date}
                    </div>
                  )}
                  {business.future_contact_date && (
                    <div className="detail-item">
                      <strong>Future Contact Date:</strong> {business.future_contact_date}
                      {(() => {
                        const days = getDaysUntilContact(business.future_contact_date)
                        if (days !== null && days >= 0 && days <= 7) {
                          return (
                            <span className={`contact-badge ${days === 0 ? 'badge-urgent' : days === 1 ? 'badge-warning' : 'badge-info'}`}>
                              {days === 0 ? 'Today!' : days === 1 ? 'Tomorrow' : `${days} days`}
                            </span>
                          )
                        }
                        return null
                      })()}
                    </div>
                  )}
                  {business.reminder_date && (
                    <div className="detail-item">
                      <strong>Reminder Date:</strong> {business.reminder_date}
                      {business.reminder_notes && (
                        <span className="reminder-badge">📝 {business.reminder_notes}</span>
                      )}
                    </div>
                  )}
                  {business.notes && (
                    <div className="detail-item notes">
                      <strong>Notes:</strong> {business.notes}
                    </div>
                  )}
                </div>

                <div className="business-actions">
                  <button
                    className="btn btn-edit"
                    onClick={() => handleEdit(business)}
                  >
                    Edit
                  </button>
                  <button
                    className="btn btn-delete"
                    onClick={() => handleDelete(business.id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

export default App

