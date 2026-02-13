import React, { useState } from 'react';
import { Database, CheckCircle2, AlertCircle } from 'lucide-react';
import { insertTestForm, fetchTestFormData } from '../../services/mysqlFormService';

function TestMySQLForm() {
  const [form, setForm] = useState({
    name: '',
    crop: '',
    location: '',
    mobile: '',
    notes: '',
  });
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
      const res = await insertTestForm(form);
      setToast({ type: 'success', message: res.message || 'Details added successfully!' });
      setForm({ name: '', crop: '', location: '', mobile: '', notes: '' });
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        'MySQL connection failed — please start XAMPP MySQL service.';
      setToast({ type: 'error', message: msg });
    } finally {
      setSubmitting(false);
    }
  };

  const handleFetch = async () => {
    setLoadingRows(true);
    setToast(null);
    try {
      const res = await fetchTestFormData();
      setRows(res.data || []);
    } catch (err) {
      const msg =
        err.response?.data?.error ||
        'MySQL connection failed — please start XAMPP MySQL service.';
      setToast({ type: 'error', message: msg });
    } finally {
      setLoadingRows(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="card shadow-sm border-0">
        <div className="card-body border-start border-4 border-success d-flex align-items-center">
          <Database className="me-2 text-success" />
          <div>
            <h2 className="h5 fw-bold mb-0">Test MySQL Form</h2>
            <small className="text-muted">
              Simple farmer contact form stored in XAMPP MySQL (farmer_app.test_form).
            </small>
          </div>
        </div>
      </div>

      {toast && (
        <div
          className={`alert d-flex align-items-center ${
            toast.type === 'success' ? 'alert-success' : 'alert-danger'
          }`}
          role="alert"
        >
          {toast.type === 'success' ? (
            <CheckCircle2 className="me-2" size={18} />
          ) : (
            <AlertCircle className="me-2" size={18} />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <div className="card shadow-sm">
        <div className="card-body">
          <form onSubmit={handleSubmit} noValidate className="row g-3">
            <div className="col-md-6">
              <label className="form-label">Full Name</label>
              <input
                className={`form-control ${errors.name ? 'is-invalid' : ''}`}
                value={form.name}
                onChange={(e) => handleChange('name', e.target.value)}
              />
              {errors.name && <div className="invalid-feedback">{errors.name}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">Crop Name</label>
              <input
                className={`form-control ${errors.crop ? 'is-invalid' : ''}`}
                value={form.crop}
                onChange={(e) => handleChange('crop', e.target.value)}
              />
              {errors.crop && <div className="invalid-feedback">{errors.crop}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">Location (Village / Taluk)</label>
              <input
                className={`form-control ${errors.location ? 'is-invalid' : ''}`}
                value={form.location}
                onChange={(e) => handleChange('location', e.target.value)}
              />
              {errors.location && <div className="invalid-feedback">{errors.location}</div>}
            </div>
            <div className="col-md-6">
              <label className="form-label">Mobile Number</label>
              <input
                className={`form-control ${errors.mobile ? 'is-invalid' : ''}`}
                value={form.mobile}
                onChange={(e) => handleChange('mobile', e.target.value)}
                maxLength={10}
              />
              {errors.mobile && <div className="invalid-feedback">{errors.mobile}</div>}
            </div>
            <div className="col-12">
              <label className="form-label">Notes (optional)</label>
              <textarea
                className="form-control"
                rows={3}
                value={form.notes}
                onChange={(e) => handleChange('notes', e.target.value)}
              />
            </div>
            <div className="col-12 d-flex flex-wrap gap-2">
              <button
                type="submit"
                disabled={submitting}
                className="btn btn-success"
              >
                {submitting ? 'Saving...' : 'Submit to MySQL'}
              </button>
              <button
                type="button"
                className="btn btn-outline-success"
                onClick={handleFetch}
                disabled={loadingRows}
              >
                {loadingRows ? 'Loading…' : 'Fetch MySQL Data'}
              </button>
            </div>
          </form>
        </div>
      </div>

      {rows.length > 0 && (
        <div className="card shadow-sm" style={{ backgroundColor: '#f0fdf4' }}>
          <div className="card-body">
            <h3 className="h6 fw-bold mb-3">Stored Entries</h3>
            <div className="table-responsive">
              <table className="table table-sm align-middle">
                <thead className="table-success">
                  <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Crop</th>
                    <th>Location</th>
                    <th>Mobile</th>
                    <th>Notes</th>
                  </tr>
                </thead>
                <tbody>
                  {rows.map((row) => (
                    <tr key={row.id}>
                      <td>{row.id}</td>
                      <td>{row.name}</td>
                      <td>{row.crop}</td>
                      <td>{row.location}</td>
                      <td>{row.mobile}</td>
                      <td>{row.notes}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default TestMySQLForm;
