import React from 'react';
import { Layout, Button, Tag, Space, Popconfirm, message } from 'antd';
import { MenuFoldOutlined, MenuUnfoldOutlined, LogoutOutlined, ReloadOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { storageService } from '../services/storageService';

const { Header: AntHeader } = Layout;

const roleColors = {
  Admin: 'red',
  Staff: 'blue',
  Cashier: 'green',
};

export default function Header({ collapsed, setCollapsed }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleReset = async () => {
    await storageService.resetData();
    message.success('Đã khôi phục dữ liệu mẫu ban đầu!');
    window.location.reload();
  };

  return (
    <AntHeader
      style={{
        padding: '0 20px',
        background: '#fff',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        boxShadow: '0 1px 4px rgba(0,0,0,0.08)',
        zIndex: 10,
      }}
    >
      <Button
        type="text"
        icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
        onClick={() => setCollapsed(!collapsed)}
        style={{ fontSize: 16 }}
      />

      <Space size="middle">
        <Popconfirm
          title="Khôi phục dữ liệu mẫu?"
          description="Mọi thay đổi hiện tại trong trình duyệt sẽ đặt lại về dữ liệu JSON gốc."
          onConfirm={handleReset}
          okText="Đồng ý"
          cancelText="Hủy"
        >
          <Button icon={<ReloadOutlined />} size="small">
            Reset dữ liệu mẫu
          </Button>
        </Popconfirm>

        <span>
          Xin chào, <strong>{user?.fullName}</strong>{' '}
          <Tag color={roleColors[user?.role]}>{user?.role}</Tag>
        </span>

        <Button type="primary" danger icon={<LogoutOutlined />} onClick={handleLogout}>
          Đăng xuất
        </Button>
      </Space>
    </AntHeader>
  );
}