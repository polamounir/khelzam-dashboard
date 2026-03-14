import axiosInstance from '../api/axiosInstance';

const examService = {
  fetchAllExams: async () => {
    const response = await axiosInstance.get('/exams');
    return response.data;
  },

  fetchExamById: async (id) => {
    const response = await axiosInstance.get(`/exams/admin/${id}`);
    return response.data;
  },

  createExam: async (examData) => {
    const response = await axiosInstance.post('/exams', examData);
    return response.data;
  },

  updateExam: async (id, examData) => {
    const response = await axiosInstance.put(`/exams/${id}`, examData);
    return response.data;
  },

  deleteExam: async (id) => {
    const response = await axiosInstance.delete(`/exams/admin/${id}`);
    return response.data;
  },

  fetchSubmissions: async (examId) => {
    const response = await axiosInstance.get(`/exams/${examId}/submissions`);
    return response.data;
  }
};

export default examService;
