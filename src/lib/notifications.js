import { supabase } from './supabase'

export async function sendFeedbackNotification({
  name,
  rating,
  feedback,
  suggestion,
}) {
  const { data, error } = await supabase.functions.invoke(
    'paisaura-notifications',
    {
      body: {
        type: 'feedback',
        name,
        rating,
        feedback,
        suggestion,
      },
    }
  )

  if (error) throw error

  return data
}

export async function sendInstallationNotification({
  event_type,
  platform,
  browser,
}) {
  const { data, error } = await supabase.functions.invoke(
    'paisaura-notifications',
    {
      body: {
        type: 'installation',
        event_type,
        platform,
        browser,
        user_agent: navigator.userAgent,
      },
    }
  )

  if (error) throw error

  return data
}