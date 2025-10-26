import { createSlice, PayloadAction } from "@reduxjs/toolkit"

export interface EpisodesState {
  favorites: string[]
  favoritesOnly: boolean
}

const initialState: EpisodesState = {
  favorites: [],
  favoritesOnly: false,
}

const episodesSlice = createSlice({
  name: "episodes",
  initialState,
  reducers: {
    toggleFavoritesOnly(state) {
      state.favoritesOnly = !state.favoritesOnly
    }
    ,
    toggleFavorite(state, action: PayloadAction<string>) {
      const guid = action.payload
      if (state.favorites.includes(guid)) {
        state.favorites = state.favorites.filter((f) => f !== guid)
      } else {
        state.favorites.push(guid)
      }
    }
    ,
    clearFavorites(state) {
      state.favorites = []
    }
    ,
  },
})

export const { toggleFavoritesOnly, toggleFavorite, clearFavorites } = episodesSlice.actions

export default episodesSlice.reducer

// Selectors
export const selectFavoritesOnly = (state: { episodes: EpisodesState }) => state.episodes.favoritesOnly
export const selectIsFavorite = (guid: string) => (state: { episodes: EpisodesState }) =>
  state.episodes.favorites.includes(guid)


