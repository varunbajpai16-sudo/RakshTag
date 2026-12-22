
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
  members: [],
  selectedMember: null,
  loading: false,
  error: null,
};

const membersSlice = createSlice({
  name: "members",
  initialState,

  reducers: {
    // Store all family members
    setMembers: (state, action) => {
      state.members = action.payload;
    },

    // Add new family member
    addMember: (state, action) => {
      state.members.unshift(action.payload);
    },

    // Set selected member
    setSelectedMember: (state, action) => {
      state.selectedMember = action.payload;
    },

    // Update member details
    updateMember: (state, action) => {
      const index = state.members.findIndex(
        (member) => member._id === action.payload._id
      );

      if (index !== -1) {
        state.members[index] = {
          ...state.members[index],
          ...action.payload,
        };
      }

      if (state.selectedMember?._id === action.payload._id) {
        state.selectedMember = {
          ...state.selectedMember,
          ...action.payload,
        };
      }
    },

    // Activate or deactivate member
    toggleMemberStatus: (state, action) => {
      const member = state.members.find(
        (member) => member._id === action.payload
      );

      if (member) {
        member.isActive = !member.isActive;
      }

      if (state.selectedMember?._id === action.payload) {
        state.selectedMember.isActive =
          !state.selectedMember.isActive;
      }
    },

    // Remove family member
    removeMember: (state, action) => {
      state.members = state.members.filter(
        (member) => member._id !== action.payload
      );

      if (state.selectedMember?._id === action.payload) {
        state.selectedMember = null;
      }
    },

    // Loading state
    setMembersLoading: (state, action) => {
      state.loading = action.payload;
    },

    // Error state
    setMembersError: (state, action) => {
      state.error = action.payload;
    },

    // Clear family members
    clearMembers: (state) => {
      state.members = [];
      state.selectedMember = null;
      state.error = null;
    },
  },
});

export const {
  setMembers,
  addMember,
  setSelectedMember,
  updateMember,
  toggleMemberStatus,
  removeMember,
  setMembersLoading,
  setMembersError,
  clearMembers,
} = membersSlice.actions;

export default membersSlice.reducer;
