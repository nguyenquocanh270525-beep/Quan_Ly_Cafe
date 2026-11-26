const KEYS = {
  users: 'coffee_users',
  employees: 'coffee_employees',
  categories: 'coffee_categories',
  products: 'coffee_products',
  tables: 'coffee_tables',
  orders: 'coffee_orders',
  invoices: 'coffee_invoices',
  currentUser: 'coffee_current_user',
};

export const storageService = {
  // Khởi tạo dữ liệu từ public/data/*.json nếu LocalStorage chưa có
  async initData() {
    const entities = ['users', 'employees', 'categories', 'products', 'tables', 'orders', 'invoices'];
    for (const entity of entities) {
      if (!localStorage.getItem(KEYS[entity])) {
        const res = await fetch(`/data/${entity}.json`);
        const data = await res.json();
        localStorage.setItem(KEYS[entity], JSON.stringify(data));
      }
    }
  },

  // Khôi phục dữ liệu mẫu gốc (rất hữu ích khi bảo vệ đồ án)
  async resetData() {
    const entities = ['users', 'employees', 'categories', 'products', 'tables', 'orders', 'invoices'];
    for (const entity of entities) {
      localStorage.removeItem(KEYS[entity]);
    }
    await this.initData();
  },

  getAll(entity) {
    const raw = localStorage.getItem(KEYS[entity]);
    return raw ? JSON.parse(raw) : [];
  },

  saveAll(entity, data) {
    localStorage.setItem(KEYS[entity], JSON.stringify(data));
  },

  add(entity, item) {
    const list = this.getAll(entity);
    list.unshift(item);
    this.saveAll(entity, list);
    return list;
  },

  update(entity, id, updatedFields) {
    const list = this.getAll(entity).map((item) =>
      item.id === id ? { ...item, ...updatedFields } : item
    );
    this.saveAll(entity, list);
    return list;
  },

  remove(entity, id) {
    const list = this.getAll(entity).filter((item) => item.id !== id);
    this.saveAll(entity, list);
    return list;
  },

  getCurrentUser() {
    const raw = localStorage.getItem(KEYS.currentUser);
    return raw ? JSON.parse(raw) : null;
  },

  setCurrentUser(user) {
    if (user) {
      localStorage.setItem(KEYS.currentUser, JSON.stringify(user));
    } else {
      localStorage.removeItem(KEYS.currentUser);
    }
  },
};