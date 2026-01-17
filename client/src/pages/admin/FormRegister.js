/* eslint-disable react-hooks/exhaustive-deps */
import React, { useState, useMemo } from 'react';
import {
  Table,
  Tag,
  Button,
  Select,
  Modal,
  Image,
  message,
  Pagination,
} from 'antd';
import { useQuery, useMutation, useQueryClient } from 'react-query';

import {
  getInfo,
  getRepairmanForms,
  updateRepairmanForm,
  getAddress,
} from '../../services/Api';

import { formatDate } from '../../shared/utils';
import { getImage } from '../../shared/utils/getImage';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';

const { Option } = Select;

const FormRegister = () => {
  const queryClient = useQueryClient();

  const [filterStatus, setFilterStatus] = useState('All');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedForm, setSelectedForm] = useState(null);
  const [showModal, setShowModal] = useState(false);

  /* =======================
      QUERY: FORMS
  ======================= */
  const { data, isLoading } = useQuery({
    queryKey: ['repairmanForms', currentPage],
    queryFn: async () => {
      const offset = (currentPage - 1) * ITEMS_PER_PAGE;
      const res = await getRepairmanForms({
        params: { offset, limit: ITEMS_PER_PAGE },
      });
      return res.data.data;
    },
    keepPreviousData: true,
  });

  const forms = data?.items || [];
  const totalItems = data?.totalItems || 0;

  /* =======================
      QUERY: USER INFO
  ======================= */
  const userIds = useMemo(
    () => [...new Set(forms.map((f) => f.userId))],
    [forms],
  );

  const { data: userInfoMap = {} } = useQuery({
    queryKey: ['users', userIds],
    enabled: userIds.length > 0,
    queryFn: async () => {
      const map = {};
      await Promise.all(
        userIds.map(async (id) => {
          const res = await getInfo(id);
          map[id] = res.data.data;
        }),
      );
      return map;
    },
  });

  /* =======================
      QUERY: ADDRESS
  ======================= */
  const { data: mainAddressMap = {} } = useQuery({
    queryKey: ['addresses', userIds],
    enabled: userIds.length > 0,
    queryFn: async () => {
      const map = {};
      await Promise.all(
        userIds.map(async (id) => {
          try {
            const res = await getAddress(id);
            const main = res.data.data.find((a) => a.addressMain);
            if (main) {
              map[id] = `${main.street}, ${main.ward}, ${main.city}`;
            }
          } catch {}
        }),
      );
      return map;
    },
  });

  /* =======================
      MUTATION: UPDATE STATUS
  ======================= */
  const updateStatusMutation = useMutation({
    mutationFn: ({ formId, status }) => updateRepairmanForm(formId, { status }),
    onSuccess: () => {
      message.success('Cập nhật thành công!');
      queryClient.invalidateQueries(['repairmanForms']);
    },
    onError: () => {
      message.error('Có lỗi xảy ra!');
    },
  });

  const handleStatusChange = (formId, status) => {
    Modal.confirm({
      title: 'Xác nhận',
      content:
        status === 'Accepted'
          ? "Bạn có chắc muốn duyệt đơn và cấp vai trò 'Thợ'?"
          : 'Bạn có chắc muốn từ chối đơn?',
      onOk: () => {
        updateStatusMutation.mutate({ formId, status });
        setShowModal(false);
      },
    });
  };

  /* =======================
      FILTER
  ======================= */
  const filteredForms = useMemo(() => {
    if (filterStatus === 'All') return forms;
    return forms.filter((f) => f.status === filterStatus);
  }, [forms, filterStatus]);

  /* =======================
      TABLE COLUMNS
  ======================= */
  const columns = [
    {
      title: 'STT',
      render: (_, __, index) => index + 1 + (currentPage - 1) * ITEMS_PER_PAGE,
    },
    {
      title: 'Họ tên',
      render: (_, record) =>
        userInfoMap[record.userId]?.fullName || 'Đang tải...',
    },
    {
      title: 'Thiết bị',
      render: (_, record) => record.detail?.serviceDevice?.name || 'Không rõ',
    },
    {
      title: 'Khu vực',
      render: (_, record) => `${record.ward || ''}, ${record.city || ''}`,
    },
    {
      title: 'Ngày tạo',
      render: (_, record) =>
        record.createdAt ? formatDate(record.createdAt) : 'Không rõ',
    },
    {
      title: 'Trạng thái',
      render: (_, record) => {
        const color =
          record.status === 'Processing'
            ? 'warning'
            : record.status === 'Accepted'
              ? 'success'
              : 'error';

        const text =
          record.status === 'Processing'
            ? 'Đang xử lý'
            : record.status === 'Accepted'
              ? 'Đã duyệt'
              : 'Bị từ chối';

        return <Tag color={color}>{text}</Tag>;
      },
    },
    {
      title: 'Thao tác',
      render: (_, record) => (
        <Button
          type='primary'
          size='small'
          onClick={() => {
            setSelectedForm(record);
            setShowModal(true);
          }}
        >
          Xem
        </Button>
      ),
    },
  ];

  return (
    <>
      <div className='d-flex justify-content-between mb-3'>
        <h3>Danh sách đơn đăng ký thợ sửa chữa</h3>
        <Select
          value={filterStatus}
          onChange={setFilterStatus}
          style={{ width: 180 }}
        >
          <Option value='All'>Tất cả</Option>
          <Option value='Processing'>Đang xử lý</Option>
          <Option value='Accepted'>Đã duyệt</Option>
          <Option value='Rejected'>Bị từ chối</Option>
        </Select>
      </div>

      <Table
        rowKey='id'
        loading={isLoading}
        columns={columns}
        dataSource={filteredForms}
        pagination={false}
      />

      <Pagination
        className='mt-3 text-center'
        current={currentPage}
        pageSize={ITEMS_PER_PAGE}
        total={totalItems}
        onChange={setCurrentPage}
      />

      {/* ================= MODAL ================= */}
      <Modal
        open={showModal}
        title='Chi tiết đơn đăng ký kỹ thuật viên'
        width={900}
        onCancel={() => setShowModal(false)}
        footer={[
          selectedForm?.status === 'Processing' && (
            <button
              key='accept'
              className='btn btn-success'
              onClick={() => {
                handleStatusChange(selectedForm.id, 'Accepted');
                setShowModal(false);
              }}
            >
              Duyệt
            </button>
          ),
          selectedForm?.status === 'Processing' && (
            <button
              key='reject'
              className='btn btn-danger'
              onClick={() => {
                handleStatusChange(selectedForm.id, 'Rejected');
                setShowModal(false);
              }}
            >
              Từ chối
            </button>
          ),
          <button
            key='close'
            className='btn btn-secondary'
            onClick={() => setShowModal(false)}
          >
            Đóng
          </button>,
        ]}
      >
        {selectedForm && (
          <div
            className='container-fluid overflow-auto'
            style={{
              maxHeight: '70vh',
            }}
          >
            <div className='row g-3'>
              {/* Avatar */}
              <div className='col-12 text-center'>
                <Image
                  width={120}
                  height={120}
                  style={{ borderRadius: '50%' }}
                  src={
                    userInfoMap[selectedForm.userId]?.avatar
                      ? getImage(userInfoMap[selectedForm.userId].avatar)
                      : ''
                  }
                  fallback='https://via.placeholder.com/120'
                />
                <h5 className='mt-2'>
                  {userInfoMap[selectedForm.userId]?.fullName || 'Đang tải...'}
                </h5>
              </div>

              {/* Phone */}
              <div className='col-md-6'>
                <label className='form-label'>Số điện thoại</label>
                <input
                  className='form-control'
                  readOnly
                  value={userInfoMap[selectedForm.userId]?.phone || ''}
                />
              </div>

              {/* Email */}
              <div className='col-md-6'>
                <label className='form-label'>Email</label>
                <input
                  className='form-control'
                  readOnly
                  value={userInfoMap[selectedForm.userId]?.email || ''}
                />
              </div>

              {/* Address */}
              <div className='col-md-12'>
                <label className='form-label'>Địa chỉ thường trú</label>
                <input
                  className='form-control'
                  readOnly
                  value={mainAddressMap[selectedForm.userId] || 'Không rõ'}
                />
              </div>

              {/* Area */}
              <div className='col-md-12'>
                <label className='form-label'>Khu vực hoạt động</label>
                <input
                  className='form-control'
                  readOnly
                  value={`${selectedForm.ward || ''}, ${
                    selectedForm.city || ''
                  }`}
                />
              </div>

              {/* Device */}
              <div className='col-md-6'>
                <label className='form-label'>Thiết bị</label>
                <input
                  className='form-control'
                  readOnly
                  value={selectedForm.detail?.serviceDevice?.name || ''}
                />
              </div>

              {/* Experience */}
              <div className='col-md-6'>
                <label className='form-label'>Số năm kinh nghiệm</label>
                <input
                  className='form-control'
                  readOnly
                  value={selectedForm.detail?.yearsOfExperience || ''}
                />
              </div>

              {/* Description */}
              <div className='col-md-12'>
                <label className='form-label'>Mô tả</label>
                <textarea
                  className='form-control'
                  rows={2}
                  readOnly
                  value={selectedForm.detail?.description || ''}
                />
              </div>

              {/* Images */}
              <div className='col-md-4'>
                <label className='form-label'>CCCD mặt trước</label>
                <Image
                  src={getImage(selectedForm.cccdFront)}
                  width={200}
                  style={{ maxHeight: 200, objectFit: 'contain' }}
                  className='rounded border'
                />
              </div>

              <div className='col-md-4'>
                <label className='form-label'>CCCD mặt sau</label>
                <Image
                  src={getImage(selectedForm.cccdBack)}
                  width={200}
                  style={{ maxHeight: 200, objectFit: 'contain' }}
                  className='rounded border'
                />
              </div>

              <div className='col-md-4'>
                <label className='form-label'>Bằng cấp</label>
                <Image
                  src={getImage(selectedForm.detail?.degree)}
                  width={200}
                  style={{ maxHeight: 200, objectFit: 'contain' }}
                  className='rounded border'
                />
              </div>
            </div>
          </div>
        )}
      </Modal>
    </>
  );
};

export default FormRegister;
