import { useState } from 'react'
import { sendFeedbackNotification } from '../lib/notifications'

function Share({ canInstall, onInstall, isInstalled }) {
  const [message, setMessage] = useState('')
  const [rating, setRating] = useState(0)
  const [name, setName] = useState('')
  const [feedback, setFeedback] = useState('')
  const [suggestion, setSuggestion] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)

  const shareLink = window.location.origin

  const isIOS = /iPhone|iPad|iPod/i.test(navigator.userAgent)

  const handleInstallClick = () => {
  if (isInstalled) {
    setMessage('PAISAURA is already installed! ❤️')
  } else if (canInstall) {
    onInstall()
  } else if (isIOS) {
    setMessage('Open Safari Share menu → Add to Home Screen.')
  } else {
    setMessage('Open Chrome menu (⋮) and select Install app or Add to Home Screen.')
  }
 }

  const handleShare = async () => {
    const shareData = {
      title: 'PAISAURA',
      text: 'Manage your money smartly with PAISAURA – Let Your Money Grow!',
      url: shareLink
    }

    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (error) {
        if (error.name !== 'AbortError') {
          setMessage('Unable to share right now.')
        }
      }
    } else {
      try {
        await navigator.clipboard.writeText(shareLink)
        setMessage('Link copied successfully!')
      } catch {
        setMessage('Unable to copy the link.')
      }
    }
  }

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareLink)
      setMessage('Link copied successfully!')
    } catch {
      setMessage('Unable to copy the link.')
    }
  }

  const handleFeedback = async (event) => {
    event.preventDefault()

    if (!rating && !feedback.trim() && !suggestion.trim()) {
      setMessage('Please provide a rating or feedback before submitting.')
      return
    }

    if (isSubmitting) return

    setIsSubmitting(true)
    setMessage('Submitting your feedback...')

    try {
      const result = await sendFeedbackNotification({
        name: name.trim(),
        rating: rating || null,
        feedback: feedback.trim(),
        suggestion: suggestion.trim()
      })

      if (!result?.saved) {
        throw new Error('Feedback could not be saved.')
      }

      if (result.emailSent) {
        setMessage('Thank you! Your feedback has been submitted successfully. ❤️')
      } else {
        setMessage('Your feedback was saved, but email notification could not be sent.')
      }

      setName('')
      setRating(0)
      setFeedback('')
      setSuggestion('')

    } catch (error) {
      console.error('Feedback submission error:', error)
      setMessage('Unable to submit feedback. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="share-page">

      <header className="page-header">
        <div>
          <h1>Share PAISAURA ✨</h1>
          <p>Share smarter money management with your friends.</p>
        </div>
      </header>

      <div className="share-card">

        <div className="share-icon">✿</div>

        <h2>Let Your Money Grow!</h2>

        <p>
          Enjoy a simple and organised way to track your
          income, expenses and savings with PAISAURA.
        </p>

        <div className="share-link-box">
          <span>{shareLink}</span>

          <button onClick={handleCopy}>
            Copy Link
          </button>
        </div>

        <button className="share-button" onClick={handleShare}>
          ↗ Share PAISAURA
        </button>

        {message && (
          <p className="share-message">{message}</p>
        )}

      </div>

<div className="share-card install-card">

  <div className="share-icon">📲</div>

  <h2>Install PAISAURA</h2>

  <p>
    Add PAISAURA to your home screen for quick and easy access!
  </p>

  <button
    className="share-button"
    onClick={handleInstallClick}
  >
    {isInstalled ? '✓ PAISAURA Installed' : '⬇ Install PAISAURA'}
  </button>

</div>      

      <div className="feedback-card" style={{ position: 'relative', zIndex: 10 }}>
        <h2>Rate Your PAISAURA Experience ⭐</h2>

        <p>
          Your feedback helps us make PAISAURA better.
          Share your experience or suggest a new feature!
        </p>

        <form onSubmit={handleFeedback}>

          <label htmlFor="feedback-name">Your Name (Optional)</label>
          <input
            id="feedback-name"
            type="text"
            placeholder="Enter your name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />

          <label>Your Rating (Optional)</label>

          <div className="feedback-stars">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                className={rating >= star ? 'selected' : ''}
                onClick={() => setRating(star)}
                aria-label={`Rate ${star} out of 5 stars`}
              >
                ★
              </button>
            ))}
          </div>

          <label htmlFor="feedback-message">Your Feedback (Optional)</label>
          <textarea
            id="feedback-message"
            placeholder="How was your experience with PAISAURA?"
            rows="4"
            value={feedback}
            onChange={(event) => setFeedback(event.target.value)}
          />

          <label htmlFor="feedback-suggestion">Suggestions for Updates (Optional)</label>
          <textarea
            id="feedback-suggestion"
            placeholder="What features would you like to see in PAISAURA?"
            rows="4"
            value={suggestion}
            onChange={(event) => setSuggestion(event.target.value)}
          />

          <button
            type="submit"
            className="feedback-submit-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? 'Submitting...' : 'Submit Feedback'}
          </button>

        </form>

      </div>

    </div>
  )
}

export default Share