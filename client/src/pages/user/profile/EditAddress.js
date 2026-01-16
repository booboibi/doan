/* eslint-disable react-hooks/exhaustive-deps */
import { useContext, useEffect, useState } from 'react';
import { Modal, Select, message } from 'antd';

import { getAddressUser, putAddress } from '../../../services/Api';
import { AuthContext } from '../../../contexts/AuthContext';
import UseAddressVN from '../../../shared/components/UseAddressVN';
import { isValidPhone, isEmpty } from '../../../shared/utils/validate';
import { useQueryClient } from 'react-query';

const EditAddress = ({ id, onClose }) => {
  const { userInfo } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const [formData, setFormData] = useState({
    fullName: '',
    phone: '',
    city: '',
    ward: '',
    street: '',
    addressMain: false,
  });

  const [errors, setErrors] = useState({});

  const { provinces, wards, setSelectedProvinceCode, setSelectedWardCode } =
    UseAddressVN();

  useEffect(() => {
    if (!userInfo?.data?.id || !provinces.length) return;

    const fetchAddress = async () => {
      try {
        const res = await getAddressUser(userInfo.data.id, id);
        const address = res.data.data;
        if (!address) return;

        setSelectedProvinceCode(address.city);
        queryClient.invalidateQueries({
          queryKey: ['addresses'],
        });
        setFormData({
          fullName: address.fullName || '',
          phone: address.phone || '',
          city: address.city || '',
          ward: address.ward || '',
          street: address.street || '',
          addressMain: !!address.addressMain,
        });

        setSelectedWardCode(address.ward || '');
      } catch {
        message.error('Không thể tải địa chỉ');
      }
    };

    fetchAddress();
  }, [userInfo, id, provinces]);

  useEffect(() => {
    if (!wards.length || !formData.ward) return;
    setSelectedWardCode(
      wards.find((w) => w.name === formData.ward)?.code || '',
    );
  }, [wards]);

  const handleChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    setErrors((prev) => ({ ...prev, [field]: null }));
  };

  const validateForm = () => {
    const e = {};
    if (isEmpty(formData.fullName)) e.fullName = 'Vui lòng nhập họ tên';
    if (!isValidPhone(formData.phone)) e.phone = 'SĐT không hợp lệ';
    if (isEmpty(formData.city)) e.city = 'Vui lòng chọn tỉnh/thành';
    if (isEmpty(formData.ward)) e.ward = 'Vui lòng chọn phường/xã';
    if (isEmpty(formData.street)) e.street = 'Vui lòng nhập địa chỉ';

    setErrors(e);
    return Object.keys(e).length === 0;
  };
  const getProvinceName = (code) =>
    provinces.find((p) => String(p.code) === String(code))?.name || '';

  const getWardName = (code) =>
    wards.find((w) => String(w.code) === String(code))?.name || '';
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    try {
      const payload = {
        ...formData,
        city: getProvinceName(formData.city),
        ward: getWardName(formData.ward),
      };
      await putAddress(userInfo.data.id, id, payload);
      queryClient.invalidateQueries({
        queryKey: ['addresses'],
      });
      message.success('Cập nhật địa chỉ thành công');
      onClose();
    } catch {
      message.error('Cập nhật địa chỉ thất bại');
    }
  };

  return (
    <Modal title='Sửa địa chỉ' open footer={null} onCancel={onClose}>
      <form onSubmit={handleSubmit}>
        <div className='mb-3'>
          <label>Họ và tên</label>
          <input
            className={`form-control ${errors.fullName ? 'is-invalid' : ''}`}
            value={formData.fullName}
            onChange={(e) => handleChange('fullName', e.target.value)}
          />
          <div className='invalid-feedback'>{errors.fullName}</div>
        </div>

        <div className='mb-3'>
          <label>Số điện thoại</label>
          <input
            className={`form-control ${errors.phone ? 'is-invalid' : ''}`}
            value={formData.phone}
            onChange={(e) => handleChange('phone', e.target.value)}
          />
          <div className='invalid-feedback'>{errors.phone}</div>
        </div>

        <div className='mb-3'>
          <label>Tỉnh / Thành phố</label>
          <Select
            className='w-100'
            placeholder='Chọn tỉnh / thành phố'
            value={formData.city || undefined}
            showSearch
            allowClear
            optionFilterProp='children'
            onChange={(value) => handleChange('city', value || '')}
          >
            {provinces.map((p) => (
              <Select.Option key={p.code} value={p.code}>
                {p.name}
              </Select.Option>
            ))}
          </Select>
          {errors.city && (
            <div className='text-danger small'>{errors.city}</div>
          )}
        </div>
        <div className='mb-3'>
          <label>Phường / Xã</label>
          <Select
            className='w-100'
            placeholder='Chọn phường / xã'
            value={formData.ward || undefined}
            showSearch
            allowClear
            optionFilterProp='children'
            onChange={(value) => handleChange('ward', value || '')}
          >
            {wards.map((w) => (
              <Select.Option key={w.code} value={w.code}>
                {w.name}
              </Select.Option>
            ))}
          </Select>
          {errors.ward && (
            <div className='text-danger small'>{errors.ward}</div>
          )}
        </div>

        <div className='mb-3'>
          <label>Địa chỉ chi tiết</label>
          <input
            className={`form-control ${errors.street ? 'is-invalid' : ''}`}
            value={formData.street}
            onChange={(e) => handleChange('street', e.target.value)}
          />
          <div className='invalid-feedback'>{errors.street}</div>
        </div>

        <div className='form-check mb-3'>
          <input
            type='checkbox'
            className='form-check-input'
            checked={formData.addressMain}
            onChange={() => handleChange('addressMain', !formData.addressMain)}
          />
          <label className='form-check-label'>Đặt làm địa chỉ chính</label>
        </div>

        <div className='text-end d-flex gap-2 justify-content-end'>
          <button className='btn btn-outline-secondary' onClick={onClose}>
            Huỷ
          </button>
          <button type='submit' className='btn btn-primary'>
            Lưu
          </button>
        </div>
      </form>
    </Modal>
  );
};

export default EditAddress;
