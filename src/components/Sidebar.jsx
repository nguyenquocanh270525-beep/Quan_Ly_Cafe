import React from 'react';
import { Layout, Menu } from 'antd';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FolderTree,
  Coffee,
  Armchair,
  ClipboardList,
  PlusCircle,
  CreditCard,
  Receipt,
  BarChart3,
} from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

const { Sider } = Layout;

export default function Sidebar({ collapsed }) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const allItems = [
    { key: '/', icon: <LayoutDashboard size={18} />, label: 'Dashboard', roles: ['Admin', 'Staff', 'Cashier'] },
    { key: '/tables', icon: <Armchair size={18} />, label: 'Quản lý bàn', roles: ['Admin', 'Staff', 'Cashier'] },
    { key: '/orders/create', icon: <PlusCircle size={18} />, label: 'Tạo đơn hàng (POS)', roles: ['Admin', 'Staff'] },
    { key: '/orders', icon: <ClipboardList size={18} />, label: 'Danh sách đơn hàng', roles: ['Admin', 'Staff', 'Cashier'] },
    { key: '/payment', icon: <CreditCard size={18} />, label: 'Thanh toán', roles: ['Admin', 'Cashier'] },
    { key: '/invoices', icon: <Receipt size={18} />, label: 'Quản lý hóa đơn', roles: ['Admin', 'Cashier'] },
    { key: '/categories', icon: <FolderTree size={18} />, label: 'Danh mục đồ uống', roles: ['Admin'] },
    { key: '/products', icon: <Coffee size={18} />, label: 'Sản phẩm & Giá', roles: ['Admin'] },
    { key: '/employees', icon: <Users size={18} />, label: 'Quản lý nhân viên', roles: ['Admin'] },
    { key: '/reports', icon: <BarChart3 size={18} />, label: 'Báo cáo & Thống kê', roles: ['Admin'] },
  ];

  const menuItems = allItems
    .filter((item) => item.roles.includes(user?.role))
    .map(({ roles, ...rest }) => rest);

  return (
    <Sider trigger={null} collapsible collapsed={collapsed} width={235} style={{ background: '#2c1e16' }}>
      <div className="app-logo">
        <Coffee size={26} color="#d4a373" />
        {!collapsed && <span>PTIT Coffee POS</span>}
      </div>
      <Menu
        theme="dark"
        mode="inline"
        selectedKeys={[location.pathname]}
        items={menuItems}
        onClick={({ key }) => navigate(key)}
        style={{ background: '#2c1e16', marginTop: 8 }}
      />
    </Sider>
  );
}