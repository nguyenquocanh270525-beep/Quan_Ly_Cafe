import React, { useState, useMemo } from 'react';
import {
  Row,
  Col,
  Card,
  Button,
  Radio,
  Typography,
  Divider,
  Empty,
  Tag,
  Space,
  InputNumber,
  Badge,
  message,
} from 'antd';
import {
  CheckCircleOutlined,
  QrcodeOutlined,
  DollarCircleOutlined,
  CoffeeOutlined,
  UserOutlined,
  ClockCircleOutlined,
} from '@ant-design/icons';
import { useNavigate } from 'react-router-dom';
import dayjs from 'dayjs';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

export default function Payment() {
  const [pendingOrders, setPendingOrders] = useState(() =>
    storageService.getAll('orders').filter((o) => o.status === 'Pending')
  );
  const [selectedOrderId, setSelectedOrderId] = useState(
    () => storageService.getAll('orders').filter((o) => o.status === 'Pending')[0]?.id || null
  );
  const [method, setMethod] = useState('Tiền mặt');
  const [cashReceived, setCashReceived] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const { user } = useAuth();
  const navigate = useNavigate();

  const selectedOrder = useMemo(
    () => pendingOrders.find((o) => o.id === selectedOrderId) || null,
    [pendingOrders, selectedOrderId]
  );

  const changeAmount = useMemo(() => {
    if (!selectedOrder || method !== 'Tiền mặt' || !cashReceived) return 0;
    return Math.max(0, cashReceived - selectedOrder.totalAmount);
  }, [selectedOrder, method, cashReceived]);

  const handleSelectOrder = (order) => {
    setSelectedOrderId(order.id);
    setCashReceived(order.totalAmount);
  };

  const handleConfirmPayment = () => {
    if (!selectedOrder) return;
    setSubmitting(true);

    const now = dayjs().format('YYYY-MM-DD HH:mm:ss');
    const newInvoice = {
      id: `INV-${dayjs().format('YYYYMMDD-HHmmss')}`,
      orderId: selectedOrder.id,
      tableName: selectedOrder.tableName,
      cashierName: user.fullName,
      paymentMethod: method,
      paidAt: now,
      totalAmount: selectedOrder.totalAmount,
      items: selectedOrder.items,
    };

    storageService.add('invoices', newInvoice);
    storageService.update('orders', selectedOrder.id, { status: 'Paid' });
    storageService.update('tables', selectedOrder.tableId, { status: 'Cleaning' });

    const remaining = pendingOrders.filter((o) => o.id !== selectedOrder.id);
    setPendingOrders(remaining);
    setSelectedOrderId(remaining[0]?.id || null);
    setCashReceived(null);
    setSubmitting(false);

    message.success(`Thanh toán thành công! Đã xuất hóa đơn ${newInvoice.id}`);
    navigate('/invoices');
  };

  return (
    <div>
      <div className="page-header">
        <Space align="center" size={12}>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Thanh toán đơn hàng
          </Title>
          <Badge count={pendingOrders.length} color="#6f4e37" showZero />
        </Space>
        <Text type="secondary">Chọn đơn chưa thanh toán để lập hóa đơn và giải phóng bàn</Text>
      </div>

      {pendingOrders.length === 0 ? (
        <Card className="pos-panel-card" style={{ padding: '40px 0' }}>
          <Empty description="Hiện không có đơn hàng nào chờ thanh toán" />
        </Card>
      ) : (
        <Row gutter={[22, 22]}>
          {/* Cột trái: Danh sách đơn chờ thanh toán */}
          <Col xs={24} lg={10}>
            <Card
              className="pos-panel-card"
              title={
                <Space>
                  <CoffeeOutlined style={{ color: '#6f4e37' }} />
                  <span>Đơn hàng chưa thanh toán</span>
                </Space>
              }
            >
              {pendingOrders.map((order) => {
                const active = selectedOrder?.id === order.id;
                return (
                  <div
                    key={order.id}
                    className={`pending-order-item ${active ? 'is-selected' : ''}`}
                    onClick={() => handleSelectOrder(order)}
                  >
                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        marginBottom: 6,
                      }}
                    >
                      <Space>
                        <Tag color="#6f4e37" style={{ margin: 0, fontWeight: 600 }}>
                          {order.tableName}
                        </Tag>
                        <Text strong style={{ color: '#2c1e16' }}>
                          {order.id}
                        </Text>
                      </Space>
                      <Text strong style={{ color: '#cf1322', fontSize: 15 }}>
                        {order.totalAmount.toLocaleString()} đ
                      </Text>
                    </div>

                    <div
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        fontSize: 12.5,
                        color: '#7a685b',
                      }}
                    >
                      <span>
                        <ClockCircleOutlined style={{ marginRight: 5 }} />
                        {order.createdAt}
                      </span>
                      <span>{order.items.length} món</span>
                    </div>
                  </div>
                );
              })}
            </Card>
          </Col>

          {/* Cột phải: Phiếu chi tiết & Thanh toán */}
          <Col xs={24} lg={14}>
            {selectedOrder && (
              <Card
                className="pos-panel-card"
                title={
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span>Chi tiết thanh toán — {selectedOrder.tableName}</span>
                    <Tag color="processing">Chờ thanh toán</Tag>
                  </div>
                }
              >
                <div
                  style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: 18,
                    marginBottom: 16,
                    fontSize: 13.5,
                    color: '#594a3c',
                  }}
                >
                  <span>
                    <strong>Mã đơn hàng:</strong> {selectedOrder.id}
                  </span>
                  <span>
                    <UserOutlined style={{ marginRight: 5 }} />
                    <strong>Nhân viên phục vụ:</strong> {selectedOrder.staffName}
                  </span>
                </div>

                {selectedOrder.note && (
                  <div
                    style={{
                      background: '#fffbe6',
                      border: '1px solid #ffe58f',
                      borderRadius: 10,
                      padding: '8px 12px',
                      marginBottom: 14,
                      fontSize: 13,
                      color: '#874d00',
                    }}
                  >
                    <strong>Ghi chú:</strong> {selectedOrder.note}
                  </div>
                )}

                <div className="invoice-receipt-box">
                  {selectedOrder.items.map((item, idx) => (
                    <div key={`${item.productId}-${idx}`} className="receipt-line-item">
                      <div>
                        <Text strong style={{ color: '#2c1e16' }}>
                          {item.productName}
                        </Text>
                        <Text type="secondary" style={{ marginLeft: 8, fontSize: 13 }}>
                          (x{item.quantity})
                        </Text>
                      </div>
                      <Text strong style={{ color: '#3e2723' }}>
                        {(item.price * item.quantity).toLocaleString()} đ
                      </Text>
                    </div>
                  ))}
                </div>

                <Divider style={{ margin: '18px 0' }} />

                <div style={{ marginBottom: 18 }}>
                  <Text strong style={{ display: 'block', marginBottom: 10, color: '#2c1e16' }}>
                    Phương thức thanh toán:
                  </Text>
                  <Radio.Group
                    value={method}
                    onChange={(e) => {
                      setMethod(e.target.value);
                      if (e.target.value === 'Tiền mặt' && !cashReceived) {
                        setCashReceived(selectedOrder.totalAmount);
                      }
                    }}
                    size="large"
                  >
                    <Radio.Button value="Tiền mặt">
                      <DollarCircleOutlined style={{ marginRight: 6 }} />
                      Tiền mặt
                    </Radio.Button>
                    <Radio.Button value="Chuyển khoản">
                      <QrcodeOutlined style={{ marginRight: 6 }} />
                      Chuyển khoản (QR mô phỏng)
                    </Radio.Button>
                  </Radio.Group>
                </div>

                {method === 'Tiền mặt' ? (
                  <div
                    style={{
                      background: '#faf6f0',
                      borderRadius: 12,
                      padding: 14,
                      marginBottom: 18,
                      border: '1px solid #ede2d2',
                    }}
                  >
                    <Row gutter={[12, 12]} align="middle">
                      <Col xs={24} sm={12}>
                        <Text style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>
                          Tiền khách đưa (VNĐ):
                        </Text>
                        <InputNumber
                          style={{ width: '100%' }}
                          min={0}
                          step={5000}
                          value={cashReceived ?? selectedOrder.totalAmount}
                          onChange={(val) => setCashReceived(val)}
                          formatter={(v) => `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                          parser={(v) => v.replace(/\$\s?|(,*)/g, '')}
                        />
                      </Col>
                      <Col xs={24} sm={12}>
                        <Text style={{ display: 'block', marginBottom: 6, fontSize: 13 }}>
                          Tiền thừa trả khách:
                        </Text>
                        <Text strong style={{ fontSize: 16, color: '#389e0d' }}>
                          {changeAmount.toLocaleString()} đ
                        </Text>
                      </Col>
                    </Row>
                  </div>
                ) : (
                  <div
                    style={{
                      background: '#f4f8ff',
                      border: '1px solid #d6e4ff',
                      borderRadius: 12,
                      padding: 14,
                      marginBottom: 18,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 16,
                    }}
                  >
                    <div
                      style={{
                        width: 76,
                        height: 76,
                        borderRadius: 10,
                        background: '#fff',
                        border: '1px solid #adc6ff',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        flexShrink: 0,
                      }}
                    >
                      <QrcodeOutlined style={{ fontSize: 32, color: '#1d39c4' }} />
                      <span style={{ fontSize: 10, color: '#595959', marginTop: 2 }}>QR DEMO</span>
                    </div>
                    <div style={{ fontSize: 13, color: '#262626' }}>
                      <div>
                        <strong>Ngân hàng mô phỏng:</strong> Vietcombank / BIDV
                      </div>
                      <div>
                        <strong>Nội dung:</strong> {selectedOrder.id} - {selectedOrder.tableName}
                      </div>
                      <div>
                        <strong>Số tiền:</strong>{' '}
                        <Text strong type="danger">
                          {selectedOrder.totalAmount.toLocaleString()} đ
                        </Text>
                      </div>
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'baseline',
                    marginBottom: 20,
                  }}
                >
                  <Text strong style={{ fontSize: 17, color: '#2c1e16' }}>
                    Tổng tiền thanh toán:
                  </Text>
                  <Text strong style={{ fontSize: 24, color: '#cf1322' }}>
                    {selectedOrder.totalAmount.toLocaleString()} đ
                  </Text>
                </div>

                <Button
                  type="primary"
                  size="large"
                  icon={<CheckCircleOutlined />}
                  block
                  className="pay-confirm-btn"
                  loading={submitting}
                  onClick={handleConfirmPayment}
                >
                  Xác nhận thanh toán & Xuất hóa đơn
                </Button>
              </Card>
            )}
          </Col>
        </Row>
      )}
    </div>
  );
}