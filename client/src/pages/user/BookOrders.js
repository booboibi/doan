/* eslint-disable react-hooks/exhaustive-deps */
/* eslint-disable no-unused-vars */
import React, { useContext, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  getDeviceDetails,
  getServiceDevices,
  getServices,
  getAddress,
  postOrder,
} from '../../services/Api';
import { AuthContext } from '../../contexts/AuthContext';
import { formatPhoneNumber, formatPrice } from '../../shared/utils';
import { CartContext } from '../../contexts/CartContext';
import { DatePicker, message, Modal, Select, Upload } from 'antd';
import AddAddressModal from './profile/AddAddress';
import { useQueryClient } from 'react-query';

const BookOrdersModal = ({ onClose }) => {
  const { userInfo, loading } = useContext(AuthContext);
  const { addToCart } = useContext(CartContext);
  const userId = userInfo?.data.id;
  const queryClient = useQueryClient();
  const navigate = useNavigate();
  // Địa chỉ
  const [addresses, setAddresses] = useState([]);
  const [bookingAddress, setBookingAddress] = useState(null);
  const [showAddressSelect, setShowAddressSelect] = useState(false);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [addressChanged, setAddressChanged] = useState(false);

  // Dịch vụ - Thiết bị - Chi tiết lỗi
  const [services, setServices] = useState([]);
  const [devices, setDevices] = useState([]);
  const [details, setDetails] = useState([]);

  const [selectedServiceId, setSelectedServiceId] = useState('');
  const [selectedDeviceId, setSelectedDeviceId] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isAddAddress, setIsAddAddress] = useState(false);

  const [orderDetails, setOrderDetails] = useState([
    {
      deviceDetailId: '',
      imageFile: null,
      videoFile: null,
      description: '',
    },
  ]);
  const [errors, setErrors] = useState({});

  const { id } = useParams();
  const editIndex = id !== undefined ? parseInt(id) : null;

  const isEditMode = editIndex !== null && !isNaN(editIndex);
  const { cartItems, updateCartItem } = useContext(CartContext);

  const device = devices.find((d) => d.id === selectedDeviceId);
  const [repairDate, setRepairDate] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    if (!userId) return;
    getAddress(userId)
      .then((res) => {
        const sorted = res.data.data.sort(
          (a, b) => b.addressMain - a.addressMain,
        );
        setAddresses(sorted);
        setBookingAddress(sorted[0]);
      })
      .catch((err) => console.error('Lỗi lấy địa chỉ:', err));
  }, [userId]);

  useEffect(() => {
    getServices()
      .then((res) => setServices(res.data.data.items))
      .catch((err) => console.error('Lỗi lấy ngành:', err));
  }, []);

  useEffect(() => {
    if (!selectedServiceId) return;
    getServiceDevices(selectedServiceId)
      .then((res) => {
        setDevices(res.data.data.items);
        setSelectedDeviceId('');
        setDetails([]);
      })
      .catch((err) => console.error('Lỗi lấy thiết bị:', err));
  }, [selectedServiceId]);

  useEffect(() => {
    if (!selectedServiceId || !selectedDeviceId) return;
    getDeviceDetails(selectedServiceId, selectedDeviceId)
      .then((res) => {
        setDetails(res.data.data.items);
      })
      .catch((err) => console.error('Lỗi lấy chi tiết thiết bị:', err));
  }, [selectedServiceId, selectedDeviceId]);

  const handleDetailChange = (index, field, value) => {
    const updated = [...orderDetails];
    updated[index][field] = value;
    setOrderDetails(updated);
  };
  const handleAddDetailBlock = () => {
    const usedIds = orderDetails.map((d) => d.deviceDetailId).filter(Boolean);
    if (usedIds.length >= details.length) {
      alert('Đã chọn tất cả lỗi, không thể thêm nữa.');
      return;
    }

    setOrderDetails([
      ...orderDetails,
      { deviceDetailId: '', imageFile: null, videoFile: null, description: '' },
    ]);
  };

  const handleRemoveDetailBlock = (index) => {
    const newDetails = [...orderDetails];
    newDetails.splice(index, 1);
    setOrderDetails(newDetails);
  };
  const validateForm = () => {
    const newErrors = {};
    if (!bookingAddress?.id) newErrors.address = 'Bạn chưa chọn địa chỉ.';
    if (!selectedServiceId) newErrors.service = 'Bạn chưa chọn ngành dịch vụ.';
    if (!selectedDeviceId) newErrors.device = 'Bạn chưa chọn thiết bị.';
    if (!repairDate) newErrors.repairDate = 'Bạn chưa chọn thời gian sửa chữa.';

    orderDetails.forEach((od, index) => {
      if (!od.deviceDetailId) {
        newErrors[`detail-${index}`] = `Chi tiết lỗi ${index + 1} chưa chọn.`;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };
  const handleSubmitOrder = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    if (isSubmitting) return;

    setIsSubmitting(true);

    const formData = new FormData();
    formData.append('addressId', bookingAddress.id);
    formData.append('customerId', userId);
    formData.append('customerNote', note);
    formData.append('repairDate', repairDate);
    formData.append('serviceDeviceId', selectedDeviceId);

    orderDetails.forEach((item, index) => {
      formData.append(
        `orderDetails[${index}].deviceDetailId`,
        item.deviceDetailId,
      );
      formData.append(`orderDetails[${index}].description`, item.description);
      if (item.imageFile) {
        formData.append(`orderDetails[${index}].imageFile`, item.imageFile);
      }
      if (item.videoFile) {
        formData.append(`orderDetails[${index}].videoFile`, item.videoFile);
      }
    });

    try {
      const res = await postOrder(formData);
      message.success('Đặt lịch thành công!');
      setSelectedServiceId('');
      setSelectedDeviceId('');
      setBookingAddress(null);
      setSelectedAddressId('');
      setAddressChanged(false);
      setRepairDate('');
      setNote('');
      onClose();
      queryClient.invalidateQueries(['orders']);
      setOrderDetails([
        {
          deviceDetailId: '',
          description: '',
          imageFile: null,
          videoFile: null,
        },
      ]);
    } catch (err) {
      console.error('Lỗi gửi đơn:', err);
      message.error('Có lỗi xảy ra khi gửi đơn.');
    } finally {
      setIsSubmitting(false); // Mở lại nút
    }
  };
  const handleAddToCart = () => {
    if (!validateForm()) return;

    const cartItem = {
      addressId: bookingAddress.id,
      address: `${bookingAddress.street}, ${bookingAddress.ward}, ${bookingAddress.city}`,
      fullName: bookingAddress.fullName,
      phone: bookingAddress.phone,
      customerId: userId,
      serviceDeviceId: selectedDeviceId,
      serviceId: selectedServiceId,
      deviceName: device?.name || 'Không rõ',
      repairDate,
      customerNote: note,
      orderDetails: orderDetails.map((od) => {
        const matchedDetail = details.find((d) => d.id === od.deviceDetailId);
        return {
          deviceDetailId: od.deviceDetailId,
          description: od.description,
          imageFile: od.imageFile,
          videoFile: od.videoFile,
          minPrice: matchedDetail?.minPrice || 0,
          deviceDetailName: matchedDetail?.name || 'Không rõ',
        };
      }),
    };

    addToCart(cartItem);
    message.success('✅ Đã thêm vào giỏ hàng!');
  };

  useEffect(() => {
    if (!isEditMode || !cartItems[editIndex]) return;
    const data = cartItems[editIndex];

    const loadEditData = async () => {
      try {
        setSelectedServiceId(data.serviceId);
        const deviceRes = await getServiceDevices(data.serviceId);
        const fetchedDevices = deviceRes.data.items;
        setDevices(fetchedDevices);

        setSelectedDeviceId(data.serviceDeviceId);

        const detailRes = await getDeviceDetails(
          data.serviceId,
          data.serviceDeviceId,
        );
        setDetails(detailRes.data.items);

        setRepairDate(data.repairDate);
        setNote(data.customerNote);
        setBookingAddress({
          id: data.addressId,
          street: '',
          ward: '',
          city: '',
          fullName: data.fullName,
          phone: data.phone,
        });

        setOrderDetails(
          data.orderDetails.map((d) => ({
            deviceDetailId: d.deviceDetailId,
            description: d.description,
            imageFile: d.imageFile || null,
            videoFile: d.videoFile || null,
          })),
        );
      } catch (err) {
        console.error('❌ Lỗi khi load dữ liệu chỉnh sửa:', err);
      }
    };

    loadEditData();
  }, [isEditMode, cartItems, editIndex]);

  const handleSaveEdit = () => {
    if (!validateForm()) return;

    const updatedItem = {
      addressId: bookingAddress.id,
      address: `${bookingAddress.street}, ${bookingAddress.ward}, ${bookingAddress.city}`,
      fullName: bookingAddress.fullName,
      phone: bookingAddress.phone,
      customerId: userId,
      serviceDeviceId: selectedDeviceId,
      serviceId: selectedServiceId,
      deviceName: device?.name || 'Không rõ',
      repairDate,
      customerNote: note,
      orderDetails: orderDetails.map((od) => {
        const matchedDetail = details.find((d) => d.id === od.deviceDetailId);
        return {
          deviceDetailId: od.deviceDetailId,
          description: od.description,
          imageFile: od.imageFile,
          videoFile: od.videoFile,
          minPrice: matchedDetail?.minPrice || 0,
          deviceDetailName: matchedDetail?.name || 'Không rõ',
        };
      }),
    };

    updateCartItem(editIndex, updatedItem);
    message.success('✅ Đã lưu chỉnh sửa đơn hàng!');
    navigate('/cart');
  };

  if (!userInfo || loading || !userId)
    return <div>Đang tải người dùng.......</div>;

  return (
    <Modal
      title='Đặt đơn sửa chữa'
      open
      footer={null}
      width={1000}
      onCancel={onClose}
    >
      <div
        className='overflow-auto px-4'
        style={{
          maxHeight: '70vh',
        }}
      >
        <div className='card mb-3'>
          <div className='card-body'>
            <h5 className='card-title mb-3'>
              <i className='fas fa-map-marker-alt me-2 text-primary'></i>
              Địa chỉ sử dụng
            </h5>

            {bookingAddress ? (
              <div className='border rounded p-3 bg-light'>
                <p className='mb-1'>
                  <strong>{bookingAddress.fullName}</strong>
                </p>
                <p className='mb-1'>
                  📞 {formatPhoneNumber(bookingAddress.phone)}
                </p>
                <p className='mb-0 text-muted'>
                  📍 {bookingAddress.street}, {bookingAddress.ward},{' '}
                  {bookingAddress.city}
                </p>
              </div>
            ) : (
              <div className='text-muted'>Chưa chọn địa chỉ</div>
            )}

            <div className='d-flex gap-2 mt-3'>
              <Select
                className='w-100'
                placeholder='Chọn địa chỉ sử dụng'
                showSearch
                value={bookingAddress?.id}
                optionFilterProp='label'
                onChange={(value) => {
                  const selected = addresses.find((a) => a.id === value);
                  if (selected) {
                    setBookingAddress(selected);
                    setAddressChanged(true);
                    setShowAddressSelect(false); // 👈 auto đóng
                  }
                }}
              >
                {addresses.map((item) => (
                  <Select.Option
                    key={item.id}
                    value={item.id}
                    label={`${item.fullName} - ${item.phone}`}
                  >
                    <div className='d-flex'>
                      <div className='d-flex align-items-center gap-2'>
                        <strong>{item.fullName}</strong>
                        <span className='text-muted'>•</span>
                        <span>{item.phone}</span>
                      </div>

                      <div className='text-muted small ms-3'>
                        <i className='fas fa-map-marker-alt me-1'></i>
                        {item.street}, {item.ward}, {item.city}
                      </div>
                    </div>
                  </Select.Option>
                ))}
              </Select>

              <button
                type='button'
                className='btn btn-outline-success btn-sm w-25'
                onClick={() => setIsAddAddress(true)}
              >
                <i className='fas fa-plus me-1'></i> Thêm địa chỉ
              </button>
            </div>
          </div>
        </div>

        <div className='card mb-3'>
          <div className='card-body'>
            <div className='row g-3'>
              <div className='col-md-6'>
                <label className='form-label'>Ngành dịch vụ</label>
                <Select
                  className='w-100'
                  placeholder='Chọn ngành dịch vụ'
                  value={selectedServiceId || undefined}
                  onChange={(value) => setSelectedServiceId(value)}
                >
                  {services.map((s) => (
                    <Select.Option key={s.id} value={s.id}>
                      {s.name}
                    </Select.Option>
                  ))}
                </Select>

                {errors.service && (
                  <div className='text-danger small'>{errors.service}</div>
                )}
              </div>
              <div className='col-md-6'>
                <label className='form-label'>Thiết bị</label>
                <Select
                  className='w-100'
                  placeholder='Chọn thiết bị'
                  value={selectedDeviceId || undefined}
                  onChange={(value) => setSelectedDeviceId(value)}
                  disabled={!selectedServiceId}
                >
                  {devices.map((d) => (
                    <Select.Option key={d.id} value={d.id}>
                      {d.name}
                    </Select.Option>
                  ))}
                </Select>

                {errors.device && (
                  <div className='text-danger small'>{errors.device}</div>
                )}
              </div>
            </div>
            {orderDetails.map((item, index) => (
              <div key={index} className='row mt-4 mb-2'>
                <div className='col-md-12 mt-2'>
                  <div className='d-flex align-items-center gap-2'>
                    <label className='form-label mb-0' style={{ width: 120 }}>
                      Lỗi chi tiết {index + 1}
                    </label>

                    <Select
                      className='flex-grow-1'
                      placeholder={`Chọn lỗi ${index + 1}`}
                      value={item.deviceDetailId || undefined}
                      onChange={(value) =>
                        handleDetailChange(index, 'deviceDetailId', value)
                      }
                      disabled={!selectedDeviceId}
                    >
                      {details
                        .filter(
                          (d) =>
                            !orderDetails.some(
                              (od, i) =>
                                i !== index && od.deviceDetailId === d.id,
                            ),
                        )
                        .map((detail) => (
                          <Select.Option key={detail.id} value={detail.id}>
                            {detail.name} – {formatPrice(detail.minPrice)}
                          </Select.Option>
                        ))}
                    </Select>

                    {/* NÚT XÓA */}
                    {orderDetails.length > 1 && (
                      <button
                        type='button'
                        className='btn btn-outline-danger btn-sm'
                        title='Xóa lỗi này'
                        onClick={() => handleRemoveDetailBlock(index)}
                      >
                        <i className='fa fa-trash'></i>
                      </button>
                    )}
                  </div>

                  {errors[`detail-${index}`] && (
                    <div className='text-danger small mt-1'>
                      {errors[`detail-${index}`]}
                    </div>
                  )}
                </div>
              </div>
            ))}
            <div className='col-md-12 text-end'>
              <button
                type='button'
                className='btn btn-outline-secondary'
                onClick={handleAddDetailBlock}
                disabled={!selectedDeviceId}
              >
                <i className='fa fa-plus me-1'></i> Thêm chi tiết
              </button>
            </div>
          </div>
        </div>
        <div className='mb-3'>
          <label className='form-label'>Thời gian hẹn sửa chữa</label>
          <DatePicker
            showTime
            className='w-100'
            onChange={(value) =>
              setRepairDate(value ? value.format('YYYY-MM-DDTHH:mm') : '')
            }
          />

          {errors.repairDate && (
            <div className='text-danger small'>{errors.repairDate}</div>
          )}
        </div>
        {/* <div className='mb-3'>
          <label className='form-label'>Ghi chú thêm</label>
          <textarea
            className='form-control'
            rows='2'
            value={note}
            onChange={(e) => setNote(e.target.value)}
          ></textarea>
        </div> */}
        {orderDetails.some((od) => od.deviceDetailId) && (
          <div className='card mb-3'>
            <div className='card-body'>
              <h3 className='card-title'>
                <i className='fa fa-money-bill-wave me-2'></i> Chi tiết giá tiền
              </h3>
              <table className='table table-bordered'>
                <thead>
                  <tr>
                    <th>STT</th>
                    <th>Lỗi</th>
                    <th>Giá tối thiểu</th>
                  </tr>
                </thead>
                <tbody>
                  {orderDetails.map((od, index) => {
                    const detail = details.find(
                      (d) => d.id === od.deviceDetailId,
                    );
                    if (!detail) return null;
                    return (
                      <tr key={index}>
                        <td>{index + 1}</td>
                        <td>{detail.name}</td>
                        <td>{formatPrice(detail.minPrice)}</td>
                      </tr>
                    );
                  })}
                  <tr>
                    <td colSpan='2' className='text-end fw-bold'>
                      Tổng cộng
                    </td>
                    <td className='fw-bold text-danger'>
                      {formatPrice(
                        orderDetails.reduce((sum, od) => {
                          const detail = details.find(
                            (d) => d.id === od.deviceDetailId,
                          );
                          return sum + (detail ? detail.minPrice : 0);
                        }, 0),
                      )}
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        )}

        <div className='row mb-2'>
          <div className='col-6'>
            <button
              type='button'
              className='btn btn-primary w-100'
              onClick={handleSubmitOrder}
            >
              Đặt lịch
            </button>
          </div>
          <div className='col-6'>
            {isEditMode ? (
              <button
                type='button'
                className='btn btn-warning w-100'
                onClick={handleSaveEdit}
              >
                <i className='fa-solid fa-save me-1'></i> Lưu chỉnh sửa
              </button>
            ) : (
              <button
                type='button'
                className='btn btn-outline-dark w-100'
                onClick={handleAddToCart}
              >
                <i className='fa-solid fa-cart-shopping'></i> Thêm vào giỏ hàng
              </button>
            )}
          </div>
        </div>
      </div>

      {isAddAddress && (
        <AddAddressModal onClose={() => setIsAddAddress(false)} />
      )}
    </Modal>
  );
};

export default BookOrdersModal;
