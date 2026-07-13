import { useState, useEffect, useMemo } from 'react';
import {
  MdAdd, MdSearch, MdEdit, MdDelete, MdWarning, MdInventory,
  MdFilterList,
} from 'react-icons/md';
import api from '../utils/api';
import { useToast } from '../components/Toast';
import { formatDate } from '../utils/helpers';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const defaultForm = {
  itemName: '',
  category: 'Ingredients',
  quantity: '',
  unit: 'units',
  minimumStock: '',
  supplier: '',
};

export default function Inventory() {
  const { showToast } = useToast();

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [lowStockOnly, setLowStockOnly] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [restockTarget, setRestockTarget] = useState(null);
  const [restockQty, setRestockQty] = useState('');

  useEffect(() => {
    fetchInventory();
  }, []);

  const fetchInventory = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/inventory');
      setItems(data.inventory || data.items || data.data || data || []);
    } catch (err) {
      showToast('Failed to load inventory', 'error');
    } finally {
      setLoading(false);
    }
  };

  const filteredItems = useMemo(() => {
    let result = items;
    if (lowStockOnly) {
      result = result.filter((i) => i.quantity <= (i.minimumStock || 10));
    }
    if (search) {
      const q = search.toLowerCase();
      result = result.filter(
        (i) =>
          i.itemName?.toLowerCase().includes(q) ||
          i.name?.toLowerCase().includes(q) ||
          i.category?.toLowerCase().includes(q) ||
          i.supplier?.toLowerCase().includes(q)
      );
    }
    return result;
  }, [items, lowStockOnly, search]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      itemName: item.itemName || item.name || '',
      category: item.category || 'Ingredients',
      quantity: item.quantity?.toString() || '',
      unit: item.unit || 'units',
      minimumStock: (item.minimumStock || item.minStock || '').toString(),
      supplier: item.supplier || '',
    });
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.itemName || !form.quantity) {
      showToast('Please fill in item name and quantity', 'warning');
      return;
    }
    setSaving(true);
    try {
      const payload = {
        itemName: form.itemName,
        category: form.category,
        quantity: Number(form.quantity),
        unit: form.unit,
        minimumStock: Number(form.minimumStock) || 10,
        supplier: form.supplier,
      };

      if (editingItem) {
        await api.put(`/api/inventory/${editingItem._id || editingItem.id}`, payload);
        showToast('Item updated', 'success');
      } else {
        await api.post('/api/inventory', payload);
        showToast('Item added', 'success');
      }
      setModalOpen(false);
      fetchInventory();
    } catch (err) {
      showToast(err.message || 'Failed to save item', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleRestock = async () => {
    if (!restockTarget || !restockQty) return;
    try {
      await api.patch(`/api/inventory/${restockTarget._id || restockTarget.id}/restock`, {
        quantity: Number(restockQty),
      });
      showToast(`Restocked ${restockTarget.itemName || restockTarget.name}`, 'success');
      setRestockTarget(null);
      setRestockQty('');
      fetchInventory();
    } catch (err) {
      showToast(err.message || 'Failed to restock', 'error');
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/inventory/${deleteTarget._id || deleteTarget.id}`);
      showToast('Item deleted', 'success');
      setDeleteTarget(null);
      fetchInventory();
    } catch (err) {
      showToast(err.message || 'Failed to delete', 'error');
    }
  };

  const getStockLevel = (item) => {
    const min = item.minimumStock || item.minStock || 10;
    const pct = Math.min((item.quantity / min) * 100, 100);
    const level = pct <= 30 ? 'low' : pct <= 70 ? 'medium' : 'high';
    return { pct, level };
  };

  if (loading) return <LoadingSpinner message="Loading inventory..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Inventory</h2>
        <div className="page-header-actions">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search inventory..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ width: 220 }}
            />
          </div>
          <button
            className={`btn ${lowStockOnly ? 'btn-danger' : 'btn-secondary'}`}
            onClick={() => setLowStockOnly(!lowStockOnly)}
          >
            <MdFilterList /> {lowStockOnly ? 'Show All' : 'Low Stock'}
          </button>
          <button className="btn btn-primary" onClick={openAddModal}>
            <MdAdd /> Add Item
          </button>
        </div>
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={MdInventory}
          title="No inventory items"
          message={
            lowStockOnly
              ? 'All items are well stocked!'
              : 'Add your first inventory item'
          }
          actionLabel="Add Item"
          onAction={openAddModal}
        />
      ) : (
        <div className="data-table-wrapper">
          <table className="data-table">
            <thead>
              <tr>
                <th>Item</th>
                <th>Category</th>
                <th>Stock Level</th>
                <th>Quantity</th>
                <th>Min. Stock</th>
                <th>Supplier</th>
                <th>Last Restocked</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filteredItems.map((item) => {
                const { pct, level } = getStockLevel(item);
                const isLow = item.quantity <= (item.minimumStock || item.minStock || 10);
                const name = item.itemName || item.name;
                return (
                  <tr key={item._id || item.id} style={isLow ? { background: 'rgba(239,68,68,0.05)' } : {}}>
                    <td>
                      <span style={{ fontWeight: 600 }}>{name}</span>
                      {isLow && (
                        <span className="badge badge-danger" style={{ marginLeft: '0.5rem' }}>
                          <MdWarning style={{ fontSize: '0.7rem' }} /> Low
                        </span>
                      )}
                    </td>
                    <td>
                      <span className="badge badge-neutral">{item.category}</span>
                    </td>
                    <td style={{ minWidth: 120 }}>
                      <div className="progress-bar-wrapper">
                        <div
                          className={`progress-bar ${level}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </td>
                    <td style={{ fontWeight: 600 }}>
                      {item.quantity} {item.unit || 'units'}
                    </td>
                    <td>{item.minimumStock || item.minStock || 10}</td>
                    <td className="text-muted">{item.supplier || '—'}</td>
                    <td className="text-muted text-sm">
                      {formatDate(item.lastRestocked || item.updatedAt)}
                    </td>
                    <td>
                      <div className="flex gap-sm">
                        <button
                          className="btn btn-success btn-sm"
                          onClick={() => {
                            setRestockTarget(item);
                            setRestockQty('');
                          }}
                        >
                          Restock
                        </button>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => openEditModal(item)}
                        >
                          <MdEdit />
                        </button>
                        <button
                          className="btn btn-ghost btn-icon btn-sm"
                          onClick={() => setDeleteTarget(item)}
                          style={{ color: 'var(--danger)' }}
                        >
                          <MdDelete />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Inventory Item' : 'Add Inventory Item'}
        size="md"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Item Name *</label>
            <input
              type="text"
              className="form-input"
              value={form.itemName}
              onChange={(e) => setForm({ ...form, itemName: e.target.value })}
              placeholder="e.g. Coffee Beans"
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Category</label>
              <select
                className="form-select"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                <option>Ingredients</option>
                <option>Beverages</option>
                <option>Dairy</option>
                <option>Bakery</option>
                <option>Supplies</option>
                <option>Other</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Unit</label>
              <select
                className="form-select"
                value={form.unit}
                onChange={(e) => setForm({ ...form, unit: e.target.value })}
              >
                <option value="units">Units</option>
                <option value="kg">Kg</option>
                <option value="g">Grams</option>
                <option value="L">Liters</option>
                <option value="ml">mL</option>
                <option value="pcs">Pieces</option>
                <option value="bags">Bags</option>
                <option value="boxes">Boxes</option>
              </select>
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Quantity *</label>
              <input
                type="number"
                className="form-input"
                value={form.quantity}
                onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                min="0"
                required
              />
            </div>
            <div className="form-group">
              <label className="form-label">Minimum Stock</label>
              <input
                type="number"
                className="form-input"
                value={form.minimumStock}
                onChange={(e) => setForm({ ...form, minimumStock: e.target.value })}
                min="0"
                placeholder="10"
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Supplier</label>
            <input
              type="text"
              className="form-input"
              value={form.supplier}
              onChange={(e) => setForm({ ...form, supplier: e.target.value })}
              placeholder="Supplier name"
            />
          </div>

          <div className="modal-footer" style={{ padding: '1rem 0 0', border: 'none' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setModalOpen(false)}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingItem ? 'Update' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Restock Modal */}
      <Modal
        isOpen={!!restockTarget}
        onClose={() => setRestockTarget(null)}
        title={`Restock: ${restockTarget?.itemName || restockTarget?.name || ''}`}
        size="sm"
      >
        <div className="form-group">
          <label className="form-label">
            Quantity to add ({restockTarget?.unit || 'units'})
          </label>
          <input
            type="number"
            className="form-input"
            value={restockQty}
            onChange={(e) => setRestockQty(e.target.value)}
            min="1"
            placeholder="Enter quantity"
            autoFocus
          />
          <p className="text-muted text-xs" style={{ marginTop: '0.35rem' }}>
            Current stock: {restockTarget?.quantity} {restockTarget?.unit || 'units'}
          </p>
        </div>
        <div className="modal-footer" style={{ padding: '1rem 0 0', border: 'none' }}>
          <button className="btn btn-ghost" onClick={() => setRestockTarget(null)}>
            Cancel
          </button>
          <button
            className="btn btn-success"
            onClick={handleRestock}
            disabled={!restockQty}
          >
            Restock
          </button>
        </div>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Delete Inventory Item"
        message={`Are you sure you want to delete "${deleteTarget?.itemName || deleteTarget?.name}"?`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
