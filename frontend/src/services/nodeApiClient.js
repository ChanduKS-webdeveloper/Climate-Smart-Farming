import axios from 'axios';
import { NODE_API_BASE_URL } from '../config';

const nodeApiClient = axios.create({
  baseURL: NODE_API_BASE_URL,
  withCredentials: false,
});

export default nodeApiClient;
