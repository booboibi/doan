import React, { useState } from 'react';
import { Tabs, Button, Modal, message } from 'antd';
import { PlusOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons';
import { repair_2, repair_3, repair_4 } from '../../../assets/img/blog';
import { user_1, user_2 } from '../../../assets/img/user';
import CreateBlogModal from './CreatedBlog';
import EditBlogModal from './EditBlogModal';

const BlogPosted = () => {
  const [openCreate, setOpenCreate] = useState(false);
  const [openEdit, setOpenEdit] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const [activeTab, setActiveTab] = useState('posted');

  const blogPosts = [
    {
      id: 1,
      title: 'Cách sửa điều hòa không mát hiệu quả',
      image: repair_3,
      author: 'KTV Nguyễn Văn Thợ',
      authorImg: user_1,
      date: '04/10/2023',
      status: 'posted',
    },
    {
      id: 2,
      title: 'Những lỗi thường gặp ở máy giặt',
      image: repair_4,
      author: 'KTV Trần Văn Kỹ',
      authorImg: user_2,
      date: '03/10/2023',
      status: 'pending',
    },
    {
      id: 3,
      title: 'Mẹo bảo trì tủ lạnh tiết kiệm điện',
      image: repair_2,
      author: 'KTV Lê Thị Điện',
      authorImg: user_2,
      date: '03/10/2023',
      status: 'posted',
    },
  ];

  const filteredPosts =
    activeTab === 'all'
      ? blogPosts
      : blogPosts.filter((p) => p.status === activeTab);

  const handleDelete = (postId) => {
    Modal.confirm({
      title: 'Xóa bài viết?',
      content: 'Bạn có chắc chắn muốn xóa bài viết này?',
      okText: 'Xóa',
      cancelText: 'Hủy',
      okButtonProps: { danger: true },
      onOk: () => {
        message.success('Xóa bài viết thành công');
        // TODO: gọi API xóa
      },
    });
  };

  return (
    <>
      <div className='card'>
        <div className='card-body'>
          {/* HEADER */}
          <div className='d-flex justify-content-between align-items-center mb-3'>
            <h4 className='mb-0'>Bài viết</h4>
            <Button
              type='primary'
              icon={<PlusOutlined />}
              onClick={() => setOpenCreate(true)}
            >
              Thêm bài viết
            </Button>
          </div>

          {/* TABS */}
          <Tabs
            activeKey={activeTab}
            onChange={setActiveTab}
            items={[
              { key: 'posted', label: 'Bài viết đã gửi' },
              { key: 'pending', label: 'Đang chờ xử lý' },
            ]}
          />

          {/* CONTENT */}
          <div className='row mt-4'>
            {filteredPosts.length === 0 ? (
              <div className='text-center text-muted'>Chưa có bài viết nào</div>
            ) : (
              filteredPosts.map((post) => (
                <div key={post.id} className='col-md-6 col-xl-4 col-sm-12'>
                  <div className='blog grid-blog'>
                    <div className='blog-image'>
                      <img
                        className='img-fluid'
                        src={post.image}
                        alt='Hình ảnh bài viết'
                      />
                    </div>

                    <div className='blog-content'>
                      <ul className='entry-meta meta-item'>
                        <li>
                          <div className='post-author'>
                            <img
                              src={post.authorImg}
                              alt='Tác giả'
                              style={{ width: 32, borderRadius: '50%' }}
                            />
                            <span className='ms-2'>{post.author}</span>
                          </div>
                        </li>
                        <li>
                          <i className='far fa-clock me-1' />
                          {post.date}
                        </li>
                      </ul>

                      <h3 className='blog-title'>{post.title}</h3>
                      <p className='mb-2'>
                        Đây là mô tả ngắn về nội dung bài viết liên quan đến sửa
                        chữa.
                      </p>

                      <div className='d-flex justify-content-between pt-2'>
                        <Button
                          type='link'
                          icon={<EditOutlined />}
                          onClick={() => {
                            setSelectedPost(post);
                            setOpenEdit(true);
                          }}
                        >
                          Sửa
                        </Button>

                        <Button
                          type='link'
                          danger
                          icon={<DeleteOutlined />}
                          onClick={() => handleDelete(post.id)}
                        >
                          Xóa
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
      <CreateBlogModal open={openCreate} onClose={() => setOpenCreate(false)} />

      <EditBlogModal
        open={openEdit}
        post={selectedPost}
        onClose={() => {
          setOpenEdit(false);
          setSelectedPost(null);
        }}
      />
    </>
  );
};

export default BlogPosted;
