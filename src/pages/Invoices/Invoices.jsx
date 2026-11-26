import React, { useState, useMemo } from 'react';
import { Table, Input, Button, Modal, Typography, Divider, Tag, Space } from 'antd';
import { EyeOutlined, PrinterOutlined, SearchOutlined } from '@ant-design/icons';
import { storageService } from '../../services/storageService';

const { Title, Text } = Typography;

export default function Invoices() {
  const invoices = useMemo(() => storageService.getAll('invoices'), []);
  const [search, setSearch] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);

  const filtered = useMemo(() => {
    return invoices.filter(
      (inv) =>
        inv.id.toLowerCase().includes(search.toLowerCase()) ||
        inv.tableName.toLowerCase().includes(search.toLowerCase()) ||
        inv.orderId.toLowerCase().includes(search.toLowerCase())
    );
  }, [invoices, search]);

  const filteredTotal = useMemo(
    () => filtered.reduce((sum, item) => sum + item.totalAmount, 0),
    [filtered]
  );

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Quản lý & Tra cứu hóa đơn
          </Title>
          <Text type="secondary">Tra cứu lịch sử thanh toán và in hóa đơn cho khách</Text>
        </div>

        <Space wrap>
          <div className="summary-pill">
            <span>Số hóa đơn:</span>
            <strong>{filtered.length}</strong>
          </div>
          <div className="summary-pill">
            <span>Tổng tiền:</span>
            <strong style={{ color: '#cf1322' }}>{filteredTotal.toLocaleString()} đ</strong>
          </div>
          <Input
            prefix={<SearchOutlined style={{ color: '#8c5a3c' }} />}
            placeholder="Tìm mã hóa đơn hoặc bàn..."
            style={{ width: 240, borderRadius: 10 }}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            allowClear
          />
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
              title: 'Mã hóa đơn',
              dataIndex: 'id',
              render: (t) => <Text strong style={{ color: '#4a2c18' }}>{t}</Text>,
            },
            { title: 'Mã đơn gốc', dataIndex: 'orderId' },
            {
              title: 'Bàn',
              dataIndex: 'tableName',
              render: (table) => <Tag color="brown">{table}</Tag>,
            },
            { title: 'Thu ngân', dataIndex: 'cashierName' },
            {
              title: 'Hình thức',
              dataIndex: 'paymentMethod',
              render: (m) => (
                <Tag color={m === 'Tiền mặt' ? 'green' : 'blue'}>{m}</Tag>
              ),
            },
            { title: 'Thời gian thanh toán', dataIndex: 'paidAt' },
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
              title: 'Thao tác',
              render: (_, record) => (
                <Button
                  size="small"
                  icon={<EyeOutlined />}
                  className="action-btn-hover"
                  onClick={() => setSelectedInvoice(record)}
                >
                  Xem & In
                </Button>
              ),
            },
          ]}
        />
      </div>

      <Modal
        title="Chi tiết hóa đơn bán hàng"
        open={!!selectedInvoice}
        onCancel={() => setSelectedInvoice(null)}
        footer={[
          <Button
            key="print"
            type="primary"
            icon={<PrinterOutlined />}
            className="primary-brown-btn"
            onClick={() => window.print()}
          >
            In hóa đơn
          </Button>,
          <Button key="close" className="action-btn-hover" onClick={() => setSelectedInvoice(null)}>
            Đóng
          </Button>,
        ]}
      >
        {selectedInvoice && (
          <div id="printable-invoice" style={{ padding: 12 }}>
            <div style={{ textAlign: 'center' }}>
              <Title level={4} style={{ margin: 0, color: '#3e2723' }}>
                PTIT COFFEE SHOP
              </Title>
              <Text type="secondary">Km10, Đường Nguyễn Trãi, Hà Đông, Hà Nội</Text>
              <Title level={5} style={{ marginTop: 12 }}>
                HÓA ĐƠN THANH TOÁN
              </Title>
            </div>
            <Divider style={{ margin: '10px 0' }} />
            <p><strong>Mã hóa đơn:</strong> {selectedInvoice.id}</p>
            <p><strong>Bàn phục vụ:</strong> {selectedInvoice.tableName}</p>
            <p><strong>Thu ngân:</strong> {selectedInvoice.cashierName}</p>
            <p><strong>Thời gian:</strong> {selectedInvoice.paidAt}</p>
            <p><strong>Thanh toán:</strong> {selectedInvoice.paymentMethod}</p>
            <Divider style={{ margin: '10px 0' }} />

            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #ddd', textAlign: 'left' }}>
                  <th>Món</th>
                  <th>SL</th>
                  <th>Đơn giá</th>
                  <th style={{ textAlign: 'right' }}>Thành tiền</th>
                </tr>
              </thead>
              <tbody>
                {selectedInvoice.items.map((item, idx) => (
                  <tr key={idx} style={{ borderBottom: '1px dashed #eee' }}>
                    <td style={{ padding: '6px 0' }}>{item.productName}</td>
                    <td>{item.quantity}</td>
                    <td>{item.price.toLocaleString()}</td>
                    <td style={{ textAlign: 'right' }}>
                      {(item.price * item.quantity).toLocaleString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            <Divider style={{ margin: '10px 0' }} />
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                fontSize: 18,
                fontWeight: 700,
              }}
            >
              <span>TỔNG CỘNG:</span>
              <span style={{ color: '#cf1322' }}>
                {selectedInvoice.totalAmount.toLocaleString()} VNĐ
              </span>
            </div>
            <p style={{ textAlign: 'center', marginTop: 16, fontStyle: 'italic' }}>
              Cảm ơn quý khách và hẹn gặp lại!
            </p>
          </div>
        )}
      </Modal>
    </div>
  );
}