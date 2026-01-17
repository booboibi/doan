import React, { useContext, useEffect, useState } from 'react';
import { AuthContext } from '../../../contexts/AuthContext';
import { getRepairmanFormUser } from '../../../services/Api';
import { formatDateTime } from '../../../shared/utils';
import { Table, Tabs, Tag } from 'antd';

const FormRegistered = () => {
  const { userInfo } = useContext(AuthContext);
  const [forms, setForms] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const fetchForms = async () => {
      try {
        setLoading(true);
        const res = await getRepairmanFormUser(userInfo?.data.id);
        setForms(res.data.data);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };

    if (userInfo?.data.id) {
      fetchForms();
    }
  }, [userInfo]);

  const getStatusTag = (status) => {
    switch (status) {
      case 'Accepted':
        return <Tag color='green'>Được chấp nhận</Tag>;
      case 'Rejected':
        return <Tag color='red'>Đã từ chối</Tag>;
      case 'Processing':
      default:
        return <Tag color='orange'>Đang chờ duyệt</Tag>;
    }
  };

  const filteredForms = forms.filter((form) => {
    if (activeTab === 'all') return true;
    return form.status === activeTab;
  });

  const columns = [
    {
      title: '#',
      dataIndex: 'index',
      key: 'index',
      width: 60,
      render: (_, __, index) => index + 1,
    },
    {
      title: 'Dịch vụ',
      dataIndex: ['detail', 'serviceDevice', 'name'],
      key: 'service',
      render: (text) => text || 'Không rõ',
    },
    {
      title: 'Ngày gửi',
      dataIndex: 'createdAt',
      key: 'createdAt',
      render: (date) =>
        date && date !== '0001-01-01T00:00:00'
          ? formatDateTime(date)
          : 'Chưa xác định',
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      key: 'status',
      render: (status) => getStatusTag(status),
    },
  ];

  return (
    <div>
      <Tabs
        activeKey={activeTab}
        onChange={(key) => setActiveTab(key)}
        items={[
          { key: 'all', label: 'Tất cả' },
          { key: 'Processing', label: 'Đang xử lý' },
          { key: 'Accepted', label: 'Được chấp nhận' },
          { key: 'Rejected', label: 'Bị từ chối' },
        ]}
      />

      <Table
        loading={loading}
        columns={columns}
        dataSource={filteredForms}
        rowKey='id'
        pagination={{ pageSize: 5 }}
        locale={{
          emptyText: 'Không có đơn đăng ký nào.',
        }}
      />
    </div>
  );
};

export default FormRegistered;
