import { apiRequest } from './api';

export const aiService = {
  summary: (payload) => apiRequest('/ai/summary', { method: 'POST', body: payload }),
  objective: (payload) => apiRequest('/ai/objective', { method: 'POST', body: payload }),
  improveProject: (payload) => apiRequest('/ai/improve-project', { method: 'POST', body: payload }),
  suggestSkills: (payload) => apiRequest('/ai/suggest-skills', { method: 'POST', body: payload }),
  review: (payload) => apiRequest('/ai/review', { method: 'POST', body: payload }),
  score: (payload) => apiRequest('/ai/score', { method: 'POST', body: payload }),
  interviewQuestions: (payload) => apiRequest('/ai/interview-questions', { method: 'POST', body: payload }),
  improvements: (payload) => apiRequest('/ai/improvements', { method: 'POST', body: payload }),
  importGithub: (payload) => apiRequest('/ai/import-github', { method: 'POST', body: payload }),
  importLinkedIn: (payload) => apiRequest('/ai/import-linkedin', { method: 'POST', body: payload }),
  importPdf: (payload) => apiRequest('/ai/import-pdf', { method: 'POST', body: payload })
};
