import { useState, useEffect } from 'react';
import { MdAdd, MdTableRestaurant, MdPeople, MdEdit, MdDelete } from 'react-icons/md';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const STATUS_OPTIONS = ['available', 'occupied', 'reserved'];

export default function Tables() {
  const { isAdmin } = useAuth();
  const { showToast } = useToast();

  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTable, setEditingTable] = useState(null);
  const [form, setForm] = useState({ tableNumber: '', capacity: 4 });
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchTables();
  }, []);

  const fetchTables = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/tables');
      setTables(data.tables || data.data || data || []);
    } catch (err) {
      showToast('Failed to load tables', 'error');
    } finally {
      setLoading(false);
    }
  };

  const openAddModal = () => {
    setEditingTable(null);
    setForm({ tableNumber: '', capacity: 4 });
    setModalOpen(true);
  };

  const openEditModal = (table) => {
    setEditingTable(table);
    setForm({
      tableNumber: table.tableNumber || table.number || '',
      capacity: table.capacity || 4,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.tableNumber) {
      showToast('Please enter a table number', 'warning');
      return;
    }
    setSaving(true);
    try {
      if (editingTable) {
        await api.put(`/api/tables/${editingTable._id || editingTable.id}`, {
          tableNumber: Number(form.tableNumber),
          capacity: Number(form.capacity),
        });
        showToast('Table updated', 'success');
      } else {
        await api.post('/api/tables', {
          tableNumber: Number(form.tableNumber),
          capacity: Number(form.capacity),
        });
        showToast('Table added', 'success');
      }
      setModalOpen(false);
      fetchTables();
    } catch (err) {
      showToast(err.message || 'Failed to save table', 'error');
    } finally {
      setSaving(false);
    }
  };

  const updateStatus = async (table, status) => {
    try {
      await api.patch(`/api/tables/${table._id || table.id}`, { status });
      setTables((prev) =>
        prev.map((t) =>
          (t._id || t.id) === (table._id || table.id) ? { ...t, status } : t
        )
      );
      showToast(`Table ${table.tableNumber || table.number} → ${status}`, 'info');
    } catch (err) {
      showToast(err.message || 'Failed to update status', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/tables/${deleteTarget._id || deleteTarget.id}`);
      showToast('Table deleted', 'success');
      setDeleteTarget(null);
      fetchTables();
    } catch (err) {
      showToast(err.message || 'Failed to delete table', 'error');
    }
  };

  const counts = {
    available: tables.filter((t) => t.status === 'available').length,
    occupied: tables.filter((t) => t.status === 'occupied').length,
    reserved: tables.filter((t) => t.status === 'reserved').length,
  };

  if (loading) return <LoadingSpinner message="Loading tables..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Table Management</h2>
        {isAdmin && (
          <button className="btn btn-primary" onClick={openAddModal}>
            <MdAdd /> Add Table
          </button>
        )}
      </div>

      <div className="status-legend">
        <div className="status-legend-item">
          <span className="status-dot available" />
          Available ({counts.available})
        </div>
        <div className="status-legend-item">
          <span className="status-dot occupied" />
          Occupied ({counts.occupied})
        </div>
        <div className="status-legend-item">
          <span className="status-dot reserved" />
          Reserved ({counts.reserved})
        </div>
      </div>

      {tables.length === 0 ? (
        <EmptyState
          icon={MdTableRestaurant}
          title="No tables yet"
          message="Add your first table to get started"
          actionLabel={isAdmin ? 'Add Table' : undefined}
          onAction={isAdmin ? openAddModal : undefined}
        />
      ) : (
        <div className="tables-grid">
          {tables.map((table) => {
            const status = (table.status || 'available').toLowerCase();
            const num = table.tableNumber || table.number;
            return (
              <div key={table._id || table.id} className={`table-card ${status}`}>
                <div className="table-card-number">#{num}</div>
                <div className="table-card-capacity">
                  <MdPeople /> {table.capacity} seats
                </div>
                <span className={`badge badge-${status === 'available' ? 'success' : status === 'occupied' ? 'danger' : 'warning'}`}>
                  {status}
                </span>

                <div className="flex gap-sm justify-center" style={{ marginTop: '1rem' }}>
                  {STATUS_OPTIONS.filter((s) => s !== status).map((s) => (
                    <button
                      key={s}
                      className="btn btn-ghost btn-sm"
                      onClick={() => updateStatus(table, s)}
                      style={{ textTransform: 'capitalize', fontSize: '0.7rem' }}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {isAdmin && (
                  <div className="flex gap-sm justify-center" style={{ marginTop: '0.5rem' }}>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => openEditModal(table)}
                    >
                      <MdEdit />
                    </button>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => setDeleteTarget(table)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <MdDelete />
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingTable ? 'Edit Table' : 'Add Table'}
        size="sm"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Table Number</label>
            <input
              type="number"
              className="form-input"
              value={form.tableNumber}
              onChange={(e) => setForm({ ...form, tableNumber: e.target.value })}
              placeholder="e.g. 1"
              min="1"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Capacity (seats)</label>
            <input
              type="number"
              className="form-input"
              value={form.capacity}
              onChange={(e) => setForm({ ...form, capacity: e.target.value })}
              min="1"
              max="20"
              required
            />
          </div>
          <div className="modal-footer" style={{ padding: '1rem 0 0', border: 'none' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingTable ? 'Update' : 'Add Table'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Delete Table"
        message={`Are you sure you want to delete Table #${deleteTarget?.tableNumber || deleteTarget?.number}?`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
