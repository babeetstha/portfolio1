// Times of day for the desktop. "auto" follows the visitor's own clock.
export const SCENES = [
  { id: 'auto', name: 'Follow my time' },
  { id: 'dawn', name: 'Sunrise' },
  { id: 'day', name: 'Day' },
  { id: 'dusk', name: 'Sunset', dark: true },
  { id: 'night', name: 'Night', dark: true },
]
const KEY = 'desktop-scene'

export const sceneAt = date => {
  const hour = date.getHours() + date.getMinutes() / 60
  if (hour >= 5 && hour < 8) return 'dawn'
  if (hour >= 8 && hour < 17) return 'day'
  if (hour >= 17 && hour < 19.5) return 'dusk'
  return 'night'
}
export const isDark = id => Boolean(SCENES.find(s => s.id === id)?.dark)

export const readChoice = () => {
  try {
    const saved = localStorage.getItem(KEY)
    return SCENES.some(s => s.id === saved) ? saved : 'auto'
  } catch {
    return 'auto'
  }
}
export const saveChoice = id => {
  try {
    localStorage.setItem(KEY, id)
  } catch { /* the choice just isn't remembered */ }
}
