import { useState } from 'react';
import { logo } from '../../assets/img/banner';
import { Link, useNavigate } from 'react-router-dom';
import { loginUser } from '../../services/Api'; // Gọi API login
import { jwtDecode } from 'jwt-decode';
import { Modal } from 'antd';

const LoginModal = ({ onClose }) => {
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await loginUser({ phone, password });
      const { accessToken, refreshToken } = res.data;

      // Lưu token
      localStorage.setItem('accessToken', accessToken);
      localStorage.setItem('refreshToken', refreshToken);

      const decoded = jwtDecode(accessToken);
      const role =
        decoded['http://schemas.microsoft.com/ws/2008/06/identity/claims/role'];
      onClose();

      // Chuyển hướng theo vai trò
      if (role === 'Admin') {
        window.location.href = '/admin';
      } else {
        navigate('/');
        navigate(0);
      }
    } catch (err) {
      console.error('Đăng nhập thất bại:', err);
      setError('Sai số điện thoại hoặc mật khẩu.');
    }
  };

  return (
    <>
      <Modal open width={420} footer={null} onCancel={onClose}>
        <div className='container-auth'>
          <div className='login-container'>
            <h1>Đăng nhập</h1>
            <img
              src={logo}
              alt='Logo'
              className='d-block mx-auto mt-3'
              style={{ maxWidth: 220 }}
            />

            <form onSubmit={handleLogin}>
              <div className='form-group form-active active'>
                <label htmlFor='phone'>Số điện thoại</label>
                <input
                  type='tel'
                  id='phone'
                  name='phone'
                  placeholder='Nhập số điện thoại'
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
              <div className='form-group'>
                <label htmlFor='password'>Mật khẩu</label>
                <div className='password-container position-relative'>
                  <input
                    type={showPassword ? 'text' : 'password'}
                    id='password_confirm'
                    name='confirm_password'
                    placeholder='Nhập mật khẩu'
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <i
                    className={`fas ${
                      showPassword ? 'fa-eye-slash' : 'fa-eye'
                    }`}
                    onClick={() => setShowPassword(!showPassword)}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      cursor: 'pointer',
                      color: '#555',
                    }}
                  />
                </div>

                <Link to='/forgot-password' className='forgot-password'>
                  Quên mật khẩu?
                </Link>
              </div>
              {error && <p className='text-danger'>{error}</p>}
              <div className='d-flex gap-2 justify-content-center w-100'>
                <button type='submit' className='btn btn-primary w-50'>
                  Đăng nhập
                </button>
                {/* <button type='button' className='btn btn-outline-secondary'>
                Hủy
              </button> */}
              </div>
            </form>
          </div>
        </div>
      </Modal>
    </>
  );
};

export default LoginModal;
