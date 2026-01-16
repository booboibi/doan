import { useContext, useState } from 'react';
import { getAddress, deleteAddress } from '../../../services/Api';
import { AuthContext } from '../../../contexts/AuthContext';
import { message, Modal } from 'antd';
import AddAddressModal from './AddAddress';
import EditAddressModal from './EditAddress';
import Swal from 'sweetalert2';
import { useMutation, useQuery, useQueryClient } from 'react-query';
import { ButtonGroup } from 'react-bootstrap';

const Address = ({ onClose }) => {
  const { userInfo, loading } = useContext(AuthContext);
  const userId = userInfo?.data?.id;

  const [isAddAddress, setIsAddAddress] = useState(false);
  const [isEditress, setIsEditAddress] = useState({
    open: false,
    id: null,
  });

  const queryClient = useQueryClient();

  const { data: addresses = [], isLoading } = useQuery({
    queryKey: ['addresses', userId],
    queryFn: async () => {
      const res = await getAddress(userId);
      return (res.data.data || []).sort(
        (a, b) => b.addressMain - a.addressMain,
      );
    },
    enabled: !!userId && !loading,
  });

  const deleteMutation = useMutation({
    mutationFn: (addressId) => deleteAddress(userId, addressId),
    onSuccess: () => {
      queryClient.invalidateQueries(['addresses', userId]);
    },
  });

  const handleDelete = async (addressId) => {
    const result = await Swal.fire({
      icon: 'warning',
      title: 'Xác nhận xoá',
      text: 'Bạn có chắc chắn muốn xoá địa chỉ này?',
      showCancelButton: true,
      confirmButtonText: 'Xoá',
      cancelButtonText: 'Huỷ',
      confirmButtonColor: '#d33',
    });

    if (!result.isConfirmed) return;

    try {
      await deleteMutation.mutateAsync(addressId);

      await message.success('Xóa địa chỉ thành công');
    } catch {
      await message.error('Xóa địa chỉ thất bại');
    }
  };

  return (
    <>
      <Modal
        open={true}
        title='Địa chỉ'
        width={800}
        onCancel={onClose}
        footer={null}
      >
        <div
          className='overflow-y-auto'
          style={{
            maxHeight: '60vh',
          }}
        >
          <div className='d-flex justify-content-end'>
            <ButtonGroup
              className='btn btn-outline-primary d-flex justify-content-center align-items-center mb-2'
              style={{
                width: '160px',
              }}
              onClick={() => setIsAddAddress(true)}
            >
              <i className='fas fa-add me-2' />
              Thêm địa chỉ
            </ButtonGroup>
          </div>
          {isLoading ? (
            <p>Đang tải địa chỉ...</p>
          ) : addresses.length === 0 ? (
            <div className='alert alert-info'>Chưa có địa chỉ nào.</div>
          ) : (
            <div className='d-flex flex-column gap-3'>
              {addresses.map((item) => (
                <div
                  key={item.id}
                  className='border rounded shadow-sm bg-light p-4'
                >
                  <div className='d-flex justify-content-between align-items-start mb-2'>
                    <div>
                      <h5 className='mb-1'>
                        <i className='fas fa-user me-2 text-primary' />
                        {item.fullName}
                      </h5>
                      <p className='mb-1 text-muted'>
                        <i className='fas fa-phone-alt me-2' />
                        {item.phone}
                      </p>
                      <p className='mb-0 text-secondary'>
                        <i className='fas fa-map-marker-alt me-2 text-danger' />
                        {item.street}, {item.ward}, {item.city}
                      </p>
                    </div>

                    <div className='d-flex align-items-center gap-2'>
                      {item.addressMain && (
                        <span className='badge bg-success'>Địa chỉ chính</span>
                      )}

                      <button
                        className='btn btn-sm btn-outline-primary'
                        onClick={() =>
                          setIsEditAddress({
                            open: true,
                            id: item.id,
                          })
                        }
                      >
                        <i className='fas fa-edit me-1' />
                      </button>

                      {!item.addressMain && (
                        <button
                          className='btn btn-sm btn-outline-danger'
                          onClick={() => handleDelete(item.id)}
                          disabled={deleteMutation.isLoading}
                        >
                          <i className='fas fa-trash-alt me-1' />
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </Modal>

      {isAddAddress && (
        <AddAddressModal onClose={() => setIsAddAddress(false)} />
      )}

      {isEditress?.open && (
        <EditAddressModal
          id={isEditress?.id}
          onClose={() =>
            setIsEditAddress({
              open: false,
              id: null,
            })
          }
        />
      )}
    </>
  );
};

export default Address;
