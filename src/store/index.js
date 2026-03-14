import { configureStore } from '@reduxjs/toolkit';
import authReducer from './slices/authSlice';
import examReducer from './slices/examSlice';
import submissionReducer from './slices/submissionSlice';
import adminReducer from './slices/adminSlice';

export const store = configureStore({
  reducer: {
    auth: authReducer,
    exams: examReducer,
    submissions: submissionReducer,
    admin: adminReducer,
  },
});

export default store;
