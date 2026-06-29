import axios from 'axios';

const API_URL   = process.env.API_URL          ?? 'http://localhost:3001/api';
const SVC_TOKEN = process.env.MCP_SERVICE_TOKEN ?? '';

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: { Authorization: `Bearer ${SVC_TOKEN}` },
  timeout: 10_000,
});
