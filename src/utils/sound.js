import { useGameStore } from '../store/gameStore.js'
import { publicAsset } from './publicAsset.js'

const soundPaths = {
  click: publicAsset('sounds/click.mp3'),
  levelUp: publicAsset('sounds/soundsNewLevel.mp3'),
  rebirth: publicAsset('sounds/soundsNewRebitrh.mp3'),
}

export const BGM_SRC = ''
export const BGM_VOLUME_FACTOR = 0.3
const bgmPaths = BGM_SRC
  ? [publicAsset(BGM_SRC)]
  : ['music.mp3', 'bgm.mp3', 'background.mp3'].map((name) => publicAsset(`sounds/${name}`))

const availability = new Map()
const clickPool = Array.from({ length: 3 }, () => createAudio(soundPaths.click))
const sounds = {
  levelUp: createAudio(soundPaths.levelUp),
  rebirth: createAudio(soundPaths.rebirth),
}
let clickIndex = 0
let lastClickAt = 0

function createAudio(path) {
  const audio = new Audio()
  audio.src = path
  audio.preload = 'none'
  isAvailable(audio.src).then((available) => {
    if (available) {
      audio.preload = 'auto'
      audio.load()
    }
  })
  return audio
}

async function isAvailable(path) {
  if (!availability.has(path)) {
    const check = fetch(path)
      .then((response) => response.ok)
      .catch(() => {
        availability.delete(path)
        return false
      })
    availability.set(path, check)
  }
  return availability.get(path)
}

async function play(audio) {
  const { soundEnabled, volume } = useGameStore.getState()
  if (!soundEnabled || volume <= 0 || !(await isAvailable(audio.src))) return

  try {
    audio.volume = volume
    audio.currentTime = 0
    await audio.play()
  } catch {
    // Missing files, autoplay restrictions, and unsupported audio are non-fatal.
  }
}

export function playClick() {
  const now = performance.now()
  if (now - lastClickAt < 50) return Promise.resolve()
  lastClickAt = now

  const audio = clickPool[clickIndex]
  clickIndex = (clickIndex + 1) % clickPool.length
  return play(audio)
}

export function playLevelUp() {
  return play(sounds.levelUp)
}

export function playRebirth() {
  return play(sounds.rebirth)
}

export async function findBackgroundMusic() {
  for (const path of bgmPaths) {
    if (await isAvailable(path)) return path
  }
  return null
}
