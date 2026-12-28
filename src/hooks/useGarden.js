import { useEffect, useState } from 'react'
import { gardenPrefix, loadGarden } from '../utils/garden'

export function useGarden() {
  const [garden, setGarden] = useState(loadGarden)
  useEffect(() => {
    function reload(event) {
      if (!event.key || event.key.startsWith(gardenPrefix)) setGarden(loadGarden())
    }
    window.addEventListener('storage', reload)
    window.addEventListener('garden-change', reload)
    return () => {
      window.removeEventListener('storage', reload)
      window.removeEventListener('garden-change', reload)
    }
  }, [])
  return garden
}
