import { useState, useEffect } from 'react';
import {
  MdAdd, MdEdit, MdDelete, MdPeople, MdEmail, MdPhone,
  MdCalendarToday, MdAttachMoney,
} from 'react-icons/md';
import api from '../utils/api';
import { useToast } from '../components/Toast';
import { formatDate, formatCurrency, getInitials, getStatusBadgeClass } from '../utils/helpers';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const defaultForm = {
  name: '',
  email: '',
  phone: '',
  role: 'cashier',
  salary: '',
  password: '',
};

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];

export default function Employees() {
  const { showToast } = useToast();

  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [showSchedule, setShowSchedule] = useState(false);

  useEffect(() => {
    fetchEmployees();
  }, []);

  const fetchEmployees = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/employees');
      setEmployees(data.employees || data.data || data || []);
    } catch (err) {
      showToast('Failed to load employees', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingEmployee(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEditModal = (emp) => {
    setEditingEmployee(emp);
    setForm({
      name: emp.name || '',
      email: emp.email || '',
      phone: emp.phone || '',
      role: emp.role || 'cashier',
      salary: emp.salary?.toString() || '',
      password: '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email) {
      showToast('Please fill in name and email', 'warning');
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name,
        email: form.email,
        phone: form.phone,
        role: form.role,
        salary: Number(form.salary) || 0,
      };

      if (editingEmployee) {
        if (form.password) payload.password = form.password;
        await api.put(`/api/employees/${editingEmployee._id || editingEmployee.id}`, payload);
        showToast('Employee updated', 'success');
      } else {
        payload.password = form.password || 'password123';
        await api.post('/api/employees', payload);
        showToast('Employee added', 'success');
      }
      setModalOpen(false);
      fetchEmployees();
    } catch (err) {
      showToast(err.message || 'Failed to save employee', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/employees/${deleteTarget._id || deleteTarget.id}`);
      showToast('Employee removed', 'success');
      setDeleteTarget(null);
      fetchEmployees();
    } catch (err) {
      showToast(err.message || 'Failed to remove employee', 'error');
    }
  };

  const toggleActive = async (emp) => {
    try {
      await api.patch(`/api/employees/${emp._id || emp.id}`, {
        isActive: !emp.isActive,
      });
      setEmployees((prev) =>
        prev.map((e) =>
          (e._id || e.id) === (emp._id || emp.id)
            ? { ...e, isActive: !e.isActive }
            : e
        )
      );
      showToast(`${emp.name} ${!emp.isActive ? 'activated' : 'deactivated'}`, 'info');
    } catch (err) {
      showToast('Failed to update status', 'error');
    }
  };

  // Mock shift data for display
  const getShiftForDay = (empIdx, dayIdx) => {
    const shifts = ['Morning', 'Afternoon', 'Evening', null];
    const idx = (empIdx * 3 + dayIdx * 2) % shifts.length;
    return shifts[idx];
  };

  const getShiftClass = (shift) => {
    if (!shift) return '';
    const map = { Morning: 'shift-morning', Afternoon: 'shift-afternoon', Evening: 'shift-evening' };
    return map[shift] || '';
  };

  if (loading) return <LoadingSpinner message="Loading employees..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Employee Management</h2>
        <div className="page-header-actions">
          <button
            className={`btn ${showSchedule ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setShowSchedule(!showSchedule)}
          >
            <MdCalendarToday /> {showSchedule ? 'Hide Schedule' : 'Shift Schedule'}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            <MdAdd /> Add Employee
          </button>
        </div>
      </div>

      {employees.length === 0 ? (
        <EmptyState
          icon={MdPeople}
          title="No employees yet"
          message="Add your first employee to get started"
          actionLabel="Add Employee"
          onAction={openAddModal}
        />
      ) : (
        <div className="employee-grid">
          {employees.map((emp) => (
            <div key={emp._id || emp.id} className="employee-card">
              <div className="employee-card-header">
                <div className="employee-avatar">{getInitials(emp.name)}</div>
                <div className="employee-card-info">
                  <h4 className="employee-card-name">{emp.name}</h4>
                  <span className="employee-card-email">{emp.email}</span>
                </div>
                <span className={`badge ${getStatusBadgeClass(emp.role)}`}>
                  {emp.role}
                </span>
              </div>

              <div className="employee-card-details">
                <span className="employee-detail-label">
                  <MdPhone style={{ fontSize: '0.85rem', verticalAlign: 'middle' }} /> Phone
                </span>
                <span className="employee-detail-value">{emp.phone || '—'}</span>

                <span className="employee-detail-label">
                  <MdCalendarToday style={{ fontSize: '0.85rem', verticalAlign: 'middle' }} /> Hired
                </span>
                <span className="employee-detail-value">
                  {formatDate(emp.hireDate || emp.createdAt)}
                </span>

                <span className="employee-detail-label">
                  <MdAttachMoney style={{ fontSize: '0.85rem', verticalAlign: 'middle' }} /> Salary
                </span>
                <span className="employee-detail-value">
                  {emp.salary ? formatCurrency(emp.salary) : '—'}
                </span>

                <span className="employee-detail-label">Status</span>
                <span className="employee-detail-value">
                  <label className="form-switch" style={{ verticalAlign: 'middle' }}>
                    <input
                      type="checkbox"
                      checked={emp.isActive !== false}
                      onChange={() => toggleActive(emp)}
                    />
                    <span className="form-switch-slider" />
                  </label>
                </span>
              </div>

              <div className="employee-card-actions">
                <button className="btn btn-secondary btn-sm" onClick={() => openEditModal(emp)} style={{ flex: 1 }}>
                  <MdEdit /> Edit
                </button>
                <button
                  className="btn btn-danger btn-sm btn-icon"
                  onClick={() => setDeleteTarget(emp)}
                >
                  <MdDelete />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Shift Schedule */}
      {showSchedule && employees.length > 0 && (
        <div className="animate-slideUp" style={{ marginTop: '2rem' }}>
          <h3 style={{ marginBottom: '1rem' }}>📅 Weekly Shift Schedule</h3>
          <div className="shift-grid">
            <div className="shift-cell header">Employee</div>
            {DAYS.map((d) => (
              <div key={d} className="shift-cell header">{d}</div>
            ))}
            {employees.slice(0, 8).map((emp, eIdx) => (
              <>
                <div key={`name-${eIdx}`} className="shift-cell name">
                  {emp.name?.split(' ')[0]}
                </div>
                {DAYS.map((_, dIdx) => {
                  const shift = getShiftForDay(eIdx, dIdx);
                  return (
                    <div key={`${eIdx}-${dIdx}`} className="shift-cell">
                      {shift ? (
                        <span className={`shift-cell-badge ${getShiftClass(shift)}`}>
                          {shift}
                        </span>
                      ) : (
                        <span className="text-muted text-xs">Off</span>
                      )}
                    </div>
                  );
                })}
              </>
            ))}
          </div>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingEmployee ? 'Edit Employee' : 'Add Employee'}
        size="md"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Full Name *</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="John Doe"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Email *</label>
              <input
                type="email"
                className="form-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="john@cafe.com"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input
                type="tel"
                className="form-input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
                placeholder="(555) 123-4567"
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Role</label>
              <select
                className="form-select"
                value={form.role}
                onChange={(e) => setForm({ ...form, role: e.target.value })}
              >
                <option value="cashier">Cashier</option>
                <option value="manager">Manager</option>
                <option value="admin">Admin</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Salary ($)</label>
              <input
                type="number"
                className="form-input"
                value={form.salary}
                onChange={(e) => setForm({ ...form, salary: e.target.value })}
                placeholder="3000"
                min="0"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">
              {editingEmployee ? 'New Password (leave blank to keep current)' : 'Password *'}
            </label>
            <input
              type="password"
              className="form-input"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              placeholder={editingEmployee ? '••••••••' : 'Enter password'}
              {...(!editingEmployee ? { required: true } : {})}
            />
          </div>

          <div className="modal-footer" style={{ padding: '1rem 0 0', border: 'none' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingEmployee ? 'Update' : 'Add Employee'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Remove Employee"
        message={`Are you sure you want to remove "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Remove"
        danger
      />
    </div>
  );
}
