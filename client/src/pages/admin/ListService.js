/* eslint-disable no-unused-vars */
import React, { useState } from 'react';
import {
  getDeviceDetails,
  getServiceDevices,
  getServices,
  deleteService,
  putService,
  deleteServiceDevice,
  putServiceDevice,
  putDeviceDetail,
  deleteDeviceDetail,
} from '../../services/Api';
import CommonModal from '../../shared/components/CommonModal';
import { ITEMS_PER_PAGE } from '../../shared/constants/app';
import { formatPrice } from '../../shared/utils';
import { PlusOutlined } from '@ant-design/icons';
import { Button, Spin, message } from 'antd';
import AddServiceModal from './AddService';
import { useQuery, useMutation, useQueryClient } from 'react-query';

const ListService = () => {
  const queryClient = useQueryClient();

  const [currentPage, setCurrentPage] = useState(1);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [openAddService, setOpenAddService] = useState(false);

  const [modalData, setModalData] = useState({
    show: false,
    type: '',
    title: '',
    payload: null,
  });

  /* ====================== QUERY LOAD FULL TREE ====================== */
  const {
    data: servicesWithDevices = [],
    isLoading,
  } = useQuery(['services-tree'], async () => {
    const servicesRes = await getServices();
    const services = servicesRes.data.data.items || [];

    return Promise.all(
      services.map(async (service) => {
        const devicesRes = await getServiceDevices(service.id);
        const devices = devicesRes.data.data.items || [];

        const devicesWithDetails = await Promise.all(
          devices.map(async (device) => {
            const detailsRes = await getDeviceDetails(service.id, device.id);
            return {
              ...device,
              details: detailsRes.data.data.items || [],
            };
          }),
        );

        return {
          ...service,
          devices: devicesWithDetails,
        };
      }),
    );
  });

  const refetchTree = () =>
    queryClient.invalidateQueries(['services-tree']);

  /* ====================== MUTATIONS ====================== */

  const editServiceMutation = useMutation(
    ({ serviceId, data }) => putService(serviceId, data),
    {
      onSuccess: () => {
        message.success('Cập nhật ngành thành công');
        refetchTree();
      },
    },
  );

  const deleteServiceMutation = useMutation(deleteService, {
    onSuccess: () => {
      message.success('Xoá ngành thành công');
      refetchTree();
    },
  });

  const editDeviceMutation = useMutation(
    ({ serviceId, deviceId, data }) =>
      putServiceDevice(serviceId, deviceId, data),
    {
      onSuccess: () => {
        message.success('Cập nhật thiết bị thành công');
        refetchTree();
      },
    },
  );

  const deleteDeviceMutation = useMutation(
    ({ serviceId, deviceId }) =>
      deleteServiceDevice(serviceId, deviceId),
    {
      onSuccess: () => {
        message.success('Xoá thiết bị thành công');
        refetchTree();
      },
    },
  );

  const editDetailMutation = useMutation(
    ({ serviceId, deviceId, detailId, data }) =>
      putDeviceDetail(serviceId, deviceId, detailId, data),
    {
      onSuccess: () => {
        message.success('Cập nhật chi tiết thành công');
        refetchTree();
      },
    },
  );

  const deleteDetailMutation = useMutation(
    ({ serviceId, deviceId, detailId }) =>
      deleteDeviceDetail(serviceId, deviceId, detailId),
    {
      onSuccess: () => {
        message.success('Xoá chi tiết thành công');
        refetchTree();
      },
    },
  );

  /* ====================== FILTER + PAGINATION ====================== */

  const filteredServices = selectedCategory
    ? servicesWithDevices.filter((s) => s.id === selectedCategory)
    : servicesWithDevices;

  const flattenedDevices = filteredServices.flatMap((service) =>
    (service.devices || []).map((device) => ({
      ...device,
      serviceId: service.id,
      serviceName: service.name,
      serviceDescription: service.description,
    })),
  );

  const totalPages = Math.ceil(flattenedDevices.length / ITEMS_PER_PAGE);

  const paginatedDevices = flattenedDevices.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  if (isLoading) {
    return (
      <div className="text-center py-5">
        <Spin size="large" />
      </div>
    );
  }

  return (
    <>
      <div className="card">
        <div className="card-header d-flex flex-wrap gap-2 justify-content-between align-items-center">
          <h4 className="card-title mb-0">Danh sách dịch vụ</h4>

          <select
            className="form-select w-auto"
            value={selectedCategory}
            onChange={(e) => {
              setSelectedCategory(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="">Tất cả ngành</option>
            {servicesWithDevices.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setOpenAddService(true)}
          >
            Thêm dịch vụ
          </Button>
        </div>

        {/* ====================== TABLE ====================== */}
        <div className="card-body table-responsive">
          <table className="table table-hover">
            <thead>
              <tr>
                <th>STT</th>
                <th>Ngành</th>
                <th>Thiết bị</th>
                <th>Chi tiết sửa chữa</th>
              </tr>
            </thead>
            <tbody>
              {paginatedDevices.length === 0 ? (
                <tr>
                  <td colSpan="4" className="text-center">
                    Không có dữ liệu
                  </td>
                </tr>
              ) : (
                paginatedDevices.map((device, index) => {
                  const stt =
                    (currentPage - 1) * ITEMS_PER_PAGE + index + 1;

                  return (
                    <tr key={device.id} className="align-middle">
                      <td>{stt}</td>

                      <td>
                        <div className="d-flex justify-content-between">
                          <span>{device.serviceName}</span>
                          <div>
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() =>
                                setModalData({
                                  show: true,
                                  type: 'edit',
                                  title: 'Chỉnh sửa ngành',
                                  payload: {
                                    serviceId: device.serviceId,
                                    name: device.serviceName,
                                    description:
                                      device.serviceDescription || '',
                                  },
                                })
                              }
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                setModalData({
                                  show: true,
                                  type: 'delete',
                                  title: 'Xác nhận xoá ngành',
                                  payload: { serviceId: device.serviceId },
                                })
                              }
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </div>
                      </td>

                      <td>
                        <div className="d-flex justify-content-between">
                          <span>{device.name}</span>
                          <div>
                            <button
                              className="btn btn-sm btn-outline-primary me-1"
                              onClick={() =>
                                setModalData({
                                  show: true,
                                  type: 'edit',
                                  title: 'Chỉnh sửa thiết bị',
                                  payload: {
                                    serviceId: device.serviceId,
                                    deviceId: device.id,
                                    name: device.name,
                                    description: device.description || '',
                                  },
                                })
                              }
                            >
                              <i className="fas fa-edit"></i>
                            </button>
                            <button
                              className="btn btn-sm btn-outline-danger"
                              onClick={() =>
                                setModalData({
                                  show: true,
                                  type: 'delete',
                                  title: 'Xác nhận xoá thiết bị',
                                  payload: {
                                    serviceId: device.serviceId,
                                    deviceId: device.id,
                                  },
                                })
                              }
                            >
                              <i className="fas fa-trash-alt"></i>
                            </button>
                          </div>
                        </div>
                      </td>

                      <td>
                        {device.details?.length > 0 ? (
                          <ul className="list-unstyled mb-0">
                            {device.details.map((detail) => (
                              <li
                                key={detail.id}
                                className="d-flex justify-content-between"
                              >
                                <span>
                                  {detail.name} –{' '}
                                  {formatPrice(detail.minPrice)}
                                </span>
                                <div>
                                  <button
                                    className="btn btn-sm btn-outline-primary me-1"
                                    onClick={() =>
                                      setModalData({
                                        show: true,
                                        type: 'edit',
                                        title:
                                          'Chỉnh sửa chi tiết sửa chữa',
                                        payload: {
                                          serviceId: device.serviceId,
                                          deviceId: device.id,
                                          detailId: detail.id,
                                          name: detail.name,
                                          minPrice: detail.minPrice,
                                          description:
                                            detail.description || '',
                                          hasPrice: true,
                                        },
                                      })
                                    }
                                  >
                                    <i className="fas fa-edit"></i>
                                  </button>
                                  <button
                                    className="btn btn-sm btn-outline-danger"
                                    onClick={() =>
                                      setModalData({
                                        show: true,
                                        type: 'delete',
                                        title: 'Xác nhận xoá chi tiết',
                                        payload: {
                                          serviceId: device.serviceId,
                                          deviceId: device.id,
                                          detailId: detail.id,
                                        },
                                      })
                                    }
                                  >
                                    <i className="fas fa-trash-alt"></i>
                                  </button>
                                </div>
                              </li>
                            ))}
                          </ul>
                        ) : (
                          <em className="text-muted">Chưa có dịch vụ</em>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>

          {totalPages > 1 && (
            <nav className="mt-3">
              <ul className="pagination justify-content-center">
                {[...Array(totalPages)].map((_, i) => (
                  <li
                    key={i}
                    className={`page-item ${
                      currentPage === i + 1 ? 'active' : ''
                    }`}
                  >
                    <button
                      className="page-link"
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        {/* ====================== COMMON MODAL ====================== */}
        <CommonModal
          show={modalData.show}
          type={modalData.type}
          title={modalData.title}
          payload={modalData.payload}
          onClose={() =>
            setModalData({ show: false, type: '', title: '', payload: null })
          }
          onSubmit={(formValues) => {
            const { type, payload } = modalData;

            if (type === 'edit' && payload.detailId) {
              editDetailMutation.mutate({
                serviceId: payload.serviceId,
                deviceId: payload.deviceId,
                detailId: payload.detailId,
                data: {
                  ...formValues,
                  minPrice: Number(formValues.minPrice),
                },
              });
            }

            if (type === 'delete' && payload.detailId) {
              deleteDetailMutation.mutate(payload);
            }

            if (type === 'edit' && payload.deviceId && !payload.detailId) {
              editDeviceMutation.mutate({
                serviceId: payload.serviceId,
                deviceId: payload.deviceId,
                data: formValues,
              });
            }

            if (type === 'delete' && payload.deviceId && !payload.detailId) {
              deleteDeviceMutation.mutate(payload);
            }

            if (type === 'edit' && payload.serviceId && !payload.deviceId) {
              editServiceMutation.mutate({
                serviceId: payload.serviceId,
                data: formValues,
              });
            }

            if (type === 'delete' && payload.serviceId && !payload.deviceId) {
              deleteServiceMutation.mutate(payload.serviceId);
            }

            setModalData({
              show: false,
              type: '',
              title: '',
              payload: null,
            });
          }}
        />
      </div>

      {/* ====================== ADD SERVICE MODAL ====================== */}
      {openAddService && (
        <AddServiceModal
          open={openAddService}
          onClose={() => {
            setOpenAddService(false);
            refetchTree();
          }}
        />
      )}
    </>
  );
};

export default ListService;
