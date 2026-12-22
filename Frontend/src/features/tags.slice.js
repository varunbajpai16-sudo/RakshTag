
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  tags: [],
  selectedTag: null,
  loading: false,
  error: null,
};

const tagsSlice = createSlice({
  name: "tags",
  initialState,

  reducers: {
    // Store all tags received from backend
    setTags: (state, action) => {
      state.tags = action.payload;
    },

    // Add newly created tag
    addTag: (state, action) => {
      state.tags.unshift(action.payload);
    },

    // Store selected tag
    setSelectedTag: (state, action) => {
      state.selectedTag = action.payload;
    },

    // Update existing tag
    updateTag: (state, action) => {
      const index = state.tags.findIndex(
        (tag) => tag._id === action.payload._id
      );

      if (index !== -1) {
        state.tags[index] = {
          ...state.tags[index],
          ...action.payload,
        };
      }

      if (state.selectedTag?._id === action.payload._id) {
        state.selectedTag = {
          ...state.selectedTag,
          ...action.payload,
        };
      }
    },

    // Update tag status
    updateTagStatus: (state, action) => {
      const { tagId, status } = action.payload;

      const tag = state.tags.find(
        (tag) => tag._id === tagId
      );

      if (tag) {
        tag.status = status;
      }

      if (state.selectedTag?._id === tagId) {
        state.selectedTag.status = status;
      }
    },

    // Remove tag
    removeTag: (state, action) => {
      state.tags = state.tags.filter(
        (tag) => tag._id !== action.payload
      );

      if (state.selectedTag?._id === action.payload) {
        state.selectedTag = null;
      }
    },

    // Loading and error states
    setTagsLoading: (state, action) => {
      state.loading = action.payload;
    },

    setTagsError: (state, action) => {
      state.error = action.payload;
    },

    clearTags: (state) => {
      state.tags = [];
      state.selectedTag = null;
      state.error = null;
    },
  },
});

export const {
  setTags,
  addTag,
  setSelectedTag,
  updateTag,
  updateTagStatus,
  removeTag,
  setTagsLoading,
  setTagsError,
  clearTags,
} = tagsSlice.actions;

export default tagsSlice.reducer;
