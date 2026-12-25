import { useEffect, useRef } from 'react'
import { useGameStore } from '../store/gameStore.js'
import { BGM_VOLUME_FACTOR, findBackgroundMusic } from '../utils/sound.js'

export function useBgm() {
  const soundEnabled = useGameStore((state) => state.soundEnabled)
  const volume = useGameStore((state) => state.volume)
  const audioRef = useRef(null)
  const startPlaybackRef = useRef(null)

  useEffect(() => {
    const audio = new Audio()
    audio.loop = true
    audio.preload = 'auto'
    audioRef.current = audio

    let active = true
    let attemptInProgress = false

    function removeInteractionListeners() {
      document.removeEventListener('pointerdown', handleInteraction, true)
      document.removeEventListener('click', handleInteraction, true)
      document.removeEventListener('touchstart', handleInteraction, true)
      document.removeEventListener('keydown', handleInteraction, true)
    }

    function startPlayback() {
      if (!active || !audio.src || audio.paused === false || attemptInProgress) return
      const state = useGameStore.getState()
      if (!state.soundEnabled || state.volume <= 0) return

      audio.volume = state.volume * BGM_VOLUME_FACTOR
      attemptInProgress = true
      audio.play()
        .then(removeInteractionListeners)
        .catch(() => {})
        .finally(() => {
          attemptInProgress = false
        })
    }

    function handleInteraction() {
      startPlayback()
    }

    startPlaybackRef.current = startPlayback
    document.addEventListener('pointerdown', handleInteraction, true)
    document.addEventListener('click', handleInteraction, true)
    document.addEventListener('touchstart', handleInteraction, true)
    document.addEventListener('keydown', handleInteraction, true)

    findBackgroundMusic().then((path) => {
      if (!active || !path) return
      audio.src = path
      audio.load()
      startPlayback()
    })

    return () => {
      active = false
      removeInteractionListeners()
      audio.pause()
      audio.removeAttribute('src')
      audio.load()
      audioRef.current = null
      startPlaybackRef.current = null
    }
  }, [])

  useEffect(() => {
    const audio = audioRef.current
    if (!audio) return
    if (!soundEnabled || volume <= 0) {
      audio.pause()
      return
    }

    audio.volume = volume * BGM_VOLUME_FACTOR
    startPlaybackRef.current?.()
  }, [soundEnabled, volume])
}
