import { useState, useEffect, useMemo } from 'react';
import {
  MdAdd, MdSearch, MdRemove, MdDelete, MdReceipt,
  MdPrint, MdArrowForward, MdCancel, MdLocalDining,
  MdDeliveryDining, MdTakeoutDining, MdClose,
} from 'react-icons/md';
import api from '../utils/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../components/Toast';
import { formatCurrency, formatTime, getStatusBadgeClass, getOrderTypeIcon } from '../utils/helpers';
import Modal from '../components/Modal';
import ConfirmDialog from '../components/ConfirmDialog';
import LoadingSpinner from '../components/LoadingSpinner';
import EmptyState from '../components/EmptyState';

const ORDER_STATUSES = ['pending', 'preparing', 'ready', 'completed'];

const STATUS_NEXT = {
  pending: 'preparing',
  preparing: 'ready',
  ready: 'completed',
};

const STATUS_ACTION_LABELS = {
  pending: 'Start Preparing',
  preparing: 'Mark Ready',
  ready: 'Complete',
};

export default function Orders() {
  const { isAdmin, isManager } = useAuth();
  const { showToast } = useToast();
  const canManage = isAdmin || isManager;

  const [activeTab, setActiveTab] = useState('active');
  const [orders, setOrders] = useState([]);
  const [menuItems, setMenuItems] = useState([]);
  const [tables, setTables] = useState([]);
  const [loading, setLoading] = useState(true);

  // New order state
  const [orderType, setOrderType] = useState('dine-in');
  const [selectedTable, setSelectedTable] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [cart, setCart] = useState([]);
  const [paymentMethod, setPaymentMethod] = useState('cash');
  const [notes, setNotes] = useState('');
  const [menuSearch, setMenuSearch] = useState('');
  const [placing, setPlacing] = useState(false);

  // Order detail
  const [detailOrder, setDetailOrder] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);

  useEffect(() => {
    fetchOrders();
    fetchMenuItems();
    fetchTables();
  }, []);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await api.get('/api/orders');
      setOrders(data.orders || data.data || data || []);
    } catch (err) {
      showToast('Failed to load orders', 'error');
    } finally {
      setLoading(false);
    }
  };

  const fetchMenuItems = async () => {
    try {
      const data = await api.get('/api/menu');
      const items = data.menuItems || data.data || data || [];
      setMenuItems(items.filter((i) => i.available !== false));
    } catch (err) {
      console.error('Failed to load menu:', err);
    }
  };

  const fetchTables = async () => {
    try {
      const data = await api.get('/api/tables');
      setTables(data.tables || data.data || data || []);
    } catch (err) {
      console.error('Failed to load tables:', err);
    }
  };

  const availableTables = tables.filter(
    (t) => t.status === 'available' || t.status === 'Available'
  );

  const filteredMenu = useMemo(() => {
    if (!menuSearch) return menuItems;
    const q = menuSearch.toLowerCase();
    return menuItems.filter((i) =>
      i.name?.toLowerCase().includes(q) || i.category?.toLowerCase().includes(q)
    );
  }, [menuItems, menuSearch]);

  // Cart operations
  const addToCart = (item) => {
    setCart((prev) => {
      const idx = prev.findIndex((c) => (c._id || c.id) === (item._id || item.id));
      if (idx >= 0) {
        const updated = [...prev];
        updated[idx] = { ...updated[idx], quantity: updated[idx].quantity + 1 };
        return updated;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
  };

  const updateCartQty = (itemId, delta) => {
    setCart((prev) => {
      return prev
        .map((c) => {
          if ((c._id || c.id) === itemId) {
            return { ...c, quantity: c.quantity + delta };
          }
          return c;
        })
        .filter((c) => c.quantity > 0);
    });
  };

  const removeFromCart = (itemId) => {
    setCart((prev) => prev.filter((c) => (c._id || c.id) !== itemId));
  };

  const cartTotal = cart.reduce((sum, c) => sum + c.price * c.quantity, 0);

  const placeOrder = async () => {
    if (cart.length === 0) {
      showToast('Please add items to your order', 'warning');
      return;
    }
    if (orderType === 'dine-in' && !selectedTable) {
      showToast('Please select a table', 'warning');
      return;
    }

    setPlacing(true);
    try {
      const orderData = {
        orderType,
        items: cart.map((c) => ({
          menuItem: c._id || c.id,
          name: c.name,
          quantity: c.quantity,
          price: c.price,
        })),
        paymentMethod,
        notes,
        totalAmount: cartTotal,
      };

      if (orderType === 'dine-in') {
        orderData.tableNumber = selectedTable;
      }
      if (orderType === 'delivery') {
        orderData.customerName = customerName;
        orderData.deliveryAddress = deliveryAddress;
        orderData.customerPhone = customerPhone;
      }
      if (orderType === 'takeaway') {
        orderData.customerName = customerName;
      }

      await api.post('/api/orders', orderData);
      showToast('Order placed successfully!', 'success');

      // Reset form
      setCart([]);
      setNotes('');
      setSelectedTable('');
      setCustomerName('');
      setDeliveryAddress('');
      setCustomerPhone('');
      setActiveTab('active');
      fetchOrders();
      fetchTables();
    } catch (err) {
      showToast(err.message || 'Failed to place order', 'error');
    } finally {
      setPlacing(false);
    }
  };

  const updateOrderStatus = async (order, newStatus) => {
    try {
      await api.patch(`/api/orders/${order._id || order.id}`, { status: newStatus });
      showToast(`Order updated to ${newStatus}`, 'success');
      fetchOrders();
    } catch (err) {
      showToast(err.message || 'Failed to update order', 'error');
    }
  };

  const cancelOrder = async () => {
    if (!cancelTarget) return;
    try {
      await api.patch(`/api/orders/${cancelTarget._id || cancelTarget.id}`, {
        status: 'cancelled',
      });
      showToast('Order cancelled', 'success');
      setCancelTarget(null);
      fetchOrders();
    } catch (err) {
      showToast(err.message || 'Failed to cancel order', 'error');
    }
  };

  const handlePrint = (order) => {
    setDetailOrder(order);
    setTimeout(() => window.print(), 300);
  };

  const ordersByStatus = (status) =>
    orders.filter((o) => o.status?.toLowerCase() === status);

  if (loading) return <LoadingSpinner message="Loading orders..." />;

  return (
    <div className="animate-fadeIn">
      <div className="page-header">
        <h2>Orders</h2>
        <div className="page-header-actions">
          <div className="tabs" style={{ marginBottom: 0 }}>
            <button
              className={`tab-btn ${activeTab === 'new' ? 'active' : ''}`}
              onClick={() => setActiveTab('new')}
            >
              <MdAdd style={{ marginRight: 4 }} /> New Order
            </button>
            <button
              className={`tab-btn ${activeTab === 'active' ? 'active' : ''}`}
              onClick={() => setActiveTab('active')}
            >
              <MdReceipt style={{ marginRight: 4 }} /> Active Orders
            </button>
          </div>
        </div>
      </div>

      {activeTab === 'new' ? (
        /* ===== NEW ORDER ===== */
        <div className="order-layout">
          <div className="order-menu-section">
            {/* Order Type */}
            <div className="tabs">
              <button
                className={`tab-btn ${orderType === 'dine-in' ? 'active' : ''}`}
                onClick={() => setOrderType('dine-in')}
              >
                <MdLocalDining style={{ marginRight: 4 }} /> Dine-in
              </button>
              <button
                className={`tab-btn ${orderType === 'takeaway' ? 'active' : ''}`}
                onClick={() => setOrderType('takeaway')}
              >
                <MdTakeoutDining style={{ marginRight: 4 }} /> Takeaway
              </button>
              <button
                className={`tab-btn ${orderType === 'delivery' ? 'active' : ''}`}
                onClick={() => setOrderType('delivery')}
              >
                <MdDeliveryDining style={{ marginRight: 4 }} /> Delivery
              </button>
            </div>

            {/* Conditional fields */}
            {orderType === 'dine-in' && (
              <div className="form-group">
                <label className="form-label">Select Table</label>
                <select
                  className="form-select"
                  value={selectedTable}
                  onChange={(e) => setSelectedTable(e.target.value)}
                >
                  <option value="">-- Select a table --</option>
                  {availableTables.map((t) => (
                    <option key={t._id || t.id} value={t.tableNumber || t.number}>
                      Table {t.tableNumber || t.number} (seats {t.capacity})
                    </option>
                  ))}
                </select>
              </div>
            )}

            {(orderType === 'delivery' || orderType === 'takeaway') && (
              <div className="form-group">
                <label className="form-label">Customer Name</label>
                <input
                  type="text"
                  className="form-input"
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Customer name"
                />
              </div>
            )}

            {orderType === 'delivery' && (
              <>
                <div className="form-group">
                  <label className="form-label">Delivery Address</label>
                  <input
                    type="text"
                    className="form-input"
                    value={deliveryAddress}
                    onChange={(e) => setDeliveryAddress(e.target.value)}
                    placeholder="Delivery address"
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Phone Number</label>
                  <input
                    type="tel"
                    className="form-input"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                    placeholder="Phone number"
                  />
                </div>
              </>
            )}

            {/* Menu search + items */}
            <div className="search-input-wrapper">
              <MdSearch className="search-icon" />
              <input
                type="text"
                className="form-input search-input"
                placeholder="Search menu..."
                value={menuSearch}
                onChange={(e) => setMenuSearch(e.target.value)}
              />
            </div>

            <div className="order-menu-items">
              {filteredMenu.map((item) => (
                <div
                  key={item._id || item.id}
                  className="order-menu-item"
                  onClick={() => addToCart(item)}
                >
                  <div className="order-menu-item-name">{item.name}</div>
                  <div className="order-menu-item-cat">{item.category}</div>
                  <div className="order-menu-item-price">
                    {formatCurrency(item.price)}
                  </div>
                </div>
              ))}
              {filteredMenu.length === 0 && (
                <p className="text-muted" style={{ gridColumn: '1/-1', textAlign: 'center', padding: '2rem' }}>
                  No menu items found
                </p>
              )}
            </div>
          </div>

          {/* Cart */}
          <div className="order-cart">
            <h3 className="order-cart-title">
              🛒 Order Cart ({cart.length} items)
            </h3>

            {cart.length === 0 ? (
              <p className="text-muted text-sm" style={{ textAlign: 'center', padding: '2rem 0' }}>
                Click menu items to add them
              </p>
            ) : (
              <>
                {cart.map((item) => (
                  <div key={item._id || item.id} className="cart-item">
                    <div className="cart-item-info">
                      <div className="cart-item-name">{item.name}</div>
                      <div className="cart-item-price">
                        {formatCurrency(item.price)} each
                      </div>
                    </div>
                    <div className="cart-item-qty">
                      <button onClick={() => updateCartQty(item._id || item.id, -1)}>
                        <MdRemove />
                      </button>
                      <span>{item.quantity}</span>
                      <button onClick={() => updateCartQty(item._id || item.id, 1)}>
                        <MdAdd />
                      </button>
                    </div>
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      onClick={() => removeFromCart(item._id || item.id)}
                      style={{ color: 'var(--danger)' }}
                    >
                      <MdClose />
                    </button>
                  </div>
                ))}

                <div className="cart-total">
                  <span>Total</span>
                  <span className="cart-total-amount">{formatCurrency(cartTotal)}</span>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label className="form-label">Payment Method</label>
                  <div className="flex gap-sm" style={{ flexWrap: 'wrap' }}>
                    {['cash', 'card', 'mobile'].map((m) => (
                      <button
                        key={m}
                        type="button"
                        className={`tab-btn ${paymentMethod === m ? 'active' : ''}`}
                        onClick={() => setPaymentMethod(m)}
                        style={{ textTransform: 'capitalize' }}
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="form-group">
                  <label className="form-label">Notes</label>
                  <textarea
                    className="form-textarea"
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Special requests..."
                    rows={2}
                  />
                </div>

                <button
                  className="btn btn-primary btn-lg w-full"
                  onClick={placeOrder}
                  disabled={placing}
                  style={{ marginTop: '0.5rem' }}
                >
                  {placing ? 'Placing...' : `Place Order — ${formatCurrency(cartTotal)}`}
                </button>
              </>
            )}
          </div>
        </div>
      ) : (
        /* ===== ACTIVE ORDERS (Kanban) ===== */
        <div className="kanban-board">
          {ORDER_STATUSES.map((status) => {
            const statusOrders = ordersByStatus(status);
            return (
              <div key={status} className="kanban-column">
                <div className="kanban-column-header">
                  <span className="kanban-column-title">{status}</span>
                  <span className="kanban-column-count">{statusOrders.length}</span>
                </div>
                <div className="kanban-column-body">
                  {statusOrders.map((order) => (
                    <div
                      key={order._id || order.id}
                      className="order-card"
                      onClick={() => setDetailOrder(order)}
                    >
                      <div className="order-card-header">
                        <span className="order-card-id">
                          #{(order.orderNumber || order._id || '').toString().slice(-4)}
                        </span>
                        <span className="order-card-type">
                          {getOrderTypeIcon(order.orderType)} {order.orderType}
                        </span>
                      </div>
                      <div className="order-card-items">
                        {order.items
                          ?.map((i) => `${i.quantity}x ${i.name || i.menuItem?.name || 'Item'}`)
                          .join(', ')}
                      </div>
                      <div className="order-card-footer">
                        <span className="order-card-total">
                          {formatCurrency(order.totalAmount || order.total)}
                        </span>
                        <span className="order-card-time">
                          {formatTime(order.createdAt)}
                        </span>
                      </div>
                      <div
                        className="order-card-actions"
                        onClick={(e) => e.stopPropagation()}
                      >
                        {STATUS_NEXT[status] && (
                          <button
                            className="btn btn-primary btn-sm w-full"
                            onClick={() => updateOrderStatus(order, STATUS_NEXT[status])}
                          >
                            <MdArrowForward /> {STATUS_ACTION_LABELS[status]}
                          </button>
                        )}
                        {canManage && status !== 'completed' && status !== 'cancelled' && (
                          <button
                            className="btn btn-danger btn-sm btn-icon"
                            onClick={() => setCancelTarget(order)}
                            title="Cancel"
                          >
                            <MdCancel />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                  {statusOrders.length === 0 && (
                    <p className="text-muted text-xs" style={{ textAlign: 'center', padding: '1rem' }}>
                      No {status} orders
                    </p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Order Detail Modal */}
      <Modal
        isOpen={!!detailOrder}
        onClose={() => setDetailOrder(null)}
        title="Order Details"
        size="md"
      >
        {detailOrder && (
          <div className="receipt-container">
            <div className="receipt-header">
              <h3>☕ Café Manager</h3>
              <p className="text-muted text-sm">
                Order #{(detailOrder.orderNumber || detailOrder._id || '').toString().slice(-4)}
              </p>
              <p className="text-muted text-xs">{new Date(detailOrder.createdAt).toLocaleString()}</p>
              <div style={{ marginTop: '0.5rem' }}>
                <span className={`badge ${getStatusBadgeClass(detailOrder.status)}`}>
                  {detailOrder.status}
                </span>
                <span className="badge badge-neutral" style={{ marginLeft: '0.35rem' }}>
                  {detailOrder.orderType}
                </span>
              </div>
            </div>

            <div className="receipt-items">
              {detailOrder.items?.map((item, idx) => (
                <div key={idx} className="receipt-item">
                  <span>
                    {item.quantity}x {item.name || item.menuItem?.name || 'Item'}
                  </span>
                  <span>{formatCurrency((item.price || 0) * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="receipt-total">
              <span>Total</span>
              <span>{formatCurrency(detailOrder.totalAmount || detailOrder.total)}</span>
            </div>

            {detailOrder.notes && (
              <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
                📝 {detailOrder.notes}
              </p>
            )}

            <div className="receipt-footer">
              <p>Thank you for your order!</p>
              <p>Payment: {detailOrder.paymentMethod || 'Cash'}</p>
            </div>

            <div className="flex gap-sm justify-center no-print" style={{ marginTop: '1rem' }}>
              <button className="btn btn-secondary" onClick={() => handlePrint(detailOrder)}>
                <MdPrint /> Print Receipt
              </button>
              <button className="btn btn-ghost" onClick={() => setDetailOrder(null)}>
                Close
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Cancel Confirm */}
      <ConfirmDialog
        isOpen={!!cancelTarget}
        onConfirm={cancelOrder}
        onCancel={() => setCancelTarget(null)}
        title="Cancel Order"
        message="Are you sure you want to cancel this order? This action cannot be undone."
        confirmText="Cancel Order"
        danger
      />
    </div>
  );
}
