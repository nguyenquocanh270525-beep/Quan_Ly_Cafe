import React, { useState } from 'react';
import { Card, Form, Input, Button, Typography, Alert, Space, Tag } from 'antd';
import { UserOutlined, LockOutlined, CoffeeOutlined } from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [selectedDemo, setSelectedDemo] = useState('');
  const [form] = Form.useForm();

  const onFinish = ({ username, password }) => {
    const res = login(username.trim(), password);
    if (res.success) {
      navigate('/');
    } else {
      setError(res.message);
    }
  };

  const fillDemo = (username) => {
    form.setFieldsValue({ username, password: '123' });
    setSelectedDemo(username);
    setError('');
  };

  return (
    <div className="login-container">
      <Card className="login-card" bordered={false}>
        <div style={{ textAlign: 'center', marginBottom: 24 }}>
          <div className="login-logo-badge" title="PTIT Coffee POS">
            <CoffeeOutlined style={{ fontSize: 34, color: '#5c3a21' }} />
          </div>
          <Title level={3} style={{ margin: 0, color: '#2c1810', fontWeight: 700 }}>
            PTIT Coffee Management
          </Title>
          <Text type="secondary" style={{ fontSize: 13.5 }}>
            Hệ thống quản lý hoạt động quán cà phê
          </Text>
        </div>

        {error && (
          <Alert
            message={error}
            type="error"
            showIcon
            style={{ marginBottom: 16, borderRadius: 10 }}
          />
        )}

        <Form
          form={form}
          layout="vertical"
          onFinish={onFinish}
          size="large"
          requiredMark={false}
        >
          <Form.Item
            name="username"
            rules={[{ required: true, message: 'Vui lòng nhập tài khoản!' }]}
          >
            <Input
              className="login-input"
              prefix={<UserOutlined style={{ color: '#8c5a3c', marginRight: 6 }} />}
              placeholder="Tên đăng nhập"
              onChange={() => error && setError('')}
            />
          </Form.Item>

          <Form.Item
            name="password"
            rules={[{ required: true, message: 'Vui lòng nhập mật khẩu!' }]}
          >
            <Input.Password
              className="login-input"
              prefix={<LockOutlined style={{ color: '#8c5a3c', marginRight: 6 }} />}
              placeholder="Mật khẩu"
              onChange={() => error && setError('')}
            />
          </Form.Item>

          <Form.Item style={{ marginBottom: 8 }}>
            <Button type="primary" htmlType="submit" block className="login-submit-btn">
              Đăng nhập
            </Button>
          </Form.Item>
        </Form>

        <div
          style={{
            marginTop: 18,
            padding: '12px 14px',
            background: '#f7f3ee',
            border: '1px solid #ece3d8',
            borderRadius: 12,
          }}
        >
          <Text type="secondary" style={{ display: 'block', marginBottom: 10, fontSize: 12.5 }}>
            Tài khoản demo (Bấm để điền nhanh — Mật khẩu: <b>123</b>):
          </Text>
          <Space wrap size={[8, 8]}>
            <Tag
              color="red"
              className="demo-role-tag"
              style={{
                outline: selectedDemo === 'admin' ? '2px solid #cf1322' : 'none',
              }}
              onClick={() => fillDemo('admin')}
            >
              admin (Quản lý)
            </Tag>
            <Tag
              color="blue"
              className="demo-role-tag"
              style={{
                outline: selectedDemo === 'staff' ? '2px solid #1677ff' : 'none',
              }}
              onClick={() => fillDemo('staff')}
            >
              staff (Phục vụ)
            </Tag>
            <Tag
              color="green"
              className="demo-role-tag"
              style={{
                outline: selectedDemo === 'cashier' ? '2px solid #389e0d' : 'none',
              }}
              onClick={() => fillDemo('cashier')}
            >
              cashier (Thu ngân)
            </Tag>
          </Space>
        </div>
      </Card>
    </div>
  );
}