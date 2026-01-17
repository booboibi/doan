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

const ListRepair = () => {
  const [repairmen, setRepairmen] = useState([]);
  const [loading, setLoading] = useState(true);

  const [searchName, setSearchName] = useState('');
  const [filterStatus, setFilterStatus] = useState('Tất cả');
  const [filterStarRange, setFilterStarRange] = useState('Tất cả');

  const [currentPage, setCurrentPage] = useState(1);

  const starRanges = [
    { label: 'Tất cả', value: 'Tất cả' },
    { label: '< 1 sao', value: '0-1' },
    { label: '1 - 2 sao', value: '1-2' },
    { label: '2 - 3 sao', value: '2-3' },
    { label: '3 - 4 sao', value: '3-4' },
    { label: '4 - 5 sao', value: '4-5' },
  ];

  useEffect(() => {
    fetchRepairmen();
  }, []);

  const fetchRepairmen = async () => {
    try {
      setLoading(true);
      const res = await getCustomer();
      const all = res.data.data || [];
      const onlyRepairmen = all.filter(
        (u) => u.role?.toLowerCase() === 'repairman',
      );
      setRepairmen(onlyRepairmen);
    } catch (err) {
      console.error('Lỗi lấy danh sách kỹ thuật viên', err);
    } finally {
      setLoading(false);
    }
  };

  /* ================= FILTER ================= */
  const filteredRepairmen = repairmen
    .filter((c) =>
      searchName
        ? c.fullName?.toLowerCase().includes(searchName.toLowerCase())
        : true,
    )
    .filter((c) =>
      filterStatus === 'Tất cả' ? true : c.status === filterStatus,
    )
    .filter((c) => {
      if (filterStarRange === 'Tất cả') return true;
      const [min, max] = filterStarRange.split('-').map(Number);
      const avg = parseFloat(c.average);
      if (isNaN(avg)) return false;
      return avg >= min && avg < max;
    });

  /* ================= ACTIONS ================= */
  const confirmDelete = (userId) => {
    Modal.confirm({
      title: 'Xác nhận xoá kỹ thuật viên',
      icon: <ExclamationCircleOutlined />,
      content: 'Bạn có chắc chắn muốn xoá kỹ thuật viên này?',
      okText: 'Xoá',
      okButtonProps: { danger: true },
      cancelText: 'Huỷ',
      onOk: async () => {
        try {
          await deleteCustomer(userId);
          message.success('Đã xoá kỹ thuật viên');
          fetchRepairmen();
        } catch {
          message.error('Xoá thất bại');
        }
      },
    });
  };

  const confirmToggleStatus = (user) => {
    Modal.confirm({
      title: 'Xác nhận thay đổi trạng thái',
      icon: <ExclamationCircleOutlined />,
      content: `Bạn có muốn ${
        user.status === 'Active' ? 'vô hiệu hoá' : 'kích hoạt'
      } kỹ thuật viên này?`,
      okText: 'Xác nhận',
      cancelText: 'Huỷ',
      onOk: async () => {
        try {
          const newStatus = user.status === 'Active' ? 'Inactive' : 'Active';
          await updateStatus(user.id, { status: newStatus });
          message.success('Cập nhật trạng thái thành công');
          fetchRepairmen();
        } catch {
          message.error('Cập nhật trạng thái thất bại');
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
      title: 'Trạng thái',
      dataIndex: 'status',
      render: (status) => (
        <Tag color={status === 'Active' ? 'green' : 'default'}>{status}</Tag>
      ),
    },
    {
      title: '⭐ Trung bình',
      dataIndex: 'average',
      render: (v) => (v != null ? `${v} ⭐` : 'Chưa có'),
    },
    {
      title: 'Lượt đánh giá',
      dataIndex: 'reviewCount',
      render: (v) => v ?? 0,
    },
    {
      title: 'Thao tác',
      render: (_, record) => (
        <Space>
          <Button
            type='text'
            icon={<PoweroffOutlined />}
            onClick={() => confirmToggleStatus(record)}
          />
          <Button
            danger
            type='text'
            icon={<DeleteOutlined />}
            onClick={() => confirmDelete(record.id)}
          />
        </Space>
      ),
    },
  ];

  return (
    <div>
      <h3 style={{ marginBottom: 16 }}>Danh sách kỹ thuật viên</h3>

      {/* FILTER */}
      <Space style={{ marginBottom: 16}} wrap>
        <Search
          placeholder='Tìm theo tên'
          allowClear
          onChange={(e) => {
            setSearchName(e.target.value);
            setCurrentPage(1);
          }}
          style={{ width: 400 }}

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
          value={filterStarRange}
          style={{ width: 160 }}
          onChange={setFilterStarRange}
        >
          {starRanges.map((s) => (
            <Option key={s.value} value={s.value}>
              {s.label}
            </Option>
          ))}
        </Select>
      </Space>

      {/* TABLE */}
      {loading ? (
        <Spin />
      ) : (
        <Table
          rowKey='id'
          columns={columns}
          dataSource={filteredRepairmen}
          pagination={{
            current: currentPage,
            pageSize: ITEMS_PER_PAGE,
            total: filteredRepairmen.length,
            onChange: (page) => setCurrentPage(page),
          }}
          locale={{ emptyText: 'Không có dữ liệu' }}
        />
      )}
    </div>
  );
};

export default ListRepair;
