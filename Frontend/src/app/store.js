
import { configureStore } from "@reduxjs/toolkit";
import userReducer from "../features/auth.slice.js";
import TagsReducer from "../features/tags.slice.js";
import ScansReducer from "../features/scan.slice.js";
import MembersReducer from "../features/menbers.slice.js";
export const store = configureStore({
  reducer: {
    user: userReducer,
    tags: TagsReducer,
    scans: ScansReducer,
    members: MembersReducer,
  },
});
