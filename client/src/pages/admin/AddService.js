import React, { useState } from 'react';
import {
  Modal,
  Tabs,
  Form,
  Input,
  Select,
  InputNumber,
  Button,
  message,
  Space,
} from 'antd';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from 'react-query';

import {
  postServices,
  getServices,
  postServiceDevices,
  postDeviceDetails,
  getServiceDevices,
  getDeviceDetails,
} from '../../services/Api';

const { TabPane } = Tabs;
const { Option } = Select;

const AddServiceModal = ({ open = true, onClose }) => {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState('service');
  const [selectedServiceId, setSelectedServiceId] = useState(null);
  const [selectedDeviceId, setSelectedDeviceId] = useState(null);

  const [serviceForm] = Form.useForm();
  const [deviceForm] = Form.useForm();
  const [detailForm] = Form.useForm();

  /* ================= QUERIES ================= */

  const { data: services = [] } = useQuery(
    ['services'],
    async () => (await getServices()).data.data.items,
  );

  const { data: devices = [] } = useQuery(
    ['service-devices', selectedServiceId],
    async () => (await getServiceDevices(selectedServiceId)).data.data.items,
    { enabled: !!selectedServiceId },
  );

  const { data: deviceDetails = [] } = useQuery(
    ['device-details', selectedServiceId, selectedDeviceId],
    async () =>
      (await getDeviceDetails(selectedServiceId, selectedDeviceId)).data.data
        .items,
    { enabled: !!selectedServiceId && !!selectedDeviceId },
  );

  /* ================= MUTATIONS ================= */

  const addServiceMutation = useMutation(postServices, {
    onSuccess: () => {
      message.success('Thêm ngành thành công');
      serviceForm.resetFields();
      queryClient.invalidateQueries(['services']);
      queryClient.invalidateQueries(['services-tree']);
    },
  });

  const addDeviceMutation = useMutation(
    ({ serviceId, data }) => postServiceDevices(serviceId, data),
    {
      onSuccess: () => {
        message.success('Thêm thiết bị thành công');
        deviceForm.resetFields();
        queryClient.invalidateQueries(['service-devices', selectedServiceId]);
        queryClient.invalidateQueries(['services-tree']);
      },
    },
  );

  const addDetailMutation = useMutation(
    ({ serviceId, deviceId, data }) =>
      postDeviceDetails(serviceId, deviceId, data),
    {
      onSuccess: () => {
        message.success('Thêm chi tiết thành công');
        detailForm.resetFields();
        queryClient.invalidateQueries([
          'device-details',
          selectedServiceId,
          selectedDeviceId,
        ]);
        queryClient.invalidateQueries(['services-tree']);
      },
    },
  );

  /* ================= SUBMIT ================= */

  const submitService = (values) => {
    const name = values.name.trim().toLowerCase();
    if (services.some((s) => s.name.toLowerCase() === name)) {
      return message.error('Tên ngành đã tồn tại');
    }
    addServiceMutation.mutate(values);
  };

  const submitDevice = (values) => {
    const name = values.name.trim().toLowerCase();
    if (devices.some((d) => d.name.toLowerCase() === name)) {
      return message.error('Thiết bị đã tồn tại trong ngành này');
    }
    addDeviceMutation.mutate({
      serviceId: values.selectedServiceId,
      data: values,
    });
  };

  const submitDetail = (values) => {
    const name = values.name.trim().toLowerCase();
    if (deviceDetails.some((d) => d.name.toLowerCase() === name)) {
      return message.error('Chi tiết sửa chữa đã tồn tại');
    }
    addDetailMutation.mutate({
      serviceId: values.selectedServiceId,
      deviceId: values.selectedDeviceId,
      data: { ...values, minPrice: Number(values.minPrice) },
    });
  };

  return (
    <Modal
      open={open}
      title='Thêm mới dịch vụ'
      width={600}
      onCancel={onClose || (() => navigate(-1))}
      footer={null}
      destroyOnClose
    >
      <Tabs activeKey={activeTab} onChange={setActiveTab}>
        {/* ===== TAB SERVICE ===== */}
        <TabPane tab='Ngành dịch vụ' key='service'>
          <Form form={serviceForm} layout='vertical' onFinish={submitService}>
            <Form.Item
              label='Tên ngành'
              name='name'
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>

            <Form.Item label='Mô tả' name='description'>
              <Input.TextArea rows={3} />
            </Form.Item>

            <Space>
              <Button
                type='primary'
                htmlType='submit'
                loading={addServiceMutation.isLoading}
              >
                Lưu
              </Button>
              <Button onClick={onClose}>Huỷ</Button>
            </Space>
          </Form>
        </TabPane>

        {/* ===== TAB DEVICE ===== */}
        <TabPane tab='Thiết bị' key='device'>
          <Form form={deviceForm} layout='vertical' onFinish={submitDevice}>
            <Form.Item
              label='Ngành dịch vụ'
              name='selectedServiceId'
              rules={[{ required: true }]}
            >
              <Select onChange={(v) => setSelectedServiceId(v)}>
                {services.map((s) => (
                  <Option key={s.id} value={s.id}>
                    {s.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label='Tên thiết bị'
              name='name'
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>

            <Form.Item label='Mô tả' name='description'>
              <Input.TextArea rows={3} />
            </Form.Item>

            <Space>
              <Button
                type='primary'
                htmlType='submit'
                loading={addDeviceMutation.isLoading}
              >
                Lưu
              </Button>
              <Button onClick={onClose}>Huỷ</Button>
            </Space>
          </Form>
        </TabPane>

        {/* ===== TAB DETAIL ===== */}
        <TabPane tab='Chi tiết sửa chữa' key='detail'>
          <Form form={detailForm} layout='vertical' onFinish={submitDetail}>
            <Form.Item
              label='Ngành dịch vụ'
              name='selectedServiceId'
              rules={[{ required: true }]}
            >
              <Select onChange={(v) => setSelectedServiceId(v)}>
                {services.map((s) => (
                  <Option key={s.id} value={s.id}>
                    {s.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label='Thiết bị'
              name='selectedDeviceId'
              rules={[{ required: true }]}
            >
              <Select onChange={(v) => setSelectedDeviceId(v)}>
                {devices.map((d) => (
                  <Option key={d.id} value={d.id}>
                    {d.name}
                  </Option>
                ))}
              </Select>
            </Form.Item>

            <Form.Item
              label='Tên chi tiết'
              name='name'
              rules={[{ required: true }]}
            >
              <Input />
            </Form.Item>

            <Form.Item
              label='Giá tối thiểu (VNĐ)'
              name='minPrice'
              rules={[{ required: true }]}
            >
              <InputNumber min={1} style={{ width: '100%' }} />
            </Form.Item>

            <Form.Item label='Mô tả' name='description'>
              <Input.TextArea rows={3} />
            </Form.Item>

            <Space>
              <Button
                type='primary'
                htmlType='submit'
                loading={addDetailMutation.isLoading}
              >
                Lưu
              </Button>
              <Button onClick={onClose}>Huỷ</Button>
            </Space>
          </Form>
        </TabPane>
      </Tabs>
    </Modal>
  );
};

export default AddServiceModal;
