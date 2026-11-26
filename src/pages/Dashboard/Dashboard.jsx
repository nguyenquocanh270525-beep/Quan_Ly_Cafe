import React, { useMemo } from 'react';
import { Row, Col, Card, Statistic, Table, Tag, Typography, Space } from 'antd';
import {
  DollarSign,
  ShoppingBag,
  Armchair,
  CheckCircle,
  TrendingUp,
  Award,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from 'recharts';
import { storageService } from '../../services/storageService';

const { Title, Text } = Typography;

export default function Dashboard() {
  const orders = useMemo(() => storageService.getAll('orders'), []);
  const invoices = useMemo(() => storageService.getAll('invoices'), []);
  const tables = useMemo(() => storageService.getAll('tables'), []);

  const totalRevenue = useMemo(
    () => invoices.reduce((sum, inv) => sum + inv.totalAmount, 0),
    [invoices]
  );

  const occupiedTables = useMemo(
    () => tables.filter((t) => t.status === 'Occupied').length,
    [tables]
  );

  const availableTables = useMemo(
    () => tables.filter((t) => t.status === 'Available').length,
    [tables]
  );

  const chartData = useMemo(() => {
    const revenueMap = {};
    invoices.forEach((inv) => {
      const day = inv.paidAt.split(' ')[0];
      revenueMap[day] = (revenueMap[day] || 0) + inv.totalAmount;
    });
    return Object.entries(revenueMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue }));
  }, [invoices]);

  const topProducts = useMemo(() => {
    const productCount = {};
    invoices.forEach((inv) => {
      inv.items.forEach((item) => {
        productCount[item.productName] = (productCount[item.productName] || 0) + item.quantity;
      });
    });
    return Object.entries(productCount)
      .map(([name, qty]) => ({ key: name, name, qty }))
      .sort((a, b) => b.qty - a.qty)
      .slice(0, 5);
  }, [invoices]);

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Tổng quan hoạt động quán cà phê
          </Title>
          <Text type="secondary">Cập nhật nhanh doanh thu, trạng thái bàn và đơn gọi món</Text>
        </div>
        <Tag color="brown" style={{ padding: '4px 12px', borderRadius: 10, fontWeight: 500 }}>
          Trực tiếp từ dữ liệu hệ thống
        </Tag>
      </div>

      {/* 4 Thẻ KPI */}
      <Row gutter={[16, 16]}>
        <Col xs={24} sm={12} lg={6}>
          <Card
            className="dash-kpi-card"
            bordered={false}
            style={{ background: 'linear-gradient(135deg, #fffaf4 0%, #f7e8d8 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Tổng doanh thu"
                value={totalRevenue}
                suffix="đ"
                valueStyle={{ color: '#4a2c18', fontWeight: 700 }}
              />
              <div className="dash-icon-badge" style={{ background: '#6f4e37', color: '#fff' }}>
                <DollarSign size={22} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            className="dash-kpi-card"
            bordered={false}
            style={{ background: 'linear-gradient(135deg, #f4f8ff 0%, #e5f0ff 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Tổng số đơn hàng"
                value={orders.length}
                valueStyle={{ color: '#1677ff', fontWeight: 700 }}
              />
              <div className="dash-icon-badge" style={{ background: '#1677ff', color: '#fff' }}>
                <ShoppingBag size={22} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            className="dash-kpi-card"
            bordered={false}
            style={{ background: 'linear-gradient(135deg, #fff5f5 0%, #ffe3e3 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Bàn đang phục vụ"
                value={`${occupiedTables} / ${tables.length}`}
                valueStyle={{ color: '#cf1322', fontWeight: 700 }}
              />
              <div className="dash-icon-badge" style={{ background: '#cf1322', color: '#fff' }}>
                <Armchair size={22} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} sm={12} lg={6}>
          <Card
            className="dash-kpi-card"
            bordered={false}
            style={{ background: 'linear-gradient(135deg, #f6ffed 0%, #e2f6d0 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Bàn đang trống"
                value={availableTables}
                valueStyle={{ color: '#389e0d', fontWeight: 700 }}
              />
              <div className="dash-icon-badge" style={{ background: '#389e0d', color: '#fff' }}>
                <CheckCircle size={22} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Biểu đồ & Top sản phẩm bán chạy */}
      <Row gutter={[18, 18]} style={{ marginTop: 20 }}>
        <Col xs={24} lg={14}>
          <Card
            className="dash-section-card"
            title={
              <Space>
                <TrendingUp size={18} color="#6f4e37" />
                <span>Biểu đồ doanh thu theo ngày</span>
              </Space>
            }
          >
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={chartData} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#efe7dc" />
                  <XAxis dataKey="date" tick={{ fill: '#594a3c', fontSize: 12 }} />
                  <YAxis tick={{ fill: '#594a3c', fontSize: 12 }} />
                  <Tooltip
                    formatter={(v) => [`${Number(v).toLocaleString()} đ`, 'Doanh thu']}
                    contentStyle={{
                      borderRadius: 10,
                      border: '1px solid #e6d8c5',
                      boxShadow: '0 6px 16px rgba(0,0,0,0.08)',
                    }}
                  />
                  <Bar
                    dataKey="revenue"
                    name="Doanh thu"
                    fill="#6f4e37"
                    radius={[8, 8, 0, 0]}
                    maxBarSize={58}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={10}>
          <Card
            className="dash-section-card"
            title={
              <Space>
                <Award size={18} color="#6f4e37" />
                <span>Top sản phẩm bán chạy</span>
              </Space>
            }
          >
            {topProducts.map((item, idx) => (
              <div key={item.key} className="top-product-row">
                <Space>
                  <Tag
                    color={idx === 0 ? 'gold' : idx === 1 ? 'default' : 'orange'}
                    style={{ margin: 0, fontWeight: 700, borderRadius: 7 }}
                  >
                    #{idx + 1}
                  </Tag>
                  <Text strong style={{ color: '#2c1e16' }}>
                    {item.name}
                  </Text>
                </Space>
                <Tag color="brown" style={{ margin: 0, fontWeight: 600, borderRadius: 8 }}>
                  {item.qty} phần
                </Tag>
              </div>
            ))}
          </Card>
        </Col>
      </Row>

      {/* Đơn hàng gần đây */}
      <Card
        className="dash-section-card"
        style={{ marginTop: 20 }}
        title={
          <Space>
            <Clock size={18} color="#6f4e37" />
            <span>Đơn hàng gần đây</span>
          </Space>
        }
      >
        <Table
          className="styled-data-table"
          dataSource={orders.slice(0, 5)}
          rowKey="id"
          pagination={false}
          size="small"
          columns={[
            {
              title: 'Mã đơn',
              dataIndex: 'id',
              render: (id) => <Text strong style={{ color: '#3e2723' }}>{id}</Text>,
            },
            {
              title: 'Bàn',
              dataIndex: 'tableName',
              render: (table) => <Tag color="brown">{table}</Tag>,
            },
            { title: 'Nhân viên', dataIndex: 'staffName' },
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
          ]}
        />
      </Card>
    </div>
  );
}