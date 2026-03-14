import { createSlice, createAsyncThunk } from '@reduxjs/toolkit';
import adminService from '../../services/adminService';

const initialState = {
  admins: [],
  loading: false,
  error: null,
};

// List all admins (Super Admin)
export const fetchAdmins = createAsyncThunk('admin/fetchAll', async (_, { rejectWithValue }) => {
  try {
    return await adminService.fetchAdmins();
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch admins');
  }
});

// Create new admin account (Super Admin)
export const createAdmin = createAsyncThunk('admin/create', async (adminData, { rejectWithValue }) => {
  try {
    return await adminService.createAdmin(adminData);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to create admin');
  }
});

// Update admin profile (Admin/Super Admin)
export const updateProfile = createAsyncThunk('admin/updateProfile', async (profileData, { rejectWithValue }) => {
  try {
    return await adminService.updateProfile(profileData);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to update profile');
  }
});

// Upload image (Admin)
export const uploadImage = createAsyncThunk('admin/uploadImage', async (file, { rejectWithValue }) => {
  try {
    return await adminService.uploadImage(file);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to upload image');
  }
});

// List unique visitor devices (Super Admin)
export const fetchDevices = createAsyncThunk('admin/fetchDevices', async (_, { rejectWithValue }) => {
  try {
    return await adminService.fetchDevices();
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch devices');
  }
});

// Get full request history for a device (Super Admin)
export const fetchDeviceHistory = createAsyncThunk('admin/fetchDeviceHistory', async (fingerprint, { rejectWithValue }) => {
  try {
    console.log(fingerprint);
    return await adminService.fetchDeviceHistory(fingerprint);
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch device history');
  }
});

// Get admin statistics
export const fetchStats = createAsyncThunk('admin/fetchStats', async (_, { rejectWithValue }) => {
  try {
    return await adminService.fetchAdminStats();
  } catch (err) {
    return rejectWithValue(err.response?.data?.message || 'Failed to fetch admin statistics');
  }
});

const adminSlice = createSlice({
  name: 'admin',
  initialState: {
    ...initialState,
    devices: [],
    deviceHistory: null,
    stats: null,
  },
  reducers: {
    clearAdminError: (state) => {
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchAdmins.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchAdmins.fulfilled, (state, action) => {
        state.loading = false;
        state.admins = action.payload;
      })
      .addCase(fetchAdmins.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(createAdmin.fulfilled, (state, action) => {
        state.admins.push(action.payload);
      })
      .addCase(fetchDevices.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDevices.fulfilled, (state, action) => {
        state.loading = false;
        state.devices = action.payload;
      })
      .addCase(fetchDevices.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchDeviceHistory.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchDeviceHistory.fulfilled, (state, action) => {
        state.loading = false;
        state.deviceHistory = action.payload;
      })
      .addCase(fetchDeviceHistory.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      })
      .addCase(fetchStats.pending, (state) => {
        state.loading = true;
      })
      .addCase(fetchStats.fulfilled, (state, action) => {
        state.loading = false;
        state.stats = action.payload;
      })
      .addCase(fetchStats.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload;
      });
  },
});

export const { clearAdminError } = adminSlice.actions;
export default adminSlice.reducer;
