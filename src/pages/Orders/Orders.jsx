import React, { useState, useMemo } from 'react';
import {
  Table,
  Tag,
  Button,
  Space,
  Modal,
  List,
  Typography,
  Popconfirm,
  Segmented,
  Input,
  message,
} from 'antd';
import {
  EyeOutlined,
  PlusOutlined,
  CloseCircleOutlined,
  SearchOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

export default function Orders() {
  const [orders, setOrders] = useState(() => storageService.getAll('orders'));
  const [detailOrder, setDetailOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const navigate = useNavigate();
  const { user } = useAuth();

  const handleCancelOrder = (order) => {
    const updated = storageService.update('orders', order.id, { status: 'Cancelled' });
    storageService.update('tables', order.tableId, { status: 'Available' });
    setOrders(updated);
    message.info(`Đã hủy đơn ${order.id} và trả lại ${order.tableName}`);
  };

  const filteredOrders = useMemo(() => {
    return orders.filter((o) => {
      const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
      const matchText =
        o.id.toLowerCase().includes(search.toLowerCase()) ||
        o.tableName.toLowerCase().includes(search.toLowerCase()) ||
        o.staffName.toLowerCase().includes(search.toLowerCase());
      return matchStatus && matchText;
    });
  }, [orders, statusFilter, search]);

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Danh sách đơn hàng
          </Title>
          <Text type="secondary">Theo dõi trạng thái đơn gọi món tại quán</Text>
        </div>

        <Space wrap>
          <Segmented
            value={statusFilter}
            onChange={setStatusFilter}
            options={[
              { label: 'Tất cả', value: 'ALL' },
              { label: 'Chờ thanh toán', value: 'Pending' },
              { label: 'Đã thanh toán', value: 'Paid' },
              { label: 'Đã hủy', value: 'Cancelled' },
            ]}
          />
          <Input
            prefix={<SearchOutlined style={{ color: '#8c5a3c' }} />}
            placeholder="Tìm mã đơn, bàn..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
            style={{ width: 190, borderRadius: 10 }}
          />
          {user?.role !== 'Cashier' && (
            <Button
              type="primary"
              icon={<PlusOutlined />}
              className="primary-brown-btn"
              onClick={() => navigate('/orders/create')}
            >
              Tạo đơn hàng mới
            </Button>
          )}
        </Space>
      </div>

      <div className="module-card">
        <Table
          className="styled-data-table"
          dataSource={filteredOrders}
          rowKey="id"
          pagination={{ pageSize: 6 }}
          columns={[
            {
              title: 'Mã đơn',
              dataIndex: 'id',
              render: (t) => <Text strong style={{ color: '#3e2723' }}>{t}</Text>,
            },
            {
              title: 'Bàn',
              dataIndex: 'tableName',
              render: (table) => <Tag color="brown">{table}</Tag>,
            },
            { title: 'Nhân viên tạo', dataIndex: 'staffName' },
            { title: 'Thời gian', dataIndex: 'createdAt' },
            {
              title: 'Tổng tiền',
              dataIndex: 'totalAmount',
              render: (v) => (
                <Text strong style={{ color: '#cf1322' }}>
                  {v.toLocaleString()} đ
                </Text>
              ),
            },
            {
              title: 'Trạng thái',
              dataIndex: 'status',
              render: (s) => (
                <Tag color={s === 'Paid' ? 'success' : s === 'Pending' ? 'warning' : 'error'}>
                  {s === 'Paid' ? 'Đã thanh toán' : s === 'Pending' ? 'Chờ thanh toán' : 'Đã hủy'}
                </Tag>
              ),
            },
            {
              title: 'Thao tác',
              render: (_, record) => (
                <Space>
                  <Button
                    size="small"
                    icon={<EyeOutlined />}
                    className="action-btn-hover"
                    onClick={() => setDetailOrder(record)}
                  >
                    Chi tiết
                  </Button>
                  {record.status === 'Pending' && user?.role !== 'Staff' && (
                    <Button
                      type="primary"
                      size="small"
                      className="primary-brown-btn"
                      style={{ height: 24, fontSize: 12, padding: '0 10px' }}
                      onClick={() => navigate('/payment')}
                    >
                      Thanh toán
                    </Button>
                  )}
                  {record.status === 'Pending' && (
                    <Popconfirm
                      title="Hủy đơn hàng này?"
                      okText="Hủy đơn"
                      cancelText="Không"
                      onConfirm={() => handleCancelOrder(record)}
                    >
                      <Button
                        size="small"
                        danger
                        icon={<CloseCircleOutlined />}
                        className="action-btn-hover"
                      >
                        Hủy
                      </Button>
                    </Popconfirm>
                  )}
                </Space>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title={`Chi tiết đơn hàng ${detailOrder?.id}`}
        open={!!detailOrder}
        onCancel={() => setDetailOrder(null)}
        footer={[
          <Button key="close" className="action-btn-hover" onClick={() => setDetailOrder(null)}>
            Đóng
          </Button>,
        ]}
      >
        {detailOrder && (
          <>
            <p>
              <strong>Bàn:</strong> {detailOrder.tableName} | <strong>Nhân viên:</strong>{' '}
              {detailOrder.staffName}
            </p>
            <p>
              <strong>Ghi chú:</strong> {detailOrder.note || 'Không có'}
            </p>
            <List
              bordered
              dataSource={detailOrder.items}
              renderItem={(item) => (
                <List.Item>
                  <span>
                    {item.productName} x {item.quantity}
                  </span>
                  <strong>{(item.price * item.quantity).toLocaleString()} đ</strong>
                </List.Item>
              )}
            />
            <div style={{ textAlign: 'right', marginTop: 12 }}>
              <Text strong style={{ fontSize: 16, color: '#cf1322' }}>
                Tổng cộng: {detailOrder.totalAmount.toLocaleString()} đ
              </Text>
            </div>
          </>
        )}
      </Modal>
    </div>
  );
}