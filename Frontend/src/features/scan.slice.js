
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  scans: [],
  selectedScan: null,
  loading: false,
  error: null,
};

const getScanKey = (scan) =>
  String(scan?._id || scan?.scanId || scan?.id || "");

const scansSlice = createSlice({
  name: "scans",
  initialState,

  reducers: {
    // Store all scans received from backend (deduplicated by ID)
    setScans: (state, action) => {
      const seen = new Set();
      state.scans = (Array.isArray(action.payload) ? action.payload : []).filter(
        (scan) => {
          const key = getScanKey(scan);
          if (!key) return true;
          if (seen.has(key)) return false;
          seen.add(key);
          return true;
        }
      );
    },

    // Add newly received scan (replace existing copy if same ID already exists)
    addScan: (state, action) => {
      const incomingKey = getScanKey(action.payload);
      if (incomingKey) {
        const existingIndex = state.scans.findIndex(
          (scan) => getScanKey(scan) === incomingKey
        );
        if (existingIndex !== -1) {
          state.scans[existingIndex] = {
            ...state.scans[existingIndex],
            ...action.payload,
          };
          return;
        }
      }
      state.scans.unshift(action.payload);
    },

    // Store selected scan
    setSelectedScan: (state, action) => {
      state.selectedScan = action.payload;
    },

    // Update all matching scan entries (handles string/ObjectId & duplicate entries)
    updateScan: (state, action) => {
      const targetKey = getScanKey(action.payload);
      if (!targetKey) return;

      state.scans = state.scans.map((scan) =>
        getScanKey(scan) === targetKey
          ? { ...scan, ...action.payload }
          : scan
      );

      if (state.selectedScan && getScanKey(state.selectedScan) === targetKey) {
        state.selectedScan = {
          ...state.selectedScan,
          ...action.payload,
        };
      }
    },

    // Mark every scan alert as resolved in one atomic state update
    resolveAllScans: (state, action) => {
      const resolvedAt = action.payload?.resolvedAt || new Date().toISOString();
      state.scans = state.scans.map((scan) => ({
        ...scan,
        resolved: true,
        resolvedAt: scan.resolvedAt || resolvedAt,
      }));

      if (state.selectedScan) {
        state.selectedScan = {
          ...state.selectedScan,
          resolved: true,
          resolvedAt: state.selectedScan.resolvedAt || resolvedAt,
        };
      }
    },

    // Remove scan
    removeScan: (state, action) => {
      const targetKey = String(action.payload || "");
      state.scans = state.scans.filter((scan) => getScanKey(scan) !== targetKey);

      if (state.selectedScan && getScanKey(state.selectedScan) === targetKey) {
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
  resolveAllScans,
  removeScan,
  setScansLoading,
  setScansError,
  clearScans,
} = scansSlice.actions;

export default scansSlice.reducer;
