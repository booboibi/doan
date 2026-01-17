/* eslint-disable no-unused-vars */
import React, { useEffect, useState } from 'react';
import {
  Table,
  Input,
  Select,
  Tag,
  Button,
  Modal,
  Spin,
  Space,
  message,
} from 'antd';
import {
  DeleteOutlined,
  PoweroffOutlined,
  ExclamationCircleOutlined,
} from '@ant-design/icons';

import { getCustomer, updateStatus, deleteCustomer } from '../../services/Api';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';
import { formatDateTime } from '../../shared/utils/formatDate';

const { Search } = Input;
const { Option } = Select;

const ListCustomer = () => {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tất cả');
  const [filterRole, setFilterRole] = useState('Tất cả');
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    fetchCustomers();
  }, []);

  const fetchCustomers = async () => {
    try {
      setLoading(true);
      const res = await getCustomer();
      setCustomers(res.data.data || []);
    } catch (err) {
      console.error('Lỗi lấy danh sách khách hàng', err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER ================= */
  const filteredCustomers = customers
    .filter((c) =>
      searchName
        ? c.fullName?.toLowerCase().includes(searchName.toLowerCase())
        : true,
    )
    .filter((c) => {
      const role = c.role?.toLowerCase();
      return filterRole === 'Tất cả'
        ? role === 'customer' || role === 'repairman'
        : role === filterRole.toLowerCase();
    })
    .filter((c) =>
      filterStatus === 'Tất cả' ? true : c.status === filterStatus,
    );

  /* ================= ACTIONS ================= */
  const confirmDelete = (userId) => {
    Modal.confirm({
      title: 'Xác nhận xoá người dùng',
      icon: <ExclamationCircleOutlined />,
      content: 'Hành động này không thể hoàn tác!',
      okText: 'Xoá',
      okButtonProps: { danger: true },
      cancelText: 'Huỷ',
      onOk: async () => {
        try {
          await deleteCustomer(userId);
          message.success('Đã xoá người dùng');
          fetchCustomers();
        } catch {
          message.error('Không thể xoá người dùng');
        }
      },
    });
  };

  const confirmToggleStatus = (user) => {
    const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';

    Modal.confirm({
      title: 'Xác nhận thay đổi trạng thái',
      icon: <ExclamationCircleOutlined />,
      content: `Chuyển sang trạng thái ${newStatus}?`,
      okText: 'Xác nhận',
      cancelText: 'Huỷ',
      onOk: async () => {
        try {
          await updateStatus(user.id, { status: newStatus });
          message.success('Cập nhật trạng thái thành công');
          fetchCustomers();
        } catch {
          message.error('Không thể cập nhật trạng thái');
        }
      },
    });
  };

  /* ================= TABLE COLUMNS ================= */
  const columns = [
    {
      title: 'STT',
      width: 70,
      render: (_, __, index) => (currentPage - 1) * ITEMS_PER_PAGE + index + 1,
    },
    {
      title: 'Họ tên',
      dataIndex: 'fullName',
      render: (v) => v || 'Chưa có',
    },
    {
      title: 'Số điện thoại',
      dataIndex: 'phone',
      render: (v) => v || 'Chưa có',
    },
    {
      title: 'Email',
      dataIndex: 'email',
      render: (v) => v || 'Chưa có',
    },
    {
      title: 'Ngày tạo',
      dataIndex: 'createdAt',
      render: (v) => (v ? formatDateTime(v) : 'Không có'),
    },
    {
      title: 'Vai trò',
      dataIndex: 'role',
      render: (role) => (
        <Tag color={role?.toLowerCase() === 'repairman' ? 'gold' : 'blue'}>
          {role || 'N/A'}
        </Tag>
      ),
    },
    {
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'default'}>
          {status || 'Không rõ'}
        </Tag>
      ),
    },
    {
      title: 'Thao tác',
      render: (_, record) => (
        <Space>
          <Button
            type='text'
            icon={<PoweroffOutlined />}
            title='Bật / tắt trạng thái'
            onClick={() => confirmToggleStatus(record)}
          />
          <Button
            danger
            type='text'
            icon={<DeleteOutlined />}
            title='Xoá người dùng'
            onClick={() => confirmDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}>Danh sách khách hàng & kỹ thuật viên</h3>

      {/* FILTER */}
      <Space style={{ marginBottom: 16 }} wrap>
        <Search
          placeholder='Tìm theo tên'
          allowClear
          onChange={(e) => {
            setSearchName(e.target.value);
            setCurrentPage(1);
          }}
        />

        <Select
          value={filterStatus}
          style={{ width: 180 }}
          onChange={(v) => {
            setFilterStatus(v);
            setCurrentPage(1);
          }}
        >
          <Option value='Tất cả'>Tất cả trạng thái</Option>
          <Option value='Active'>Đang hoạt động</Option>
          <Option value='Inactive'>Đã vô hiệu hoá</Option>
        </Select>

        <Select
          value={filterRole}
          style={{ width: 160 }}
          onChange={(v) => {
            setFilterRole(v);
            setCurrentPage(1);
          }}
        >
          <Option value='Tất cả'>Tất cả vai trò</Option>
          <Option value='Customer'>Khách hàng</Option>
          <Option value='Repairman'>Kỹ thuật viên</Option>
        </Select>
      </Space>

      {/* TABLE */}
      {loading ? (
        <Spin />
      ) : (
        <Table
          rowKey='id'
          columns={columns}
          dataSource={filteredCustomers}
          pagination={{
            current: currentPage,
            pageSize: ITEMS_PER_PAGE,
            total: filteredCustomers.length,
            onChange: (page) => setCurrentPage(page),
          }}
          locale={{ emptyText: 'Không có dữ liệu' }}
        />
      )}
    </div>
  );
};

export default ListCustomer;
