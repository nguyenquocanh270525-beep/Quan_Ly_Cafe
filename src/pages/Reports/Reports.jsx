import React, { useState, useMemo } from 'react';
import {
  Card,
  Row,
  Col,
  Statistic,
  DatePicker,
  Table,
  Typography,
  Space,
  Segmented,
  Tag,
} from 'antd';
import {
  DollarCircleOutlined,
  FileTextOutlined,
  CoffeeOutlined,
  BarChartOutlined,
} from '@ant-design/icons';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import dayjs from 'dayjs';
import { storageService } from '../../services/storageService';

const { Title, Text } = Typography;
const { RangePicker } = DatePicker;

const PIE_COLORS = ['#6f4e37', '#a47148', '#d4a373', '#bc6c25', '#588157', '#3a5a40'];

export default function Reports() {
  const invoices = useMemo(() => storageService.getAll('invoices'), []);
  const [quickFilter, setQuickFilter] = useState('all');
  const [dateRange, setDateRange] = useState(null);

  const handleQuickChange = (val) => {
    setQuickFilter(val);
    const today = dayjs();
    if (val === 'all') {
      setDateRange(null);
    } else if (val === 'today') {
      setDateRange([today.startOf('day'), today.endOf('day')]);
    } else if (val === 'month') {
      setDateRange([today.startOf('month'), today.endOf('month')]);
    }
  };

  const handlePickerChange = (vals) => {
    setDateRange(vals);
    if (!vals || !vals[0] || !vals[1]) {
      setQuickFilter('all');
    } else {
      setQuickFilter('custom');
    }
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (!dateRange || !dateRange[0] || !dateRange[1]) return true;
      const paidDate = dayjs(inv.paidAt);
      return (
        !paidDate.isBefore(dateRange[0].startOf('day')) &&
        !paidDate.isAfter(dateRange[1].endOf('day'))
      );
    });
  }, [invoices, dateRange]);

  const totalRevenue = useMemo(
    () => filteredInvoices.reduce((sum, i) => sum + i.totalAmount, 0),
    [filteredInvoices]
  );

  const totalSoldItems = useMemo(
    () =>
      filteredInvoices.reduce(
        (sum, inv) => sum + inv.items.reduce((s, item) => s + item.quantity, 0),
        0
      ),
    [filteredInvoices]
  );

  const dailyChart = useMemo(() => {
    const dailyMap = {};
    filteredInvoices.forEach((inv) => {
      const day = inv.paidAt.split(' ')[0];
      dailyMap[day] = (dailyMap[day] || 0) + inv.totalAmount;
    });
    return Object.entries(dailyMap)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([date, revenue]) => ({ date, revenue }));
  }, [filteredInvoices]);

  const productStats = useMemo(() => {
    const map = {};
    filteredInvoices.forEach((inv) => {
      inv.items.forEach((item) => {
        if (!map[item.productName]) {
          map[item.productName] = { name: item.productName, quantity: 0, revenue: 0 };
        }
        map[item.productName].quantity += item.quantity;
        map[item.productName].revenue += item.price * item.quantity;
      });
    });
    return Object.values(map).sort((a, b) => b.revenue - a.revenue);
  }, [filteredInvoices]);

  return (
    <div>
      <div className="page-header">
        <div>
          <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
            Báo cáo & Thống kê doanh thu
          </Title>
          <Text type="secondary">Theo dõi hiệu quả kinh doanh và sản phẩm bán chạy</Text>
        </div>

        <Space wrap>
          <Segmented
            value={quickFilter}
            onChange={handleQuickChange}
            options={[
              { label: 'Tất cả', value: 'all' },
              { label: 'Hôm nay', value: 'today' },
              { label: 'Tháng này', value: 'month' },
            ]}
          />
          <RangePicker
            value={dateRange}
            onChange={handlePickerChange}
            format="YYYY-MM-DD"
            placeholder={['Ngày bắt đầu', 'Ngày kết thúc']}
          />
        </Space>
      </div>

      {/* 3 Thẻ KPI nổi bật */}
      <Row gutter={[18, 18]}>
        <Col xs={24} md={8}>
          <Card
            className="kpi-stat-card"
            style={{ background: 'linear-gradient(135deg, #fffaf4 0%, #f7e8d8 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Tổng doanh thu"
                value={totalRevenue}
                suffix="VNĐ"
                valueStyle={{ color: '#4a2c18', fontWeight: 700 }}
              />
              <div className="kpi-icon-box" style={{ background: '#6f4e37', color: '#fff' }}>
                <DollarCircleOutlined style={{ fontSize: 22 }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card
            className="kpi-stat-card"
            style={{ background: 'linear-gradient(135deg, #f4f8ff 0%, #e6f0ff 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Số hóa đơn đã xuất"
                value={filteredInvoices.length}
                valueStyle={{ color: '#1677ff', fontWeight: 700 }}
              />
              <div className="kpi-icon-box" style={{ background: '#1677ff', color: '#fff' }}>
                <FileTextOutlined style={{ fontSize: 22 }} />
              </div>
            </div>
          </Card>
        </Col>

        <Col xs={24} md={8}>
          <Card
            className="kpi-stat-card"
            style={{ background: 'linear-gradient(135deg, #f6ffed 0%, #e4f7d4 100%)' }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Statistic
                title="Tổng số ly/bánh đã bán"
                value={totalSoldItems}
                valueStyle={{ color: '#389e0d', fontWeight: 700 }}
              />
              <div className="kpi-icon-box" style={{ background: '#389e0d', color: '#fff' }}>
                <CoffeeOutlined style={{ fontSize: 22 }} />
              </div>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Biểu đồ doanh thu & tỷ trọng sản phẩm */}
      <Row gutter={[18, 18]} style={{ marginTop: 20 }}>
        <Col xs={24} lg={15}>
          <Card
            className="pos-panel-card"
            title={
              <Space>
                <BarChartOutlined style={{ color: '#6f4e37' }} />
                <span>Biểu đồ doanh thu theo ngày</span>
              </Space>
            }
          >
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <BarChart data={dailyChart} margin={{ top: 10, right: 16, left: 4, bottom: 5 }}>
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
                    maxBarSize={56}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>

        <Col xs={24} lg={9}>
          <Card className="pos-panel-card" title="Tỷ trọng doanh thu theo món">
            <div style={{ width: '100%', height: 290 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={productStats}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="50%"
                    innerRadius={52}
                    outerRadius={88}
                    paddingAngle={3}
                  >
                    {productStats.map((entry, index) => (
                      <Cell key={entry.name} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(v) => `${Number(v).toLocaleString()} đ`} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </Card>
        </Col>
      </Row>

      {/* Bảng thống kê chi tiết */}
      <Card className="pos-panel-card" title="Thống kê chi tiết theo sản phẩm" style={{ marginTop: 20 }}>
        <Table
          dataSource={productStats}
          rowKey="name"
          pagination={{ pageSize: 6 }}
          columns={[
            {
              title: 'Xếp hạng',
              width: 90,
              render: (_, __, idx) => (
                <Tag color={idx === 0 ? 'gold' : idx === 1 ? 'default' : 'orange'}>
                  #{idx + 1}
                </Tag>
              ),
            },
            {
              title: 'Tên sản phẩm',
              dataIndex: 'name',
              render: (name) => <Text strong>{name}</Text>,
            },
            {
              title: 'Số lượng bán ra',
              dataIndex: 'quantity',
              render: (q) => <Tag color="brown">{q} phần</Tag>,
            },
            {
              title: 'Doanh thu mang lại',
              dataIndex: 'revenue',
              render: (v) => (
                <Text strong style={{ color: '#3e2723' }}>
                  {v.toLocaleString()} đ
                </Text>
              ),
            },
          ]}
        />
      </Card>
    </div>
  );
}