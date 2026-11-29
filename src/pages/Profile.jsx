import { useState } from 'react'

function Profile() {

  const [profile, setProfile] = useState(() => {
    const savedProfile = localStorage.getItem('paisaura_profile')

    return savedProfile
      ? JSON.parse(savedProfile)
      : {
          name: '',
          email: '',
          phone: '',
          about: ''
        }
  })

  const [isEditing, setIsEditing] = useState(false)
  const [message, setMessage] = useState('')

  const handleChange = (e) => {
    setProfile({
      ...profile,
      [e.target.name]: e.target.value
    })
  }

  const handleSave = (e) => {
    e.preventDefault()

    localStorage.setItem(
      'paisaura_profile',
      JSON.stringify(profile)
    )
    window.dispatchEvent(new Event('profileUpdated'))

    setIsEditing(false)
    setMessage('Profile updated successfully!')

    setTimeout(() => setMessage(''), 3000)
  }

  return (
    <div className="profile-page">

      <header className="page-header">
        <div>
          <h1>My Profile ✨</h1>
          <p>Manage your personal information.</p>
        </div>
      </header>

      <div className="profile-card">

        <div className="profile-avatar">
          {profile.name
            ? profile.name.charAt(0).toUpperCase()
            : '♡'}
        </div>

        <h2>{profile.name || 'Your Name'}</h2>
        <p>{profile.email || 'Your Email Address'}</p>

        <button
          className="edit-profile-btn"
          onClick={() => setIsEditing(!isEditing)}
        >
          {isEditing ? 'Cancel' : '✎ Edit Profile'}
        </button>

        {isEditing && (

          <form className="profile-form" onSubmit={handleSave}>

            <div className="form-group">
              <label>Full Name</label>
              <input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={profile.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                name="email"
                placeholder="Enter your email"
                value={profile.email}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Phone Number</label>
              <input
                type="tel"
                name="phone"
                placeholder="Enter your phone number"
                value={profile.phone}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>About Me</label>
              <textarea
                name="about"
                placeholder="Write something about yourself"
                value={profile.about}
                onChange={handleChange}
                rows="4"
              />
            </div>

            <button type="submit" className="submit-btn">
              Save Changes ✓
            </button>

          </form>

        )}

        {!isEditing && (

          <div className="profile-details">

            <div className="profile-detail-item">
              <span>Full Name</span>
              <strong>{profile.name || 'Not added yet'}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Email Address</span>
              <strong>{profile.email || 'Not added yet'}</strong>
            </div>

            <div className="profile-detail-item">
              <span>Phone Number</span>
              <strong>{profile.phone || 'Not added yet'}</strong>
            </div>

            <div className="profile-detail-item">
              <span>About Me</span>
              <strong>{profile.about || 'Not added yet'}</strong>
            </div>

          </div>

        )}

        {message && (
          <p className="profile-message">{message}</p>
        )}

      </div>

    </div>
  )
}

export default Profile