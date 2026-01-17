import { useContext, useEffect, useState } from 'react';
import { logo } from '../../../assets/img/banner';
import { Link, useLocation } from 'react-router-dom';
import { user_3 } from '../../../assets/img/user';
import { AuthContext } from '../../../contexts/AuthContext';
import { getInfo } from '../../../services/Api';
import { CartContext } from '../../../contexts/CartContext';
import { formatPrice } from '../../utils';
import Profile from '../../../pages/user/profile/Profile';
import {
  faMapLocation,
  faPassport,
  faSignOut,
  faUser,
} from '@fortawesome/free-solid-svg-icons';
import { Avatar, Badge, Dropdown, Menu, Space } from 'antd';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
  AppstoreOutlined,
  BellOutlined,
  CloseCircleOutlined,
  CustomerServiceOutlined,
  FileTextOutlined,
  HomeOutlined,
  MessageOutlined,
  ShoppingCartOutlined,
  ShoppingOutlined,
} from '@ant-design/icons';
import ChangePassword from '../../../pages/user/profile/ChangePassword';
import Address from '../../../pages/user/profile/Address';
import LoginModal from '../../../pages/auth/Login';
import RegisterModal from '../../../pages/auth/Register';
import SupportModal from '../../../pages/user/Support';
import CartModal from '../../../pages/user/CardModal';

const HeaderUser = () => {
  const { userInfo, logout } = useContext(AuthContext);
  const [navigateLogin, setNavigateLogin] = useState(false);
  const [navigateRegister, setNavigateRegister] = useState(false);
  const [openSupport, setOpenSupport] = useState(false);

  const [isView, setIsView] = useState(false);
  const [isAddress, setIsAddress] = useState(false);
  const [isChangePassword, setIsChangePassword] = useState(false);
  const id = userInfo?.data.id;
  const isLoggedIn = !!userInfo;
  const location = useLocation();

  const [user, setUser] = useState([]);

  const { cartItems, removeFromCart } = useContext(CartContext);

  useEffect(() => {
    const fetchUser = async () => {
      if (id) {
        try {
          const res = await getInfo(id);
          console.log();
          setUser(res.data.data);
        } catch (error) {
          console.error('Lỗi khi gọi getInfo:', error);
        }
      }
    };
    fetchUser();
  }, [id]);

  const items = [
    {
      key: 'view',
      label: <span onClick={() => setIsView(true)}>Hồ sơ</span>,
      icon: <FontAwesomeIcon icon={faUser} />,
    },
    {
      key: 'address',
      label: <span onClick={() => setIsAddress(true)}>Địa chỉ</span>,
      icon: <FontAwesomeIcon icon={faMapLocation} />,
    },
    {
      key: 'changePassword',
      label: (
        <span onClick={() => setIsChangePassword(true)}>Đổi mật khẩu</span>
      ),
      icon: <FontAwesomeIcon icon={faPassport} />,
    },
    {
      type: 'divider',
    },
    {
      key: 'logout',
      label: (
        <span onClick={logout} style={{ color: 'red' }}>
          Đăng xuất
        </span>
      ),
      icon: <FontAwesomeIcon icon={faSignOut} className='text-danger' />,
    },
  ];

  const notificationItems = [
    {
      key: 'header',
      label: <strong>Thông báo</strong>,
      disabled: true,
    },
    {
      type: 'divider',
    },
    ...[...Array(3)].map((_, i) => ({
      key: i,
      label: (
        <Link to='#'>
          <Space align='start'>
            <Avatar src={user_3} size={36} />
            <div>
              <div className='fw-semibold'>
                Travis Tremble
                <span className='text-muted ms-2 small'>Vừa xong</span>
              </div>
              <div className='small text-muted'>
                Gửi 210.000đ cho <strong>Dr. Ruby</strong>
              </div>
            </div>
          </Space>
        </Link>
      ),
    })),
  ];

  const [openCart, setOpenCart] = useState(false);

  const cartItemsMenu = [
    {
      key: 'header',
      label: <strong>Giỏ hàng</strong>,
      disabled: true,
    },
    { type: 'divider' },

    ...(cartItems.length === 0
      ? [
          {
            key: 'empty',
            label: <span className='text-muted'>Chưa có đơn nào</span>,
            disabled: true,
          },
        ]
      : cartItems.slice(0, 3).map((item, i) => {
          const orderTotal = item.orderDetails.reduce(
            (sum, d) => sum + (d.minPrice || 0),
            0,
          );

          return {
            key: i,
            label: (
              <Space className='w-100 justify-content-between'>
                <div
                  style={{ cursor: 'pointer' }}
                  onClick={() => setOpenCart(true)}
                >
                  <div className='fw-semibold'>
                    {item.deviceName || 'Không rõ'}
                  </div>
                  <div className='text-muted small'>
                    {formatPrice(orderTotal)}
                  </div>
                </div>

                <CloseCircleOutlined
                  style={{ color: 'red' }}
                  onClick={(e) => {
                    e.domEvent.stopPropagation(); // ❗ rất quan trọng
                    removeFromCart(i);
                  }}
                />
              </Space>
            ),
          };
        })),

    ...(cartItems.length > 0
      ? [
          { type: 'divider' },
          {
            key: 'view-all',
            label: (
              <span
                className='fw-semibold text-primary'
                style={{ cursor: 'pointer' }}
                onClick={() => setOpenCart(true)}
              >
                Xem tất cả
              </span>
            ),
          },
        ]
      : []),
  ];

  const guestMenuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to='/'>Trang chủ</Link>,
    },
    {
      key: 'services',
      icon: <AppstoreOutlined />,
      label: 'Dịch vụ',
      children: [
        {
          key: '/services',
          label: <Link to='/services'>Dịch vụ</Link>,
        },
      ],
    },
  ];
  const authMenuItems = [
    {
      key: '/',
      icon: <HomeOutlined />,
      label: <Link to='/'>Trang chủ</Link>,
    },
    {
      key: 'services',
      icon: <AppstoreOutlined />,
      label: 'Dịch vụ',
      children: [
        {
          key: '/services',
          label: <Link to='/services'>Dịch vụ</Link>,
        },
        {
          key: '/user/form-register',
          label: <Link to='/user/form-register'>Đăng ký dịch vụ</Link>,
        },
      ],
    },
    {
      key: 'orders',
      icon: <ShoppingOutlined />,
      label: 'Đơn hàng',
      children: [
        {
          key: '/user/ordered',
          label: <Link to='/user/ordered'>Quản lý đơn hàng</Link>,
        },
        {
          key: '/user/ratting',
          label: <Link to='/user/ratting'>Đánh giá đơn hàng</Link>,
        },
        ...(user?.role === 'Repairman'
          ? [
              {
                key: '/user/payment',
                label: <Link to='/user/payment'>Thanh toán</Link>,
              },
            ]
          : []),
      ],
    },
    ...(user?.role === 'Repairman'
      ? [
          {
            key: 'blogs',
            icon: <FileTextOutlined />,
            label: 'Bài viết',
            children: [
              {
                key: '/user/blog-posted',
                label: <Link to='/user/blog-posted'>Quản lý bài viết</Link>,
              },
              {
                key: '/new-blog',
                label: <Link to='/new-blog'>Bài viết mới</Link>,  
              },
            ],
          },
        ]
      : []),
    {
      key: 'support-modal',
      icon: <CustomerServiceOutlined />,
      label: (
        <span
          onClick={(e) => {
            e.domEvent?.stopPropagation();
            setOpenSupport(true);
          }}
        >
          Hỗ trợ
        </span>
      ),
    },
    {
      key: '/user/chat',
      icon: <MessageOutlined />,
      label: <Link to='/user/chat'>Chat</Link>,
    },
  ];

  return (
    <>
      <header className='header header-custom header-fixed header-one'>
        <div className='container'>
          <nav className='navbar navbar-expand-lg header-nav'>
            <div className='navbar-header'>
              <Link to='/' className='navbar-brand logo'>
                <img src={logo} className='img-fluid' alt='Logo' />
              </Link>
            </div>
            <div
              className='main-menu-wrapper flex-grow-1 d-flex justify-content-center'
              style={{
                minWidth: '300px',
              }}
            >
              <Menu
                mode='horizontal'
                selectedKeys={[location.pathname]}
                items={isLoggedIn ? authMenuItems : guestMenuItems}
                style={{
                  width: '100%',
                  maxWidth: 'fit-content',
                  borderBottom: 'none',
                  backgroundColor: '#f2f6f6',
                  justifyContent: 'center',
                  minWidth: '600px',
                }}
              />
            </div>

            {isLoggedIn ? (
              <ul className='nav header-navbar-rht'>
                <li className='nav-item me-3'>
                  <Dropdown
                    menu={{ items: cartItemsMenu }}
                    placement='bottomRight'
                    trigger={['click']}
                    overlayStyle={{ width: 300 }}
                  >
                    <button className='btn border-0 bg-transparent p-0'>
                      <Badge count={cartItems.length} size='small'>
                        <ShoppingCartOutlined style={{ fontSize: 18 }} />
                      </Badge>
                    </button>
                  </Dropdown>
                </li>

                <li className='nav-item me-3'>
                  <Dropdown
                    menu={{ items: notificationItems }}
                    placement='bottomRight'
                    trigger={['click']}
                    overlayStyle={{ width: 320 }}
                  >
                    <button className='btn border-0 bg-transparent p-0'>
                      <Badge count={5} size='small' offset={[-2, 2]}>
                        <BellOutlined style={{ fontSize: 18 }} />
                      </Badge>
                    </button>
                  </Dropdown>
                </li>

                <li className='nav-item'>
                  <Dropdown
                    menu={{ items }}
                    placement='bottomRight'
                    trigger={['click']}
                  >
                    <button className='btn border-0 bg-transparent d-flex align-items-center'>
                      <Avatar
                        src='https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcSrHT9KQ3vag-Gdd9sjA7pi6zl2f_ho4Gh7Vg&s'
                        size={25}
                      />
                      <span className='ms-2 text-warning'>
                        {user?.fullName}
                      </span>
                    </button>
                  </Dropdown>
                </li>
              </ul>
            ) : (
              <ul className='nav align-items-center'>
                <li className='nav-item me-2'>
                  <button
                    onClick={() => setNavigateLogin(true)}
                    className='btn btn-primary rounded-pill px-3'
                  >
                    Đăng nhập
                  </button>
                </li>

                <li className='nav-item'>
                  <button
                    onClick={() => setNavigateRegister(true)}
                    className='btn btn-outline-primary rounded-pill px-3'
                  >
                    Đăng ký
                  </button>
                </li>
              </ul>
            )}
          </nav>
        </div>
      </header>
      {isView && <Profile onClose={() => setIsView(false)} />}
      {isChangePassword && (
        <ChangePassword onClose={() => setIsChangePassword(false)} />
      )}
      {isAddress && <Address onClose={() => setIsAddress(false)} />}
      {navigateLogin && <LoginModal onClose={() => setNavigateLogin(false)} />}
      {navigateRegister && (
        <RegisterModal onClose={() => setNavigateRegister(false)} />
      )}
      {openSupport && <SupportModal onClose={() => setOpenSupport(false)} />}
      <CartModal open={openCart} onClose={() => setOpenCart(false)} />
    </>
  );
};

export default HeaderUser;
