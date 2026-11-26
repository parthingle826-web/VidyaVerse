
import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 90000, 
  headers: { 'Content-Type': 'application/json' },
});


api.interceptors.response.use(
  (response) => response,
  (error) => {
    const msg = error.response?.data?.detail || error.message || 'Unknown error';
    return Promise.reject(new Error(msg));
  }
);


export const checkHealth = () => axios.get('/health').then(r => r.data);


export const sendMessage = (question, conversationId = null, topK = null) =>
  api.post('/chat', { question, conversation_id: conversationId, top_k: topK }).then(r => r.data);


export const getCourses = () => api.get('/courses').then(r => r.data);
export const getTranscript = (videoNumber, page = 1, pageSize = 50) =>
  api.get(`/courses/${videoNumber}/transcript`, { params: { page, page_size: pageSize } }).then(r => r.data);


export const semanticSearch = (query, topK = 10, threshold = 0.3, videoNumber = null) =>
  api.post('/search', { query, top_k: topK, threshold, video_number: videoNumber }).then(r => r.data);


export const generateQuiz = (videoNumber, numQuestions, difficulty, topic = null) =>
  api.post('/quiz/generate', { video_number: videoNumber, num_questions: numQuestions, difficulty, topic }).then(r => r.data);
export const submitQuiz = (payload) => api.post('/quiz/submit', payload).then(r => r.data);
export const getQuizHistory = () => api.get('/quiz/history').then(r => r.data);
export const getQuizAttempt = (id) => api.get(`/quiz/attempt/${id}`).then(r => r.data);


export const generateNotes = (videoNumber, mode = 'concise', forceRegenerate = false) =>
  api.post('/notes/generate', { video_number: videoNumber, mode, force_regenerate: forceRegenerate }).then(r => r.data);
export const listNotes = () => api.get('/notes').then(r => r.data);
export const getNote = (id) => api.get(`/notes/${id}`).then(r => r.data);
export const deleteNote = (id) => api.delete(`/notes/${id}`).then(r => r.data);


export const getDashboard = () => api.get('/analytics/dashboard').then(r => r.data);


export const getConversations = () => api.get('/history').then(r => r.data);
export const getConversation = (id) => api.get(`/history/${id}`).then(r => r.data);
export const deleteConversation = (id) => api.delete(`/history/${id}`).then(r => r.data);
export const updateConversationTitle = (id, title) => api.patch(`/history/${id}/title`, { title }).then(r => r.data);

export default api;

