export function formatCurrency(amount) {
  const num = Number(amount);
  if (isNaN(num)) return '$0.00';
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    minimumFractionDigits: 2,
  }).format(num);
}

export function formatDate(date) {
  if (!date) return '';
  return new Date(date).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}

export function formatDateTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function formatTime(date) {
  if (!date) return '';
  return new Date(date).toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

export function debounce(fn, delay = 300) {
  let timer;
  return function (...args) {
    clearTimeout(timer);
    timer = setTimeout(() => fn.apply(this, args), delay);
  };
}

export function getStatusColor(status) {
  const map = {
    available: 'var(--success)',
    occupied: 'var(--danger)',
    reserved: 'var(--warning)',
    pending: 'var(--warning)',
    preparing: 'var(--info)',
    ready: 'var(--success)',
    completed: 'var(--text-muted)',
    cancelled: 'var(--danger)',
    active: 'var(--success)',
    inactive: 'var(--text-muted)',
  };
  return map[status?.toLowerCase()] || 'var(--text-secondary)';
}

export function getOrderTypeIcon(type) {
  const map = {
    'dine-in': '🍽️',
    dine_in: '🍽️',
    takeaway: '🥡',
    take_away: '🥡',
    delivery: '🛵',
  };
  return map[type?.toLowerCase()] || '📋';
}

export function truncate(str, length = 50) {
  if (!str) return '';
  if (str.length <= length) return str;
  return str.substring(0, length) + '...';
}

export function getInitials(name) {
  if (!name) return '?';
  return name
    .split(' ')
    .map((n) => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);
}

export function getStatusBadgeClass(status) {
  const map = {
    available: 'badge-success',
    occupied: 'badge-danger',
    reserved: 'badge-warning',
    pending: 'badge-warning',
    preparing: 'badge-info',
    ready: 'badge-success',
    completed: 'badge-neutral',
    cancelled: 'badge-danger',
    active: 'badge-success',
    inactive: 'badge-neutral',
    admin: 'badge-danger',
    manager: 'badge-warning',
    cashier: 'badge-info',
  };
  return map[status?.toLowerCase()] || 'badge-neutral';
}
