import { useSyncExternalStore } from 'react'
import { getRoundedScene, onSceneChange } from './scenes'

/** Re-renders only when the rounded scene index changes, not on every scroll frame. */
export const useActiveScene = () => useSyncExternalStore(onSceneChange, getRoundedScene, () => 0)
