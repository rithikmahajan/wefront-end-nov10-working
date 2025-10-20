import { createSlice } from '@reduxjs/toolkit';

const wishlistSlice = createSlice({
  name: 'wishlist',
  initialState: {
    items: [],
    count: 0,
    isLoading: false,
    error: null,
    lastUpdated: null
  },
  reducers: {
    setLoading: (state, action) => {
      state.isLoading = action.payload;
    },
    setError: (state, action) => {
      state.error = action.payload;
      state.isLoading = false;
    },
    addToWishlist: (state, action) => {
      // Extract the actual product ID from different possible structures
      const itemId = action.payload.itemId?._id || action.payload.itemId || action.payload._id || action.payload.id;
      
      const exists = state.items.find(item => {
        const existingItemId = item.itemId?._id || item.itemId || item._id || item.id;
        return existingItemId === itemId;
      });
      
      if (!exists) {
        state.items.push(action.payload);
        state.count = state.items.length;
        state.lastUpdated = new Date().toISOString();
      }
    },
    removeFromWishlist: (state, action) => {
      // Support multiple ID formats for removal
      state.items = state.items.filter(item => {
        const itemId = item.itemId?._id || item.itemId || item._id || item.id;
        return itemId !== action.payload;
      });
      state.count = state.items.length;
      state.lastUpdated = new Date().toISOString();
    },
    setWishlistItems: (state, action) => {
      // Set entire wishlist from API response
      // Normalize the data structure
      state.items = action.payload.map(item => {
        // If item has itemId property (backend format), keep it
        if (item.itemId) {
          return item;
        }
        // If it's just a product, wrap it
        return {
          _id: item._id,
          itemId: item,
          createdAt: item.createdAt || new Date().toISOString()
        };
      });
      state.count = state.items.length;
      state.isLoading = false;
      state.error = null;
      state.lastUpdated = new Date().toISOString();
    },
    clearWishlist: (state) => {
      state.items = [];
      state.count = 0;
      state.lastUpdated = new Date().toISOString();
    }
  }
});

export const { 
  addToWishlist, 
  removeFromWishlist, 
  setWishlistItems, 
  clearWishlist,
  setLoading,
  setError
} = wishlistSlice.actions;

export default wishlistSlice.reducer;