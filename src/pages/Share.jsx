import { useState } from 'react'

function Share() {
  const [message, setMessage] = useState('')

  const shareLink = window.location.origin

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

    </div>
  )
}

export default Share