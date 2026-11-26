import React, { useState } from 'react';
import { Table, Button, Input, Modal, Form, Space, Popconfirm, Typography, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { storageService } from '../../services/storageService';

const { Title } = Typography;

export default function Categories() {
  const [categories, setCategories] = useState(() => storageService.getAll('categories'));
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(record || { name: '', description: '' });
    setOpen(true);
  };

  const handleSave = (values) => {
    if (editing) {
      setCategories(storageService.update('categories', editing.id, values));
      message.success('Cập nhật danh mục thành công');
    } else {
      const newCat = { ...values, id: 'CAT' + Date.now().toString().slice(-4) };
      setCategories(storageService.add('categories', newCat));
      message.success('Thêm danh mục thành công');
    }
    setOpen(false);
  };

  const handleDelete = (id) => {
    setCategories(storageService.remove('categories', id));
    message.success('Đã xóa danh mục');
  };

  const filtered = categories.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Quản lý danh mục đồ uống</Title>
        <Space>
          <Input.Search placeholder="Tìm danh mục..." onChange={(e) => setSearch(e.target.value)} allowClear />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Thêm danh mục
          </Button>
        </Space>
      </div>

      <Table
        dataSource={filtered}
        rowKey="id"
        columns={[
          { title: 'Mã DM', dataIndex: 'id' },
          { title: 'Tên danh mục', dataIndex: 'name', render: (t) => <strong>{t}</strong> },
          { title: 'Mô tả', dataIndex: 'description' },
          {
            title: 'Thao tác',
            render: (_, record) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} />
                <Popconfirm title="Xóa danh mục này?" onConfirm={() => handleDelete(record.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal title={editing ? 'Sửa danh mục' : 'Thêm danh mục'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Tên danh mục" rules={[{ required: true, message: 'Nhập tên danh mục!' }]}>
            <Input />
          </Form.Item>
          <Form.Item name="description" label="Mô tả">
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}