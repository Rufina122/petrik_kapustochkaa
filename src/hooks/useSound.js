import { useCallback } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { playClick, playLevelUp, playRebirth } from '../utils/sound.js'

export function useSound() {
  const soundEnabled = useGameStore((state) => state.soundEnabled)
  const volume = useGameStore((state) => state.volume)
  const toggleSound = useGameStore((state) => state.toggleSound)
  const setVolume = useGameStore((state) => state.setVolume)

  return {
    soundEnabled,
    volume,
    toggleSound,
    setVolume,
    playClick: useCallback(() => playClick(), []),
    playLevelUp: useCallback(() => playLevelUp(), []),
    playRebirth: useCallback(() => playRebirth(), []),
  }
}
