import { useState, useEffect, useMemo, useCallback } from 'react';
import {
  MdAdd, MdSearch, MdEdit, MdDelete, MdRestaurantMenu,
  MdCloudUpload,
} from 'react-icons/md';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { formatCurrency, debounce } from '../utils/helpers';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const CATEGORIES = ['All', 'Coffee', 'Tea', 'Desserts', 'Sandwiches', 'Beverages', 'Snacks', 'Other'];

const defaultForm = {
  name: '',
  category: 'Coffee',
  price: '',
  description: '',
  available: true,
};

export default function Menu() {
  const { isAdmin, isManager } = useAuth();
  const { showToast } = useToast();
  const canEdit = isAdmin || isManager;

  const [menuItems, setMenuItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const [form, setForm] = useState(defaultForm);
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState('');
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    fetchMenuItems();
  }, []);

  const fetchMenuItems = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/menu');
      setMenuItems(data.menuItems || data.data || data || []);
    } catch (err) {
      showToast('Failed to load menu items', 'error');
    } finally {
      setLoading(false);
    }
  };

  const debouncedSearch = useCallback(
    debounce((val) => setSearchQuery(val), 300),
    []
  );

  const filteredItems = useMemo(() => {
    let items = menuItems;
    if (selectedCategory !== 'All') {
      items = items.filter(
        (item) => item.category?.toLowerCase() === selectedCategory.toLowerCase()
      );
    }
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      items = items.filter(
        (item) =>
          item.name?.toLowerCase().includes(q) ||
          item.description?.toLowerCase().includes(q)
      );
    }
    return items;
  }, [menuItems, selectedCategory, searchQuery]);

  const openAddModal = () => {
    setEditingItem(null);
    setForm(defaultForm);
    setImageFile(null);
    setImagePreview('');
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItem(item);
    setForm({
      name: item.name || '',
      category: item.category || 'Coffee',
      price: item.price?.toString() || '',
      description: item.description || '',
      available: item.available !== false,
    });
    setImageFile(null);
    setImagePreview(item.image ? `/uploads/${item.image}` : '');
    setModalOpen(true);
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price) {
      showToast('Please fill in name and price', 'warning');
      return;
    }

    setSaving(true);
    try {
      const formData = new FormData();
      formData.append('name', form.name);
      formData.append('category', form.category);
      formData.append('price', parseFloat(form.price));
      formData.append('description', form.description);
      formData.append('available', form.available);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      if (editingItem) {
        await api.put(`/api/menu/${editingItem._id || editingItem.id}`, formData);
        showToast('Menu item updated successfully', 'success');
      } else {
        await api.post('/api/menu', formData);
        showToast('Menu item added successfully', 'success');
      }

      setModalOpen(false);
      fetchMenuItems();
    } catch (err) {
      showToast(err.message || 'Failed to save menu item', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/menu/${deleteTarget._id || deleteTarget.id}`);
      showToast('Menu item deleted', 'success');
      setDeleteTarget(null);
      fetchMenuItems();
    } catch (err) {
      showToast(err.message || 'Failed to delete item', 'error');
    }
  };

  const toggleAvailability = async (item) => {
    try {
      await api.patch(`/api/menu/${item._id || item.id}`, {
        available: !item.available,
      });
      setMenuItems((prev) =>
        prev.map((m) =>
          (m._id || m.id) === (item._id || item.id)
            ? { ...m, available: !m.available }
            : m
        )
      );
      showToast(`${item.name} ${!item.available ? 'enabled' : 'disabled'}`, 'info');
    } catch (err) {
      showToast('Failed to update availability', 'error');
    }
  };

  const getCategoryEmoji = (cat) => {
    const map = {
      coffee: '☕', tea: '🍵', desserts: '🍰', sandwiches: '🥪',
      beverages: '🥤', snacks: '🍿', other: '🍽️',
    };
    return map[cat?.toLowerCase()] || '🍽️';
  };

  if (loading) return <LoadingSpinner message="Loading menu..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Menu Management</h2>
        <div className="page-header-actions">
          <div className="search-input-wrapper">
            <MdSearch className="search-icon" />
            <input
              type="text"
              className="form-input search-input"
              placeholder="Search menu items..."
              onChange={(e) => debouncedSearch(e.target.value)}
              style={{ width: 240 }}
            />
          </div>
          {canEdit && (
            <button className="btn btn-primary" onClick={openAddModal}>
              <MdAdd /> Add Item
            </button>
          )}
        </div>
      </div>

      <div className="tabs">
        {CATEGORIES.map((cat) => (
          <button
            key={cat}
            className={`tab-btn ${selectedCategory === cat ? 'active' : ''}`}
            onClick={() => setSelectedCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {filteredItems.length === 0 ? (
        <EmptyState
          icon={MdRestaurantMenu}
          title="No menu items found"
          message={
            searchQuery
              ? 'Try a different search term'
              : 'Add your first menu item to get started'
          }
          actionLabel={canEdit ? 'Add Item' : undefined}
          onAction={canEdit ? openAddModal : undefined}
        />
      ) : (
        <div className="menu-grid">
          {filteredItems.map((item) => (
            <div key={item._id || item.id} className="menu-card">
              {item.image ? (
                <img
                  src={`/uploads/${item.image}`}
                  alt={item.name}
                  className="menu-card-image"
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.nextSibling && (e.target.nextSibling.style.display = 'flex');
                  }}
                />
              ) : null}
              <div
                className="menu-card-image-placeholder"
                style={{ display: item.image ? 'none' : 'flex' }}
              >
                {getCategoryEmoji(item.category)}
              </div>
              <div className="menu-card-body">
                <div className="menu-card-top">
                  <div>
                    <h4 className="menu-card-name">{item.name}</h4>
                    <span className="badge badge-neutral" style={{ marginTop: 4 }}>
                      {item.category}
                    </span>
                  </div>
                  <span className="menu-card-price">
                    {formatCurrency(item.price)}
                  </span>
                </div>
                {item.description && (
                  <p className="menu-card-desc">{item.description}</p>
                )}
                <div className="menu-card-footer">
                  {canEdit && (
                    <label className="form-switch">
                      <input
                        type="checkbox"
                        checked={item.available !== false}
                        onChange={() => toggleAvailability(item)}
                      />
                      <span className="form-switch-slider" />
                    </label>
                  )}
                  {!canEdit && (
                    <span
                      className={`badge ${
                        item.available !== false ? 'badge-success' : 'badge-danger'
                      }`}
                    >
                      {item.available !== false ? 'Available' : 'Unavailable'}
                    </span>
                  )}
                  {canEdit && (
                    <div className="menu-card-actions">
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => openEditModal(item)}
                        title="Edit"
                      >
                        <MdEdit />
                      </button>
                      <button
                        className="btn btn-ghost btn-icon btn-sm"
                        onClick={() => setDeleteTarget(item)}
                        title="Delete"
                        style={{ color: 'var(--danger)' }}
                      >
                        <MdDelete />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingItem ? 'Edit Menu Item' : 'Add Menu Item'}
        size="md"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Name *</label>
            <input
              type="text"
              className="form-input"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              placeholder="Item name"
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
                {CATEGORIES.filter((c) => c !== 'All').map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Price ($) *</label>
              <input
                type="number"
                className="form-input"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="0.00"
                step="0.01"
                min="0"
                required
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Description</label>
            <textarea
              className="form-textarea"
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Describe this item..."
              rows={3}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Image</label>
            <div className="image-upload-wrapper">
              <input
                type="file"
                accept="image/*"
                onChange={handleImageChange}
              />
              <div className="upload-icon"><MdCloudUpload /></div>
              <p>Click or drag to upload image</p>
            </div>
            {imagePreview && (
              <img src={imagePreview} alt="Preview" className="image-preview" />
            )}
          </div>

          <div className="form-group">
            <label className="form-checkbox">
              <input
                type="checkbox"
                checked={form.available}
                onChange={(e) => setForm({ ...form, available: e.target.checked })}
              />
              <span>Available for ordering</span>
            </label>
          </div>

          <div className="modal-footer" style={{ padding: '1rem 0 0', border: 'none' }}>
            <button
              type="button"
              className="btn btn-ghost"
              onClick={() => setModalOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn btn-primary" disabled={saving}>
              {saving ? 'Saving...' : editingItem ? 'Update Item' : 'Add Item'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete Confirm */}
      <ConfirmDialog
        isOpen={!!deleteTarget}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
        title="Delete Menu Item"
        message={`Are you sure you want to delete "${deleteTarget?.name}"? This action cannot be undone.`}
        confirmText="Delete"
        danger
      />
    </div>
  );
}
