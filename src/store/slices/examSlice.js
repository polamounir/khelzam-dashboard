import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import examService from '../../services/examService';

const initialState = {
  exams: [],
  currentExam: null,
  loading: false,
  error: null,
};

export const fetchExams = createAsyncThunk('exams/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await examService.fetchAllExams();
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch exams');
  }
});

export const fetchExamById = createAsyncThunk('exams/fetchById', async (id, { rejectWithValue }) => {
  try {
    return await examService.fetchExamById(id);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch exam details');
  }
});

export const createExam = createAsyncThunk('exams/create', async (examData, { rejectWithValue }) => {
  try {
    return await examService.createExam(examData);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create exam');
  }
});

export const updateExam = createAsyncThunk('exams/update', async ({ id, examData }, { rejectWithValue }) => {
  try {
    return await examService.updateExam(id, examData);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update exam');
  }
});

export const deleteExam = createAsyncThunk('exams/delete', async (examId, { rejectWithValue }) => {
  try {
    await examService.deleteExam(examId);
    return examId;
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to delete exam');
  }
});

const examSlice = createSlice({
  name: 'exams',
  initialState,
  reducers: {
    setCurrentExam: (state, action) => {
      state.currentExam = action.payload;
    },
    clearExamError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchExams.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchExams.fulfilled, (state, action) => {
        state.loading = false;
        state.exams = action.payload;
      })
      .addCase(fetchExams.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchExamById.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchExamById.fulfilled, (state, action) => {
        state.loading = false;
        state.currentExam = action.payload;
      })
      .addCase(createExam.pending, (state) => {
        state.loading = true;
      })
      .addCase(createExam.fulfilled, (state, action) => {
        state.loading = false;
        state.exams.push(action.payload);
      })
      .addCase(updateExam.pending, (state) => {
        state.loading = true;
      })
      .addCase(updateExam.fulfilled, (state, action) => {
        state.loading = false;
        const index = state.exams.findIndex(e => e._id === action.payload._id);
        if (index !== -1) state.exams[index] = action.payload;
        state.currentExam = action.payload;
      })
      .addCase(deleteExam.fulfilled, (state, action) => {
        state.exams = state.exams.filter((exam) => exam._id !== action.payload);
      });
  },
});

export const { setCurrentExam, clearExamError } = examSlice.actions;
export default examSlice.reducer;
