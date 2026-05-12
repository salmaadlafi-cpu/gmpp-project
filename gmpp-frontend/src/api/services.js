import { api, getApiBaseUrl } from './client';

// AUTH
export const authApi = {
  login: (email, motDePasse) => api.post('/api/auth/login', { email, motDePasse }),
  register: (data) => api.post('/api/auth/register', data),
  logout: () => api.post('/api/auth/logout', {}),
};

// MACHINES
export const machinesApi = {
  getAll: () => api.get('/api/machines'),
  getById: (id) => api.get(`/api/machines/${id}`),
  getPage: (page = 0, size = 10, search = '') =>
    api.get(`/api/machines/page?page=${page}&size=${size}${search ? `&search=${search}` : ''}`),
  create: (data) => api.post('/api/machines', data),
  update: (id, data) => api.put(`/api/machines/${id}`, data),
  delete: (id) => api.delete(`/api/machines/${id}`),
  changerStatut: (id, statut) => api.patch(`/api/machines/${id}/statut?statut=${statut}`),
  updateCompteur: (id, heures) => api.patch(`/api/machines/${id}/compteur?heures=${heures}`),
  getByStatut: (statut) => api.get(`/api/machines/statut/${statut}`),
  getInterventions: (id) => api.get(`/api/interventions/machine/${id}`),
};

// POINTS DE MAINTENANCE
export const pointsApi = {
  getAll: () => api.get('/api/points-maintenance'),
  getById: (id) => api.get(`/api/points-maintenance/${id}`),
  getByMachine: (machineId) => api.get(`/api/points-maintenance/machine/${machineId}`),
  create: (data) => api.post('/api/points-maintenance', data),
  update: (id, data) => api.put(`/api/points-maintenance/${id}`, data),
  delete: (id) => api.delete(`/api/points-maintenance/${id}`),
  toggleActif: (id) => api.patch(`/api/points-maintenance/${id}/toggle`),
};

// INTERVENTIONS
export const interventionsApi = {
  getAll: () => api.get('/api/interventions'),
  getById: (id) => api.get(`/api/interventions/${id}`),
  getPage: (page = 0, size = 10) => api.get(`/api/interventions/page?page=${page}&size=${size}`),
  getByMachine: (machineId) => api.get(`/api/interventions/machine/${machineId}`),
  getByTechnicien: (techId) => api.get(`/api/interventions/technicien/${techId}`),
  getByStatut: (statut) => api.get(`/api/interventions/statut/${statut}`),
  getEnRetard: () => api.get('/api/interventions/en-retard'),
  getByPeriode: (debut, fin) => api.get(`/api/interventions/periode?debut=${debut}&fin=${fin}`),
  create: (data) => api.post('/api/interventions', data),
  update: (id, data) => api.put(`/api/interventions/${id}`, data),
  demarrer: (id) => api.post(`/api/interventions/${id}/demarrer`, {}),
  confirmer: (id, data) => api.post(`/api/interventions/${id}/confirmer`, data),
  annuler: (id, justification) => api.post(`/api/interventions/${id}/annuler`, { justification }),
  delete: (id) => api.delete(`/api/interventions/${id}`),
  // Upload d'images pour une intervention (multipart/form-data)
  uploadImages: async (id, files) => {
    const formData = new FormData();
    Array.from(files || []).forEach(file => formData.append('images', file));
    return api.postForm(`/api/interventions/${id}/images`, formData);
  },
  getImages: (id) => api.get(`/api/interventions/${id}/images`),
  imageUrl: (url) => `${getApiBaseUrl()}${url}`,
};

// UTILISATEURS
export const utilisateursApi = {
  getAll: () => api.get('/api/utilisateurs'),
  getById: (id) => api.get(`/api/utilisateurs/${id}`),
  getTechniciens: () => api.get('/api/utilisateurs/techniciens'),
  getByRole: (role) => api.get(`/api/utilisateurs/role/${role}`),
  create: (data) => api.post('/api/auth/register', data),
  update: (id, data) => api.put(`/api/utilisateurs/${id}`, data),
  delete: (id) => api.delete(`/api/utilisateurs/${id}`),
  toggleActif: (id) => api.patch(`/api/utilisateurs/${id}/toggle`),
};

// PLANNING
export const planningApi = {
  generer: (jours = 30) => api.post(`/api/planning/generer?jours=${jours}`, {}),
  detecterRetards: () => api.post('/api/planning/detecter-retards', {}),
};

// RAPPORTS
export const rapportsApi = {
  getDashboard: () => api.get('/api/rapports/dashboard'),
  getKpi: () => api.get('/api/rapports/kpi'),
};
