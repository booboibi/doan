import { Modal } from 'antd';
import Cart from './Cart';

const CartModal = ({ open, onClose }) => {
  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={1100}
      destroyOnClose
    >
      <Cart onClose={onClose} />
    </Modal>
  );
};

export default CartModal;
