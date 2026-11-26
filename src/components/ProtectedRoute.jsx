import React from 'react';
import { Navigate } from 'react-router-dom';
import { Result, Button } from 'antd';
import { useAuth } from '../contexts/AuthContext';

export default function ProtectedRoute({ children, allowedRoles }) {
  const { user } = useAuth();

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return (
      <Result
        status="403"
        title="403 - Không có quyền truy cập"
        subTitle={`Vai trò "${user.role}" không được phép truy cập chức năng này.`}
        extra={
          <Button type="primary" href="/">
            Quay lại trang chủ
          </Button>
        }
      />
    );
  }

  return children;
}