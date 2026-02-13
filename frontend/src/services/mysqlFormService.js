import nodeApiClient from './nodeApiClient';

export async function insertTestForm(payload) {
  const res = await nodeApiClient.post('/mysql/insert', payload);
  return res.data;
}

export async function fetchTestFormData() {
  const res = await nodeApiClient.get('/mysql/get');
  return res.data;
}
