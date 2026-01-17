import { useState } from 'react';
import FormRegistered from './FormRegistered';
import { Button } from 'antd';
import { PlusOutlined } from '@ant-design/icons';
import TechnicianRegisterFormModal from './ModalFormRegister';

const TechnicianRegisterForm = () => {
  const [open, setOpen] = useState(false);
  return (
    <>
      <div className='d-flex justify-content-between align-items-center'>
        <h3 className='mb-0'>Danh sách đăng ký</h3>

        <Button
          type='primary'
          icon={<PlusOutlined />}
          onClick={() => setOpen(true)}
        >
          Đăng ký thợ
        </Button>
      </div>
      <div className='tab-pane fade show active py-3'>
        <FormRegistered />
      </div>
      {open && <TechnicianRegisterFormModal onClose={() => setOpen(false)} />}
    </>
  );
};

export default TechnicianRegisterForm;
