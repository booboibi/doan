import React, { useContext, useState } from 'react';
import { Layout, Dropdown, Menu, Avatar, Badge, Space, Typography } from 'antd';
import {
  BellOutlined,
  UserOutlined,
  SettingOutlined,
  LogoutOutlined,
  PercentageOutlined,
} from '@ant-design/icons';

import { AuthContext } from '../../../contexts/AuthContext';
import { avt, logo } from '../../../assets/img/banner';
import { user_1, user_2 } from '../../../assets/img/user';

// ===== MODALS =====
import VatConfigModal from '../../../pages/admin/VatConfigModal';
import ProfileModal from '../../../pages/admin/Profile';
import SettingModal from '../../../pages/admin/Setting';

const { Header } = Layout;
const { Text } = Typography;

const HeaderAdmin = () => {
  const { userInfo, logout } = useContext(AuthContext);

  /* =======================
      STATE MODALS
  ======================= */
  const [openVat, setOpenVat] = useState(false);
  const [openProfile, setOpenProfile] = useState(false);
  const [openSetting, setOpenSetting] = useState(false);

  /* =======================
      NOTIFICATIONS (mock)
  ======================= */
  const notifications = [
    {
      id: 1,
      name: 'Hoàng Sơn',
      message: 'đã gửi yêu cầu sửa chữa',
      time: '4 phút trước',
      avatar: user_1,
    },
    {
      id: 2,
      name: 'Nguyễn Văn A',
      message: 'đã hoàn tất đơn hàng',
      time: '10 phút trước',
      avatar: user_2,
    },
  ];

  const notiMenu = (
    <Menu style={{ width: 320 }}>
      <Menu.ItemGroup title='Thông báo'>
        {notifications.length === 0 ? (
          <Menu.Item disabled>Không có thông báo</Menu.Item>
        ) : (
          notifications.map((n) => (
            <Menu.Item key={n.id}>
              <Space>
                <Avatar src={n.avatar} />
                <div>
                  <Text strong>{n.name}</Text> {n.message}
                  <br />
                  <Text type='secondary' style={{ fontSize: 12 }}>
                    {n.time}
                  </Text>
                </div>
              </Space>
            </Menu.Item>
          ))
        )}
      </Menu.ItemGroup>
    </Menu>
  );

  /* =======================
      USER MENU
  ======================= */
  const userMenu = (
    <Menu>
      <Menu.Item
        key='profile'
        icon={<UserOutlined />}
        onClick={() => setOpenProfile(true)}
      >
        Hồ sơ của bạn
      </Menu.Item>

      <Menu.Item
        key='setting'
        icon={<SettingOutlined />}
        onClick={() => setOpenSetting(true)}
      >
        Cài đặt
      </Menu.Item>

      <Menu.Item
        key='vat'
        icon={<PercentageOutlined />}
        onClick={() => setOpenVat(true)}
      >
        Cấu hình VAT
      </Menu.Item>

      <Menu.Divider />

      <Menu.Item key='logout' icon={<LogoutOutlined />} onClick={logout}>
        Đăng xuất
      </Menu.Item>
    </Menu>
  );

  const adminInfo = {
    name: userInfo?.data?.fullName,
    email: userInfo?.data?.email,
    phone: userInfo?.data?.phone,
    avatar: userInfo?.data?.avatar || avt,
    role: 'Quản trị viên',
    status: 'Đang hoạt động',
    address: userInfo?.data?.address,
    dob: userInfo?.data?.dob,
    createdAt: userInfo?.data?.createdAt,
    gender: userInfo?.data?.gender,
  };

  return (
    <>
      <Header
        style={{
          background: '#fff',
          padding: '0 24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
        }}
      >
        {/* LOGO */}
        <img src={logo} alt='Logo' height={36} />

        {/* RIGHT */}
        <Space size='large'>
          {/* NOTIFICATION */}
          <Dropdown overlay={notiMenu} trigger={['click']}>
            <Badge count={notifications.length}>
              <BellOutlined style={{ fontSize: 20 }} />
            </Badge>
          </Dropdown>

          {/* USER */}
          <Dropdown overlay={userMenu} trigger={['click']}>
            <Avatar
              src={userInfo?.data.avatar || avt}
              style={{ cursor: 'pointer' }}
            />
          </Dropdown>
        </Space>
      </Header>

      <ProfileModal
        open={openProfile}
        onClose={() => setOpenProfile(false)}
        adminInfo={adminInfo}
      />

      <SettingModal open={openSetting} onClose={() => setOpenSetting(false)} />

      <VatConfigModal open={openVat} onClose={() => setOpenVat(false)} />
    </>
  );
};

export default HeaderAdmin;
