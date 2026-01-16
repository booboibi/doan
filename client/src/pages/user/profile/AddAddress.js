import { useContext } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { Modal, Select, Input, Checkbox, Button, message } from 'antd';

import { postAddress } from '../../../services/Api';
import { AuthContext } from '../../../contexts/AuthContext';
import UseAddressVN from '../../../shared/components/UseAddressVN';
import { isValidPhone } from '../../../shared/utils/validate';
import { useQueryClient } from 'react-query';

const AddAddressModal = ({ onClose, id }) => {
  const { userInfo } = useContext(AuthContext);
  const queryClient = useQueryClient();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm({
    defaultValues: {
      fullName: '',
      phone: '',
      city: '',
      ward: '',
      street: '',
      addressMain: false,
    },
  });

  const {
    provinces,
    wards,
    selectedProvinceCode,
    setSelectedProvinceCode,
    setSelectedWardCode,
  } = UseAddressVN();

  const getProvinceName = (code) =>
    provinces.find((p) => String(p.code) === String(code))?.name || '';

  const getWardName = (code) =>
    wards.find((w) => String(w.code) === String(code))?.name || '';
  const onSubmit = async (data) => {
    try {
      const payload = {
        ...data,
        city: getProvinceName(data.city),
        ward: getWardName(data.ward),
      };

      await postAddress(userInfo?.data.id, payload);
      message.success('Thêm địa chỉ thành công!');
      reset();
      setSelectedProvinceCode('');
      setSelectedWardCode('');
      queryClient.invalidateQueries({
        queryKey: ['addresses'],
      });
      onClose();
    } catch (err) {
      message.error('Thêm địa chỉ thất bại');
    }
  };
  return (
    <Modal title='Thêm địa chỉ mới' open onCancel={onClose} footer={null}>
      <form onSubmit={handleSubmit(onSubmit)}>
        <div className='mb-3'>
          <label>Họ và tên</label>
          <Controller
            name='fullName'
            control={control}
            rules={{ required: 'Vui lòng nhập họ tên' }}
            render={({ field }) => <Input {...field} />}
          />
          {errors.fullName && (
            <div className='text-danger small'>{errors.fullName.message}</div>
          )}
        </div>

        <div className='mb-3'>
          <label>Số điện thoại</label>
          <Controller
            name='phone'
            control={control}
            rules={{
              required: 'Vui lòng nhập số điện thoại',
              validate: (v) => isValidPhone(v) || 'Số điện thoại không hợp lệ',
            }}
            render={({ field }) => <Input {...field} />}
          />
          {errors.phone && (
            <div className='text-danger small'>{errors.phone.message}</div>
          )}
        </div>

        <div className=' mb-3'>
          <label>Tỉnh / Thành phố</label>
          <Controller
            name='city'
            control={control}
            rules={{ required: 'Vui lòng chọn tỉnh/thành' }}
            render={({ field }) => (
              <Select
                {...field}
                className='w-100'
                placeholder='Chọn tỉnh'
                showSearch
                allowClear
                optionFilterProp='children'
                onChange={(value) => {
                  setSelectedProvinceCode(value || '');
                  setSelectedWardCode('');
                  field.onChange(value || '');
                }}
              >
                {provinces.map((p) => (
                  <Select.Option key={p.code} value={p.code}>
                    {p.name}
                  </Select.Option>
                ))}
              </Select>
            )}
          />
          {errors.city && (
            <div className='text-danger small'>{errors.city.message}</div>
          )}
        </div>

        <div className='mb-3'>
          <label>Phường / Xã</label>
          <Controller
            name='ward'
            control={control}
            rules={{ required: 'Vui lòng chọn phường/xã' }}
            render={({ field }) => (
              <Select
                className='w-100'
                {...field}
                placeholder='Chọn phường'
                disabled={!selectedProvinceCode}
                showSearch
                allowClear
                optionFilterProp='children'
                onChange={(value) => field.onChange(value || '')}
              >
                {wards.map((w) => (
                  <Select.Option key={w.code} value={w.code}>
                    {w.name}
                  </Select.Option>
                ))}
              </Select>
            )}
          />
          {errors.ward && (
            <div className='text-danger small'>{errors.ward.message}</div>
          )}
        </div>

        {/* Địa chỉ chi tiết */}
        <div className='mb-3'>
          <label>Tên đường, Tòa nhà, Số nhà</label>
          <Controller
            name='street'
            control={control}
            rules={{ required: 'Vui lòng nhập địa chỉ chi tiết' }}
            render={({ field }) => <Input {...field} />}
          />
          {errors.street && (
            <div className='text-danger small'>{errors.street.message}</div>
          )}
        </div>

        {/* Checkbox */}
        <div className='mb-3'>
          <Controller
            name='addressMain'
            control={control}
            render={({ field }) => (
              <Checkbox {...field} checked={field.value}>
                Đặt làm địa chỉ chính
              </Checkbox>
            )}
          />
        </div>

        <div className='text-end d-flex justify-content-end gap-2'>
          <Button onClick={onClose}>Huỷ</Button>
          <Button type='primary' htmlType='submit'>
            Lưu
          </Button>
        </div>
      </form>
    </Modal>
  );
};

export default AddAddressModal;
