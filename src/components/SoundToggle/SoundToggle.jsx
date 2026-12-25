import { useSound } from '../../hooks/useSound.js'

export default function SoundToggle() {
  const { soundEnabled, toggleSound } = useSound()

  return (
    <button
      type="button"
      onClick={toggleSound}
      aria-label={soundEnabled ? 'Выключить звук' : 'Включить звук'}
      aria-pressed={soundEnabled}
      className="panel flex h-11 w-11 items-center justify-center text-xl transition hover:bg-white/10"
    >
      {soundEnabled ? '🔊' : '🔇'}
    </button>
  )
}
