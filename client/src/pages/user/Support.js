/* eslint-disable jsx-a11y/anchor-is-valid */
import { Modal } from 'antd';

const SupportModal = ({ onClose }) => {
  return (
    <Modal
      open
      width={1000}
      footer={
        <button
          type='submit'
          className='btn btn-primary prime-btn '
          style={{ minWidth: '100px' }}
        >
          Gửi
        </button>
      }
      onCancel={onClose}
      title='Bạn có câu hỏi?'
    >
      <div className='container'>
        <div className='row'>
          <div className='col-lg-4 col-md-12'>
            <div className='card contact-card'>
              <div className='card-body'>
                <div className='contact-icon'>
                  <i className='fas fa-blender-phone' />
                </div>
                <div className='contact-details'>
                  <h4>Điện thoại</h4>
                  <p>+84 363 468 723</p>
                </div>
              </div>
            </div>
            <div className='card contact-card'>
              <div className='card-body'>
                <div className='contact-icon'>
                  <i className='fas fa-envelope-open-text' />
                </div>
                <div className='contact-details'>
                  <h4>Email</h4>
                  <p>doccure@example.com</p>
                </div>
              </div>
            </div>
          </div>
          <div className='col-lg-8 col-md-12 d-flex'>
            <div className='card contact-form-card w-100'>
              <div className='card-body'>
                <form action='#'>
                  <div className='row'>
                    <div className='col-md-6'>
                      <div className='mb-3'>
                        <label className='mb-2'>Họ tên</label>
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Nhập tên của bạn'
                        />
                      </div>
                    </div>
                    <div className='col-md-6'>
                      <div className='mb-3'>
                        <label className='mb-2'>Email</label>
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Nhập địa chỉ email'
                        />
                      </div>
                    </div>
                    <div className='col-md-6'>
                      <div className='mb-3'>
                        <label className='mb-2'> Số điện thoại</label>
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Nhập số điện thoại'
                        />
                      </div>
                    </div>
                    <div className='col-md-6'>
                      <div className='mb-3'>
                        <label className='mb-2'>Dịch vụ</label>
                        <input
                          type='text'
                          className='form-control'
                          placeholder='Nhập dịch vụ bạn cần'
                        />
                      </div>
                    </div>
                    <div className='col-md-12'>
                      <div className='mb-3'>
                        <label className='mb-2'>Nội dung</label>
                        <textarea
                          className='form-control'
                          placeholder='Nhập nội dung'
                          defaultValue={''}
                        />
                      </div>
                    </div>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default SupportModal;
