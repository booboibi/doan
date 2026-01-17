import React, { useContext, useState } from 'react';
import { Tabs, Spin, Card } from 'antd';
import RattingOrder from './RattingOrder';
import RattingCustomer from './RattingCustomer';
import { AuthContext } from '../../../contexts/AuthContext';

const Ratting = () => {
  const { userInfo, loading } = useContext(AuthContext);
  const userRole = userInfo?.data.role;

  const [activeTab, setActiveTab] = useState('your_order');

  if (!userInfo || loading) {
    return (
      <div style={{ textAlign: 'center', padding: 40 }}>
        <Spin size="large" />
      </div>
    );
  }

  const items = [
    {
      key: 'your_order',
      label: 'Đơn hàng của bạn',
      children: <RattingOrder />,
    },
  ];

  if (userRole === 'Repairman') {
    items.push({
      key: 'rating',
      label: 'Đánh giá',
      children: <RattingCustomer />,
    });
  }

  return (
    <div className="container my-4">
      <Card>
        <Tabs
          activeKey={activeTab}
          onChange={setActiveTab}
          items={items}
        />
      </Card>
    </div>
  );
};

export default Ratting;
