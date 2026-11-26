import React, { useState } from 'react';
import { Table, Button, Input, Modal, Form, InputNumber, Select, Tag, Image, Space, Popconfirm, Typography, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { storageService } from '../../services/storageService';

const { Title } = Typography;

export default function Products() {
  const [products, setProducts] = useState(() => storageService.getAll('products'));
  const categories = storageService.getAll('categories');
  const [search, setSearch] = useState('');
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form] = Form.useForm();

  const getCategoryName = (catId) => categories.find((c) => c.id === catId)?.name || 'Chưa phân loại';

  const openModal = (record = null) => {
    setEditing(record);
    form.setFieldsValue(
      record || {
        status: 'Available',
        image: 'https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=300',
      }
    );
    setOpen(true);
  };

  const handleSave = (values) => {
    if (editing) {
      setProducts(storageService.update('products', editing.id, values));
      message.success('Cập nhật sản phẩm thành công');
    } else {
      const newProd = { ...values, id: 'PRD' + Date.now().toString().slice(-4) };
      setProducts(storageService.add('products', newProd));
      message.success('Thêm sản phẩm mới thành công');
    }
    setOpen(false);
  };

  const handleDelete = (id) => {
    setProducts(storageService.remove('products', id));
    message.success('Đã xóa sản phẩm');
  };

  const filtered = products.filter((p) => p.name.toLowerCase().includes(search.toLowerCase()));

  return (
    <div>
      <div className="page-header">
        <Title level={4} style={{ margin: 0 }}>Quản lý sản phẩm & Giá bán</Title>
        <Space>
          <Input.Search placeholder="Tìm tên sản phẩm..." onChange={(e) => setSearch(e.target.value)} allowClear />
          <Button type="primary" icon={<PlusOutlined />} onClick={() => openModal()}>
            Thêm sản phẩm
          </Button>
        </Space>
      </div>

      <Table
        dataSource={filtered}
        rowKey="id"
        columns={[
          {
            title: 'Hình ảnh',
            dataIndex: 'image',
            render: (src) => <Image src={src} width={50} height={50} style={{ objectFit: 'cover', borderRadius: 6 }} />,
          },
          { title: 'Tên sản phẩm', dataIndex: 'name', render: (t) => <strong>{t}</strong> },
          { title: 'Danh mục', dataIndex: 'categoryId', render: (id) => <Tag color="brown">{getCategoryName(id)}</Tag> },
          { title: 'Giá bán', dataIndex: 'price', render: (p) => `${p.toLocaleString()} đ` },
          {
            title: 'Trạng thái',
            dataIndex: 'status',
            render: (s) => <Tag color={s === 'Available' ? 'green' : 'default'}>{s === 'Available' ? 'Đang bán' : 'Tạm ẩn'}</Tag>,
          },
          {
            title: 'Thao tác',
            render: (_, record) => (
              <Space>
                <Button size="small" icon={<EditOutlined />} onClick={() => openModal(record)} />
                <Popconfirm title="Xóa sản phẩm này?" onConfirm={() => handleDelete(record.id)}>
                  <Button size="small" danger icon={<DeleteOutlined />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal title={editing ? 'Chỉnh sửa sản phẩm' : 'Thêm sản phẩm'} open={open} onCancel={() => setOpen(false)} onOk={() => form.submit()}>
        <Form form={form} layout="vertical" onFinish={handleSave}>
          <Form.Item name="name" label="Tên sản phẩm" rules={[{ required: true }]}>
            <Input />
          </Form.Item>
          <Form.Item name="categoryId" label="Danh mục" rules={[{ required: true }]}>
            <Select options={categories.map((c) => ({ value: c.id, label: c.name }))} />
          </Form.Item>
          <Form.Item name="price" label="Giá bán (VNĐ)" rules={[{ required: true }]}>
            <InputNumber min={1000} step={1000} style={{ width: '100%' }} />
          </Form.Item>
          <Form.Item name="image" label="Link ảnh sản phẩm">
            <Input />
          </Form.Item>
          <Form.Item name="status" label="Trạng thái">
            <Select options={[{ value: 'Available', label: 'Đang bán' }, { value: 'Hidden', label: 'Ẩn sản phẩm' }]} />
          </Form.Item>
        </Form>
      </Modal>
    </div>
  );
}