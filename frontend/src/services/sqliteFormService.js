import nodeApiClient from './nodeApiClient';

export async function insertSqliteForm(payload) {
  const res = await nodeApiClient.post('/sqlite/insert', payload);
  return res.data;
}

export async function fetchSqliteFormData() {
  const res = await nodeApiClient.get('/sqlite/get');
  return res.data;
}
