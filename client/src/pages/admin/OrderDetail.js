/* eslint-disable jsx-a11y/alt-text */
/* eslint-disable jsx-a11y/anchor-is-valid */
/* eslint-disable react-hooks/exhaustive-deps */
import React, { useContext, useEffect, useState, useRef } from 'react';
import { logo, user } from '../../assets/img/banner';
import {
  getAddressUser,
  getDevice,
  getInfo,
  getOrder,
  getVATCurrent,
} from '../../services/Api';
import {
  formatDateTime,
  formatPhoneNumber,
  formatPrice,
} from '../../shared/utils';
import { AuthContext } from '../../contexts/AuthContext';
import { getImage } from '../../shared/utils/getImage';
import { Image, Modal } from 'antd';
const OrderDetailModal = ({ id, onClose }) => {
  const [vat, setVat] = useState(null);
  const { userInfo } = useContext(AuthContext);
  const [previewVideo, setPreviewVideo] = useState(null);
  const [order, setOrder] = useState(null);

  useEffect(() => {
    getVATCurrent()
      .then((res) => {
        setVat(res.data.value);
      })
      .catch((error) => console.log('Lỗi khi lấy phí dịch vụ: ', error));
  }, []);

  const fetchData = async () => {
    try {
      const res = await getOrder(id);
      const orderInfo = res.data.data;

      if (orderInfo.repairmanId) {
        const repairmanRes = await getInfo(orderInfo.repairmanId);
        orderInfo.repairman = repairmanRes.data.data;
      }

      if (orderInfo.addressId) {
        const addressRes = await getAddressUser(
          orderInfo.customerId,
          orderInfo.addressId,
        );
        orderInfo.address = addressRes.data.data;
      }

      if (orderInfo.serviceDeviceId) {
        const device = await getDevice(orderInfo.serviceDeviceId);
        orderInfo.device = device.data.data;
      }

      setOrder(orderInfo);
    } catch (error) {
      console.log('Lỗi khi tải đơn hàng', error);
    }
  };
  useEffect(() => {
    if (!id || !userInfo) return;
    fetchData();
  }, [id, userInfo]);

  if (!id || !user) return <div>Đang tải thông tin....</div>;
  return (
    <>
      <Modal
        open
        title='Chi tiết đơn hàng'
        width={900}
        onCancel={onClose}
        footer={null}
      >
        <div
          className='overflow-auto'
          style={{
            maxHeight: '70vh',
          }}
        >
          <div className='invoice-content shadow p-4 rounded bg-white'>
            {/* Header */}
            <div className='invoice-item mb-4 border-bottom'>
              <div className='row align-items-center '>
                <div className='col-md-12 border-bottom'>
                  <img src={logo} alt='logo' style={{ maxHeight: 60 }} />
                </div>
                <div className='col-md-6 mt-3'>
                  <p className='mb-1 '>
                    <strong className='text-muted '>Mã đơn:</strong>{' '}
                    {order?.orderCode}
                  </p>
                  <p className='mb-0'>
                    <strong className='text-muted'>Thiết bị:</strong>{' '}
                    {order?.device?.name}
                  </p>
                </div>
              </div>
            </div>
            {/* Customer Info */}
            <div className='invoice-item mb-4 text-dark'>
              <div className='row'>
                <div className='col-md-6 border-end'>
                  <h5 className='mb-3 border-bottom pb-2'>
                    Thông tin đơn hàng
                  </h5>
                  <strong className='me-2'>Khách hàng:</strong>
                  <a href='#' className='text-decoration-underline text-dark'>
                    {' '}
                    {order?.address?.fullName}
                  </a>
                  <p className='text-muted mb-0'>
                    <strong className='me-2'>Số điện thoại:</strong>{' '}
                    {formatPhoneNumber(order?.address?.phone)}
                    <br />
                    <strong className='me-2'>Địa chỉ:</strong>{' '}
                    {order?.address?.street}, {order?.address?.ward},{' '}
                    {order?.address?.city}
                  </p>
                  <div className='mt-3'></div>
                  {order?.status !== 'Pending' && (
                    <div className='mt-3'>
                      <strong className='me-2'>Kỹ thuật viên:</strong>
                      <a
                        href='#'
                        className='text-decoration-underline text-dark'
                      >
                        {order?.repairman?.fullName || 'Chưa có thông tin'}
                      </a>
                      <p className='text-muted mb-2'>
                        <strong className='me-2'>Số điện thoại:</strong>{' '}
                        {formatPhoneNumber(order?.repairman?.phone) ||
                          'Chưa có thông tin'}
                      </p>
                    </div>
                  )}
                </div>
                <div className='col-md-6'>
                  <h5 className='mb-3 border-bottom pb-2'>
                    Trạng thái đơn hàng
                  </h5>
                  {/* Timeline */}
                  <div className='timeline'>
                    {(order?.status === 'Pending' || order?.createdAt) && (
                      <div className='d-flex align-items-start mb-3'>
                        <div
                          className='bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3'
                          style={{ width: 24, height: 24 }}
                        >
                          <i className='fas fa-check fa-xs' />
                        </div>
                        <div>
                          <small className='text-muted'>
                            {formatDateTime(order?.createdAt) ||
                              '--:-- --:--:--'}
                          </small>
                          <p className='mb-1 fw-bold'>Đặt lịch thành công</p>
                          <p className='text-muted small mb-0'>
                            Đơn hàng đã được tiếp nhận
                          </p>
                        </div>
                      </div>
                    )}
                    {order?.status === 'Canceled' && order?.canceledAt && (
                      <div className='d-flex align-items-start mb-3'>
                        <div
                          className='bg-danger text-white rounded-circle d-flex align-items-center justify-content-center me-3'
                          style={{ width: 24, height: 24 }}
                        >
                          <i className='fas fa-times'></i>
                        </div>
                        <div>
                          <small className='text-danger'>
                            {formatDateTime(order?.canceledAt)}
                          </small>
                          <p className='mb-1 fw-bold text-danger'>
                            Đơn hàng đã bị hủy
                          </p>
                        </div>
                      </div>
                    )}
                    {(order?.status === 'InProgress' ||
                      order?.foundRepairmanAt) && (
                      <div className='d-flex align-items-start mb-3'>
                        <div
                          className='bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3'
                          style={{ width: 24, height: 24 }}
                        >
                          <i className='fas fa-check fa-xs' />
                        </div>
                        <div>
                          <small className='text-muted'>
                            {formatDateTime(order?.foundRepairmanAt)}
                          </small>
                          <p className='mb-1 fw-bold'>Tìm thợ thành công</p>
                          <p className='text-muted small mb-0'>
                            Thợ {order?.repairman?.fullName} (
                            {order?.repairman?.average || 0} ★) đã nhận đơn
                          </p>
                        </div>
                      </div>
                    )}
                    {(order?.status === 'Completed' || order?.completedAt) && (
                      <div className='d-flex align-items-start'>
                        <div
                          className='bg-success text-white rounded-circle d-flex align-items-center justify-content-center me-3'
                          style={{ width: 24, height: 24 }}
                        >
                          <i className='fas fa-check fa-xs' />
                        </div>
                        <div>
                          <small className='text-muted'>
                            {formatDateTime(order?.completedAt)}
                          </small>
                          <p className='mb-1 fw-bold'>Sửa chữa hoàn tất</p>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
            {/* Service Table */}
            <div className='invoice-item'>
              <div className='table-responsive'>
                <table className='table table-bordered'>
                  <thead className='table-light'>
                    <tr>
                      <th className='text-center'>STT</th>
                      <th className='text-start'>Chi tiết dịch vụ</th>

                      <th className='text-end'>Giá trị tối thiểu</th>
                    </tr>
                  </thead>
                  <tbody>
                    {order?.orderDetails?.map((item, index) => (
                      <tr key={index}>
                        <td className='text-center'>{index + 1}</td>
                        <td>{item.deviceDetail?.name}</td>
                        <td className='text-end'>
                          {formatPrice(item.deviceDetail?.minPrice)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className='table-responsive w-100 pe-2'>
                <table className='w-100'>
                  <tr>
                    <td className='text-end pt-1'>
                      <p>
                        <strong>Tổng tiền:</strong>
                      </p>
                    </td>
                    <td className='text-end pt-1'>
                      <p>{formatPrice(order?.total)}</p>
                    </td>
                  </tr>
                  <tr>
                    <td className='text-end pt-1'>
                      <p>
                        <strong>Cần thanh toán:</strong>
                      </p>
                    </td>
                    <td className='text-end pt-1 text-danger'>
                      <p>{formatPrice(order?.total * vat)}</p>
                    </td>
                  </tr>
                </table>
              </div>
            </div>
            {/* Mô tả dịch vụ */}
            <div className='mt-5'>
              <h5 className='mb-3'>
                <i className='bi bi-images me-2' /> Mô tả dịch vụ
              </h5>
              <div className='row'>
                <div className='col-md-6 mb-4'>
                  <div className='row g-3'>
                    {order?.orderDetails?.map((item, index) => (
                      <div key={index} className='col-6'>
                        {item.image && (
                          <Image
                            src={getImage(item.image)}
                            className='w-100 rounded shadow-sm'
                          />
                        )}

                        {item.video && (
                          <video
                            src={getImage(item.video)}
                            controls
                            className='w-100 rounded shadow-sm mt-2'
                            style={{ cursor: 'pointer' }}
                            onClick={() =>
                              setPreviewVideo(getImage(item.video))
                            }
                          />
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                <div className='col-md-6'>
                  <h6 className='text-uppercase text-muted mb-3'>
                    Thông tin chi tiết
                  </h6>
                  <ul className='list-unstyled'>
                    <li className='mb-3'>
                      <span className='badge bg-primary me-2'>1</span> Bảo hành
                      <br />
                      <small className='text-muted'>
                        Bảo hành 1 tháng phát sinh lại lỗi cũ.
                      </small>
                    </li>
                    {order?.orderDetails?.map((item, index) => (
                      <li className='mb-3'>
                        <span className='badge bg-primary me-2'>
                          {index + 2}
                        </span>{' '}
                        {item.deviceDetail.name}
                        <br />
                        <small className='text-muted'>
                          {item.deviceDetail.description}
                        </small>
                      </li>
                    ))}
                  </ul>
                  {order?.customerNote && (
                    <div className='alert alert-warning border mt-4'>
                      <strong>
                        <i className='bi bi-exclamation-circle me-2' />
                        Lưu ý quan trọng
                      </strong>
                      <p className='small mb-0'>
                        - Giá trên đơn hàng chỉ là giá trị tối thiểu cho dịch vụ
                        đó, chi phí thực sự sẽ được thợ sửa chữa báo với khách
                        hàng sau khi kiểm tra thiết bị.
                        <br />- Ghi chú từ khác hàng: {order?.customerNote}
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        <Modal
          open={!!previewVideo}
          onCancel={() => setPreviewVideo(null)}
          footer={null}
          centered
          width={900}
          destroyOnClose
        >
          <video
            src={previewVideo}
            controls
            autoPlay
            style={{
              width: '100%',
              maxHeight: '70vh',
              objectFit: 'contain',
            }}
          />
        </Modal>
      </Modal>
    </>
  );
};

export default OrderDetailModal;
