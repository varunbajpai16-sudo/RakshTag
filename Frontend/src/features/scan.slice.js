
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  scans: [],
  selectedScan: null,
  loading: false,
  error: null,
};

const scansSlice = createSlice({
  name: "scans",
  initialState,

  reducers: {
    // Store all scans received from backend
    setScans: (state, action) => {
      state.scans = action.payload;
    },

    // Add newly received scan
    addScan: (state, action) => {
      state.scans.unshift(action.payload);
    },

    // Store selected scan
    setSelectedScan: (state, action) => {
      state.selectedScan = action.payload;
    },

    // Update scan details
    updateScan: (state, action) => {
      const index = state.scans.findIndex(
        (scan) => scan._id === action.payload._id
      );

      if (index !== -1) {
        state.scans[index] = {
          ...state.scans[index],
          ...action.payload,
        };
      }

      if (state.selectedScan?._id === action.payload._id) {
        state.selectedScan = {
          ...state.selectedScan,
          ...action.payload,
        };
      }
    },

    // Remove scan
    removeScan: (state, action) => {
      state.scans = state.scans.filter(
        (scan) => scan._id !== action.payload
      );

      if (state.selectedScan?._id === action.payload) {
        state.selectedScan = null;
      }
    },

    // Loading state
    setScansLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Error state
    setScansError: (state, action) => {
      state.error = action.payload;
    },

    // Clear scan data
    clearScans: (state) => {
      state.scans = [];
      state.selectedScan = null;
      state.error = null;
    },
  },
});

export const {
  setScans,
  addScan,
  setSelectedScan,
  updateScan,
  removeScan,
  setScansLoading,
  setScansError,
  clearScans,
} = scansSlice.actions;

export default scansSlice.reducer;
