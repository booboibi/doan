/* eslint-disable jsx-a11y/img-redundant-alt */
/* eslint-disable jsx-a11y/anchor-is-valid */
import React from 'react';
import SidebarCustomer from '../shared/components/Layout/SidebarCustomer';
import { Outlet } from 'react-router-dom';
const ProfileCustomerLayout = () => {
  return (
    <div>
      <div className='container' style={{minHeight: '70vh'}}>
        <div className='pt-3 pe-5 ps-5'>
          <div className='row'>
            <main>
              <Outlet />
            </main>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfileCustomerLayout;
