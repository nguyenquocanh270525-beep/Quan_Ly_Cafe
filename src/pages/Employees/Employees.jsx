import React, { useState, useMemo } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Select,
  Tag,
  Space,
  Popconfirm,
  Typography,
  Avatar,
  Segmented,
  message,
} from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined, SearchOutlined } from '@ant-design/icons';
import { storageService } from '../../services/storageService';

const { Title, Text } = Typography;

export default function Employees() {
  const [employees, setEmployees] = useState(() => storageService.getAll('employees'));
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record || { status: 'Active', shift: 'Ca sáng (7h-15h)' });
    setOpen(true);
  };

  const handleSave = (values) => {
    if (editing) {
      setEmployees(storageService.update('employees', editing.id, values));
      message.success('Cập nhật nhân viên thành công');
    } else {
      const newEmp = { ...values, id: 'EMP' + Date.now().toString().slice(-4) };
      setEmployees(storageService.add('employees', newEmp));
      message.success('Thêm nhân viên mới thành công');
    }
    setOpen(false);
  };

  const handleDelete = (id) => {
    setEmployees(storageService.remove('employees', id));
    message.success('Đã xóa nhân viên');
  };

  const filtered = useMemo(() => {
    return employees.filter((e) => {
      const matchStatus = statusFilter === 'ALL' || e.status === statusFilter;
      const matchQuery =
        e.fullName.toLowerCase().includes(search.toLowerCase()) ||
        e.code.toLowerCase().includes(search.toLowerCase()) ||
        e.position.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchQuery;
    });
  }, [employees, search, statusFilter]);

  const getInitials = (name = '') => {
    const parts = name.trim().split(/\s+/);
    return parts.length >= 2
      ? `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase()
      : name.slice(0, 2).toUpperCase();
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Quản lý nhân viên
          </Title>
          <Text type="secondary">Quản lý đội ngũ, ca làm việc và trạng thái nhân sự</Text>
        </div>

        <Space wrap>
          <Segmented
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'Tất cả', value: 'ALL' },
              { label: 'Đang làm', value: 'Active' },
              { label: 'Ngừng làm', value: 'Inactive' },
            ]}
          />
          <Input
            prefix={<SearchOutlined style={{ color: '#8c5a3c' }} />}
            placeholder="Tìm mã, tên hoặc chức vụ..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{ width: 220, borderRadius: 10 }}
          />
          <Button
            type="primary"
            icon={<PlusOutlined />}
            className="primary-brown-btn"
            onClick={() => openModal()}
          >
            Thêm nhân viên
          </Button>
        </Space>
      </div>

      <div className="module-card">
        <Table
          className="styled-data-table"
          dataSource={filtered}
          rowKey="id"
          pagination={{ pageSize: 6 }}
          columns={[
            {
              title: 'Mã NV',
              dataIndex: 'code',
              render: (code) => <Tag color="default" style={{ fontWeight: 600 }}>{code}</Tag>,
            },
            {
              title: 'Họ và tên',
              dataIndex: 'fullName',
              render: (name) => (
                <Space>
                  <Avatar className="emp-avatar" size={34}>
                    {getInitials(name)}
                  </Avatar>
                  <Text strong style={{ color: '#2c1e16' }}>{name}</Text>
                </Space>
              ),
            },
            { title: 'Số điện thoại', dataIndex: 'phone' },
            {
              title: 'Chức vụ',
              dataIndex: 'position',
              render: (pos) => <Tag color="brown">{pos}</Tag>,
            },
            { title: 'Ca làm việc', dataIndex: 'shift' },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              render: (s) => (
                <Tag color={s === 'Active' ? 'success' : 'default'}>
                  {s === 'Active' ? 'Đang làm việc' : 'Ngừng hoạt động'}
                </Tag>
              ),
            },
            {
              title: 'Thao tác',
              render: (_, record) => (
                <Space>
                  <Button
                    size="small"
                    icon={<EditOutlined />}
                    className="action-btn-hover"
                    onClick={() => openModal(record)}
                  />
                  <Popconfirm
                    title="Xóa nhân viên này?"
                    okText="Xóa"
                    cancelText="Hủy"
                    onConfirm={() => handleDelete(record.id)}
                  >
                    <Button size="small" danger icon={<DeleteOutlined />} className="action-btn-hover" />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={editing ? 'Sửa thông tin nhân viên' : 'Thêm nhân viên'}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={() => form.submit()}
        okText="Lưu lại"
        cancelText="Hủy"
      >
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="code" label="Mã nhân viên" rules={[{ required: true, message: 'Nhập mã NV!' }]}>
            <Input placeholder="VD: NV005" />
          </Form.Item>
          <Form.Item name="fullName" label="Họ và tên" rules={[{ required: true, message: 'Nhập họ tên!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="phone" label="Số điện thoại" rules={[{ required: true, message: 'Nhập SĐT!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="position" label="Chức vụ" rules={[{ required: true, message: 'Chọn chức vụ!' }]}>
            <Select
              options={[
                { value: 'Quản lý cửa hàng' },
                { value: 'Nhân viên phục vụ' },
                { value: 'Thu ngân' },
                { value: 'Barista' },
              ]}
            />
          </Form.Item>
          <Form.Item name="shift" label="Ca làm việc">
            <Select
              options={[
                { value: 'Full-time' },
                { value: 'Ca sáng (7h-15h)' },
                { value: 'Ca chiều (14h-22h)' },
              ]}
            />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Select
              options={[
                { value: 'Active', label: 'Đang làm việc' },
                { value: 'Inactive', label: 'Ngừng hoạt động' },
              ]}
            />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}