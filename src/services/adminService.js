import axiosInstance from '../api/axiosInstance';

const adminService = {
  fetchAdmins: async () => {
    const response = await axiosInstance.get('/admin');
    return response.data;
  },

  createAdmin: async (adminData) => {
    const response = await axiosInstance.post('/admin', adminData);
    return response.data;
  },

  updateProfile: async (profileData) => {
    const response = await axiosInstance.put('/admin/profile', profileData);
    return response.data;
  },

  uploadImage: async (file) => {
    const formData = new FormData();
    formData.append('image', file);
    const response = await axiosInstance.post('/admin/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return response.data;
  },

  fetchDevices: async () => {
    const response = await axiosInstance.get('/admin/logs/devices');
    return response.data;
  },

  fetchDeviceHistory: async (fingerprint) => {
    console.log(fingerprint);
    const response = await axiosInstance.get(`/admin/logs/device/${fingerprint}`);
    return response.data;
  },

  fetchAdminStats: async () => {
    const response = await axiosInstance.get('/admin/stats');
    return response.data;
  }
};

export default adminService;
