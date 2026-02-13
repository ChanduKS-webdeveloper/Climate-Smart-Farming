import React, { useState } from 'react';
import { Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { insertSqliteForm, fetchSqliteFormData } from '../../services/sqliteFormService';

const initialForm = {
  name: '',
  crop: '',
  location: '',
  mobile: '',
  notes: '',
};

function TestSQLiteForm() {
  const [form, setForm] = useState(initialForm);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState(null);
  const [rows, setRows] = useState([]);
  const [loadingRows, setLoadingRows] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.name || form.name.trim().length < 3) {
      e.name = 'Name must be at least 3 characters.';
    }
    if (!form.crop || !form.crop.trim()) {
      e.crop = 'Crop is required.';
    }
    if (!form.location || !form.location.trim()) {
      e.location = 'Location is required.';
    }
    if (!/^\d{10}$/.test(form.mobile || '')) {
      e.mobile = 'Mobile must be 10 digits.';
    }
    return e;
  };

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    setErrors((prev) => ({ ...prev, [field]: undefined }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const v = validate();
    if (Object.keys(v).length) {
      setErrors(v);
      return;
    }
    setSubmitting(true);
    setToast(null);
    try {
      const res = await insertSqliteForm(form);
      setToast({ type: 'success', message: res.message || 'Details added successfully!' });
      setForm(initialForm);
    } catch (err) {
      const msg = err.response?.data?.error || 'SQLite error — please check backend.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFetch = async () => {
    setLoadingRows(true);
    setToast(null);
    try {
      const res = await fetchSqliteFormData();
      setRows(res.data || []);
    } catch (err) {
      const msg = err.response?.data?.error || 'SQLite error — please check backend.';
      setToast({ type: 'error', message: msg });
    } finally {
      setLoadingRows(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header card */}
      <div className="bg-white rounded-xl shadow-md border-l-4 border-green-600 p-5 flex items-center gap-3">
        <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
          <Database className="text-green-700" size={20} />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-gray-800">Test SQLite Form</h2>
          <p className="text-sm text-gray-600">
            Simple farmer contact form stored in <span className="font-medium">farmer_app.db · test_form</span>.
          </p>
        </div>
      </div>

      {/* Toast */}
      {toast && (
        <div
          className={`flex items-center gap-2 px-4 py-3 rounded-lg text-sm shadow-md ${
            toast.type === 'success'
              ? 'bg-green-50 text-green-800 border border-green-200'
              : 'bg-red-50 text-red-800 border border-red-200'
          }`}
        >
          {toast.type === 'success' ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Form card */}
      <div className="bg-white rounded-xl shadow-md p-6">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-4" noValidate>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
            <input
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.name ? 'border-red-400' : 'border-gray-200'
              }`}
              value={form.name}
              onChange={(e) => handleChange('name', e.target.value)}
            />
            {errors.name && <p className="mt-1 text-xs text-red-600">{errors.name}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Crop Name</label>
            <input
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.crop ? 'border-red-400' : 'border-gray-200'
              }`}
              value={form.crop}
              onChange={(e) => handleChange('crop', e.target.value)}
            />
            {errors.crop && <p className="mt-1 text-xs text-red-600">{errors.crop}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Location (Village / Taluk)</label>
            <input
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.location ? 'border-red-400' : 'border-gray-200'
              }`}
              value={form.location}
              onChange={(e) => handleChange('location', e.target.value)}
            />
            {errors.location && <p className="mt-1 text-xs text-red-600">{errors.location}</p>}
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Mobile Number</label>
            <input
              className={`w-full rounded-lg border px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 ${
                errors.mobile ? 'border-red-400' : 'border-gray-200'
              }`}
              value={form.mobile}
              onChange={(e) => handleChange('mobile', e.target.value)}
              maxLength={10}
            />
            {errors.mobile && <p className="mt-1 text-xs text-red-600">{errors.mobile}</p>}
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-gray-700 mb-1">Notes (optional)</label>
            <textarea
              rows={3}
              className="w-full rounded-lg border border-gray-200 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500"
              value={form.notes}
              onChange={(e) => handleChange('notes', e.target.value)}
            />
          </div>

          <div className="md:col-span-2 flex flex-wrap gap-3 mt-2">
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full bg-green-600 text-white text-sm font-semibold shadow-sm hover:bg-green-700 disabled:opacity-60"
            >
              {submitting ? 'Saving…' : 'Submit to SQLite'}
            </button>
            <button
              type="button"
              onClick={handleFetch}
              disabled={loadingRows}
              className="inline-flex items-center justify-center px-5 py-2.5 rounded-full border border-green-600 text-green-700 text-sm font-semibold bg-white hover:bg-green-50 disabled:opacity-60"
            >
              {loadingRows ? 'Loading…' : 'Fetch SQLite Data'}
            </button>
          </div>
        </form>
      </div>

      {/* Data table */}
      {rows.length > 0 && (
        <div className="bg-green-50 border border-green-100 rounded-xl shadow-inner p-5">
          <h3 className="text-sm font-semibold text-green-800 mb-3">Stored Entries</h3>
          <div className="overflow-x-auto">
            <table className="min-w-full text-xs text-left text-gray-700">
              <thead className="bg-green-100 text-green-900">
                <tr>
                  <th className="px-3 py-2">ID</th>
                  <th className="px-3 py-2">Name</th>
                  <th className="px-3 py-2">Crop</th>
                  <th className="px-3 py-2">Location</th>
                  <th className="px-3 py-2">Mobile</th>
                  <th className="px-3 py-2">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-green-100">
                {rows.map((row) => (
                  <tr key={row.id} className="hover:bg-green-100/60">
                    <td className="px-3 py-2 align-top">{row.id}</td>
                    <td className="px-3 py-2 align-top">{row.name}</td>
                    <td className="px-3 py-2 align-top">{row.crop}</td>
                    <td className="px-3 py-2 align-top">{row.location}</td>
                    <td className="px-3 py-2 align-top">{row.mobile}</td>
                    <td className="px-3 py-2 align-top">{row.notes}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestSQLiteForm;
