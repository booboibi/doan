import React, { useState } from 'react';
import {
  Table,
  Button,
  Input,
  Modal,
  Form,
  Space,
  Popconfirm,
  Card,
} from 'antd';

const initialGifts = [
  {
    id: 'Q001',
    name: 'Phiếu giảm giá 10%',
    description: 'Giảm 10% cho lần sửa chữa tiếp theo',
  },
  {
    id: 'Q002',
    name: 'Tặng 1 bộ lọc nước',
    description: 'Áp dụng cho dịch vụ máy lọc nước',
  },
  {
    id: 'Q003',
    name: 'Miễn phí kiểm tra',
    description: 'Áp dụng cho tất cả dịch vụ',
  },
  {
    id: 'Q004',
    name: 'Voucher 50.000đ',
    description: 'Sử dụng khi đơn hàng trên 500.000đ',
  },
];

const Gift = () => {
  const [gifts, setGifts] = useState(initialGifts);
  const [search, setSearch] = useState('');
  const [selectedGift, setSelectedGift] = useState(null);
  const [open, setOpen] = useState(false);

  const [form] = Form.useForm();

  const handleEdit = (gift) => {
    setSelectedGift(gift);
    form.setFieldsValue(gift);
    setOpen(true);
  };

  const handleAdd = () => {
    const newGift = {
      id: `Q${String(gifts.length + 1).padStart(3, '0')}`,
      name: '',
      description: '',
    };
    setSelectedGift(newGift);
    form.setFieldsValue(newGift);
    setOpen(true);
  };

  const handleSave = () => {
    form.validateFields().then((values) => {
      const exists = gifts.find((g) => g.id === values.id);
      const updatedList = exists
        ? gifts.map((g) => (g.id === values.id ? values : g))
        : [...gifts, values];

      setGifts(updatedList);
      setOpen(false);
      form.resetFields();
    });
  };

  const handleDelete = (id) => {
    setGifts(gifts.filter((g) => g.id !== id));
  };

  const columns = [
    {
      title: 'ID',
      dataIndex: 'id',
    },
    {
      title: 'Tên quà tặng',
      dataIndex: 'name',
    },
    {
      title: 'Mô tả',
      dataIndex: 'description',
    },
    {
      title: 'Hành động',
      render: (_, record) => (
        <Space>
          <Button type='primary' onClick={() => handleEdit(record)}>
            Sửa
          </Button>
          <Popconfirm
            title='Bạn có chắc muốn xóa quà tặng này?'
            onConfirm={() => handleDelete(record.id)}
          >
            <Button danger>Xóa</Button>
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const filteredGifts = gifts.filter((g) =>
    g.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <Card
      title='Danh sách quà tặng'
      extra={
        <Space>
          <Input
            placeholder='Tìm kiếm quà tặng...'
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <Button type='primary' onClick={handleAdd}>
            + Thêm quà tặng
          </Button>
        </Space>
      }
    >
      <Table
        rowKey='id'
        columns={columns}
        dataSource={filteredGifts}
        pagination={false}
      />

      <Modal
        title={selectedGift?.id ? 'Chỉnh sửa quà tặng' : 'Thêm quà tặng'}
        open={open}
        onOk={handleSave}
        onCancel={() => setOpen(false)}
        okText='Lưu'
        cancelText='Đóng'
      >
        <Form form={form} layout='vertical'>
          <Form.Item name='id' hidden>
            <Input />
          </Form.Item>

          <Form.Item
            label='Tên quà'
            name='name'
            rules={[{ required: true, message: 'Vui lòng nhập tên quà' }]}
          >
            <Input />
          </Form.Item>

          <Form.Item
            label='Mô tả'
            name='description'
            rules={[{ required: true, message: 'Vui lòng nhập mô tả' }]}
          >
            <Input.TextArea rows={3} />
          </Form.Item>
        </Form>
      </Modal>
    </Card>
  );
};

export default Gift;
