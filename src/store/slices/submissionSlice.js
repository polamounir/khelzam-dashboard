import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import axiosInstance from '../../api/axiosInstance';

const initialState = {
  submissions: [],
  currentSubmission: null,
  loading: false,
  error: null,
};

export const fetchSubmissions = createAsyncThunk('submissions/fetchByExam', async (examId, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get(`/exams/${examId}/submissions`);
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch submissions');
  }
});

export const fetchAllSubmissions = createAsyncThunk('submissions/fetchAll', async (_, { rejectWithValue }) => {
  try {
    const response = await axiosInstance.get('/admin/submissions');
    return response.data;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch all submissions');
  }
});

const submissionSlice = createSlice({
  name: 'submissions',
  initialState,
  reducers: {
    setCurrentSubmission: (state, action) => {
      state.currentSubmission = action.payload;
    },
    clearSubmissionError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchSubmissions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchSubmissions.fulfilled, (state, action) => {
        state.loading = false;
        state.submissions = action.payload;
      })
      .addCase(fetchSubmissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchAllSubmissions.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAllSubmissions.fulfilled, (state, action) => {
        state.loading = false;
        state.submissions = action.payload;
      })
      .addCase(fetchAllSubmissions.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { setCurrentSubmission, clearSubmissionError } = submissionSlice.actions;
export default submissionSlice.reducer;
