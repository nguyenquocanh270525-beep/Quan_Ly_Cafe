import React, { useState } from 'react';
import { Row, Col, Card, Button, Tag, Modal, Form, Input, InputNumber, Select, Space, Typography, message } from 'antd';
import { PlusOutlined, EditOutlined } from '@ant-design/icons';
import { Armchair } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

const statusInfo = {
  Available: { label: 'Bàn trống', color: 'green' },
  Occupied: { label: 'Đang có khách', color: 'red' },
  Cleaning: { label: 'Đang dọn dẹp', color: 'orange' },
  Inactive: { label: 'Ngừng sử dụng', color: 'default' },
};

export default function Tables() {
  const [tables, setTables] = useState(() => storageService.getAll('tables'));
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();
  const navigate = useNavigate();
  const { user } = useAuth();

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record || { area: 'Tầng 1', capacity: 4, status: 'Available' });
    setOpen(true);
  };

  const handleSave = (values) => {
    if (editing) {
      setTables(storageService.update('tables', editing.id, values));
      message.success('Cập nhật bàn thành công');
    } else {
      const newTable = { ...values, id: 'TBL' + Date.now().toString().slice(-4) };
      setTables(storageService.add('tables', newTable));
      message.success('Thêm bàn mới thành công');
    }
    setOpen(false);
  };

  const changeStatus = (id, status) => {
    setTables(storageService.update('tables', id, { status }));
    message.success('Đã cập nhật trạng thái bàn');
  };

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Sơ đồ & Quản lý bàn</Title>
        {user?.role === 'Admin' && (
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Thêm bàn mới
          </Button>
        )}
      </div>

      <Row gutter={[16, 16]}>
        {tables.map((table) => (
          <Col xs={24} sm={12} md={8} lg={6} key={table.id}>
            <Card className={`table-card table-${table.status}`} size="small">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <Space>
                  <Armchair size={20} />
                  <strong style={{ fontSize: 16 }}>{table.name}</strong>
                </Space>
                <Tag color={statusInfo[table.status].color}>{statusInfo[table.status].label}</Tag>
              </div>

              <div style={{ margin: '12px 0' }}>
                <Text type="secondary" style={{ display: 'block' }}>Khu vực: {table.area}</Text>
                <Text type="secondary">Sức chứa: {table.capacity} ghế</Text>
              </div>

              <Space wrap>
                {table.status === 'Available' && user?.role !== 'Cashier' && (
                  <Button type="primary" size="small" onClick={() => navigate(`/orders/create?tableId=${table.id}`)}>
                    Tạo đơn
                  </Button>
                )}
                {table.status === 'Occupied' && user?.role !== 'Staff' && (
                  <Button type="primary" danger size="small" onClick={() => navigate('/payment')}>
                    Thanh toán
                  </Button>
                )}
                {table.status === 'Cleaning' && (
                  <Button size="small" onClick={() => changeStatus(table.id, 'Available')}>
                    Dọn xong
                  </Button>
                )}
                {user?.role === 'Admin' && (
                  <Button size="small" icon={<EditOutlined />} onClick={() => openModal(table)} />
                )}
              </Space>
            </Card>
          </Col>
        ))}
      </Row>

      <Modal title={editing ? 'Sửa thông tin bàn' : 'Thêm bàn mới'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Tên bàn" rules={[{ required: true }]}>
            <Input placeholder="VD: Bàn 07" />
          </Form.Item>
          <Form.Item name="area" label="Khu vực" rules={[{ required: true }]}>
            <Select options={[{ value: 'Tầng 1' }, { value: 'Tầng 2' }, { value: 'Sân vườn' }]} />
          </Form.Item>
          <Form.Item name="capacity" label="Số chỗ ngồi" rules={[{ required: true }]}>
            <InputNumber min={1} max={20} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Select
              options={[
                { value: 'Available', label: 'Bàn trống' },
                { value: 'Occupied', label: 'Đang có khách' },
                { value: 'Cleaning', label: 'Đang dọn dẹp' },
                { value: 'Inactive', label: 'Ngừng sử dụng' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}