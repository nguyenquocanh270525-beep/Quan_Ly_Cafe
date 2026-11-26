import React, { useState, useMemo, useEffect } from 'react';
import {
  Row,
  Col,
  Card,
  Input,
  Select,
  Button,
  InputNumber,
  Typography,
  Divider,
  Space,
  Tag,
  Pagination,
  message,
} from 'antd';
import {
  PlusOutlined,
  DeleteOutlined,
  ShoppingCartOutlined,
  SearchOutlined,
  CoffeeOutlined,
  CheckCircleOutlined,
} from '@ant-design/icons';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dayjs from 'dayjs';
import { storageService } from '../../services/storageService';
import { useAuth } from '../../contexts/AuthContext';

const { Title, Text } = Typography;

export default function CreateOrder() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  const products = useMemo(
    () => storageService.getAll('products').filter((p) => p.status === 'Available'),
    []
  );
  const categories = useMemo(() => storageService.getAll('categories'), []);
  const availableTables = useMemo(
    () => storageService.getAll('tables').filter((t) => t.status === 'Available'),
    []
  );

  const [selectedTableId, setSelectedTableId] = useState(searchParams.get('tableId') || undefined);
  const [selectedCat, setSelectedCat] = useState('ALL');
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState([]);
  const [note, setNote] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(6);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCat === 'ALL' || p.categoryId === selectedCat;
      const matchName = p.name.toLowerCase().includes(search.toLowerCase());
      return matchCat && matchName;
    });
  }, [products, selectedCat, search]);

  // Khi lọc danh mục hoặc tìm kiếm thì đưa về trang 1
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCat, search]);

  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredProducts.slice(start, start + pageSize);
  }, [filteredProducts, currentPage, pageSize]);

  const addToCart = (product) => {
    setCart((prev) => {
      const exist = prev.find((i) => i.productId === product.id);
      if (exist) {
        return prev.map((i) =>
          i.productId === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          productName: product.name,
          price: product.price,
          quantity: 1,
        },
      ];
    });
    message.success({ content: `Đã thêm ${product.name}`, duration: 0.9 });
  };

  const updateQty = (productId, qty) => {
    if (!qty || qty <= 0) {
      setCart((prev) => prev.filter((i) => i.productId !== productId));
    } else {
      setCart((prev) =>
        prev.map((i) => (i.productId === productId ? { ...i, quantity: qty } : i))
      );
    }
  };

  const totalItems = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const totalAmount = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const handleConfirmOrder = () => {
    if (!selectedTableId) {
      return message.warning('Vui lòng chọn bàn phục vụ!');
    }
    if (cart.length === 0) {
      return message.warning('Giỏ hàng đang trống, hãy chọn ít nhất 1 món!');
    }

    const table = availableTables.find((t) => t.id === selectedTableId);
    const newOrder = {
      id: `ORD-${dayjs().format('YYYYMMDD-HHmmss')}`,
      tableId: table.id,
      tableName: table.name,
      staffName: user.fullName,
      createdAt: dayjs().format('YYYY-MM-DD HH:mm:ss'),
      status: 'Pending',
      note,
      totalAmount,
      items: cart,
    };

    storageService.add('orders', newOrder);
    storageService.update('tables', table.id, { status: 'Occupied' });
    message.success(`Đã tạo đơn hàng cho ${table.name}!`);
    navigate('/orders');
  };

  return (
    <Row gutter={[22, 22]}>
      {/* Cột trái: Thực đơn */}
      <Col xs={24} lg={15}>
        <div className="page-header" style={{ marginBottom: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, color: '#2c1e16' }}>
              Thực đơn đồ uống
            </Title>
            <Text type="secondary">Rê chuột hoặc bấm + Thêm để đưa món vào đơn hàng</Text>
          </div>
          <Tag color="brown">{filteredProducts.length} món khả dụng</Tag>
        </div>

        <div className="pos-filter-bar">
          <Input
            prefix={<SearchOutlined style={{ color: '#8c5a3c' }} />}
            placeholder="Tìm món..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ width: 220, borderRadius: 10 }}
            allowClear
          />
          <Select
            value={selectedCat}
            onChange={setSelectedCat}
            style={{ width: 190 }}
            options={[
              { value: 'ALL', label: 'Tất cả danh mục' },
              ...categories.map((c) => ({ value: c.id, label: c.name })),
            ]}
          />
        </div>

        <Row gutter={[14, 14]}>
          {paginatedProducts.map((p) => {
            const inCart = cart.find((c) => c.productId === p.id);
            return (
              <Col xs={12} sm={8} key={p.id}>
                <Card
                  className="pos-menu-card"
                  size="small"
                  bodyStyle={{
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flex: 1,
                  }}
                  cover={
                    <div className="pos-menu-img-wrap">
                      <img alt={p.name} src={p.image} className="pos-menu-img" />
                      {inCart && (
                        <Tag
                          color="#6f4e37"
                          style={{
                            position: 'absolute',
                            top: 8,
                            right: 8,
                            margin: 0,
                            fontWeight: 600,
                            borderRadius: 8,
                          }}
                        >
                          Đang chọn: {inCart.quantity}
                        </Tag>
                      )}
                    </div>
                  }
                >
                  <div
                    style={{
                      fontWeight: 600,
                      fontSize: 14,
                      color: '#2c1e16',
                      marginBottom: 10,
                      lineHeight: 1.35,
                    }}
                  >
                    {p.name}
                  </div>

                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      gap: 6,
                    }}
                  >
                    <Text strong style={{ color: '#cf1322', fontSize: 14.5 }}>
                      {p.price.toLocaleString()} đ
                    </Text>
                    <Button
                      type="primary"
                      size="small"
                      icon={<PlusOutlined />}
                      className="pos-add-btn"
                      onClick={() => addToCart(p)}
                    >
                      Thêm
                    </Button>
                  </div>
                </Card>
              </Col>
            );
          })}
        </Row>

        {filteredProducts.length > 0 && (
          <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: 18 }}>
            <Pagination
              current={currentPage}
              pageSize={pageSize}
              total={filteredProducts.length}
              pageSizeOptions={[6, 9, 12]}
              showSizeChanger
              showTotal={(total) => `Tổng ${total} món`}
              onChange={(page, size) => {
                setCurrentPage(page);
                setPageSize(size);
              }}
            />
          </div>
        )}
      </Col>

      {/* Cột phải: Chi tiết đơn hàng mới */}
      <Col xs={24} lg={9}>
        <Card
          className="pos-cart-card"
          title={
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <Space>
                <ShoppingCartOutlined style={{ color: '#6f4e37', fontSize: 18 }} />
                <span style={{ color: '#2c1e16', fontWeight: 700 }}>Chi tiết đơn hàng mới</span>
              </Space>
              {totalItems > 0 && <Tag color="brown">{totalItems} món</Tag>}
            </div>
          }
        >
          <div style={{ marginBottom: 14 }}>
            <Text strong style={{ color: '#3e2723' }}>
              Chọn bàn trống:
            </Text>
            <Select
              placeholder="-- Chọn bàn --"
              size="large"
              style={{ width: '100%', marginTop: 6 }}
              value={selectedTableId}
              onChange={setSelectedTableId}
              options={availableTables.map((t) => ({
                value: t.id,
                label: `${t.name} (${t.area} • ${t.capacity} ghế)`,
              }))}
            />
          </div>

          {cart.length === 0 ? (
            <div className="pos-empty-cart">
              <CoffeeOutlined style={{ fontSize: 28, color: '#b08968', marginBottom: 6 }} />
              <div style={{ fontSize: 13.5 }}>Chưa có món nào được chọn</div>
            </div>
          ) : (
            <div style={{ maxHeight: 280, overflowY: 'auto', paddingRight: 2 }}>
              {cart.map((item) => (
                <div key={item.productId} className="pos-cart-item">
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div
                      style={{
                        fontWeight: 600,
                        color: '#2c1e16',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {item.productName}
                    </div>
                    <Text type="secondary" style={{ fontSize: 12.5 }}>
                      {item.price.toLocaleString()} đ × {item.quantity} ={' '}
                      <strong style={{ color: '#4a2c18' }}>
                        {(item.price * item.quantity).toLocaleString()} đ
                      </strong>
                    </Text>
                  </div>

                  <Space size={6}>
                    <InputNumber
                      min={1}
                      max={50}
                      size="small"
                      value={item.quantity}
                      onChange={(v) => updateQty(item.productId, v)}
                      style={{ width: 58, borderRadius: 7 }}
                    />
                    <Button
                      type="text"
                      danger
                      size="small"
                      className="action-btn-hover"
                      icon={<DeleteOutlined />}
                      onClick={() => updateQty(item.productId, 0)}
                    />
                  </Space>
                </div>
              ))}
            </div>
          )}

          <Input.TextArea
            rows={2}
            placeholder="Ghi chú đơn hàng (VD: ít đường, nhiều đá)..."
            value={note}
            onChange={(e) => setNote(e.target.value)}
            style={{ marginTop: 12, borderRadius: 10 }}
          />

          <Divider style={{ margin: '16px 0' }} />

          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'baseline',
              fontSize: 18,
              fontWeight: 700,
              marginBottom: 16,
            }}
          >
            <span style={{ color: '#2c1e16' }}>Tổng cộng:</span>
            <span style={{ color: '#cf1322', fontSize: 22 }}>
              {totalAmount.toLocaleString()} đ
            </span>
          </div>

          <Button
            type="primary"
            size="large"
            icon={<CheckCircleOutlined />}
            block
            className="pos-submit-btn"
            onClick={handleConfirmOrder}
          >
            Xác nhận tạo đơn hàng
          </Button>
        </Card>
      </Col>
    </Row>
  );
}