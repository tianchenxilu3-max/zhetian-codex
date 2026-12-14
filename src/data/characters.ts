import type { CharacterEntry } from '../types/codex'
import { CHARACTERS_COSMIC } from './charactersCosmic'
import { CHARACTERS_EXPANDED } from './charactersExpanded'
import { CHARACTERS_MAIN } from './charactersMain'

export const CHARACTERS: CharacterEntry[] = [
  ...CHARACTERS_MAIN,
  ...CHARACTERS_COSMIC,
  ...CHARACTERS_EXPANDED,
]
