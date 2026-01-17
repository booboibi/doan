/* eslint-disable jsx-a11y/anchor-is-valid */
import  { useState } from 'react';
import { Row, Col, Card, Avatar, Typography, Input, List } from 'antd';
import { ClockCircleOutlined, SearchOutlined } from '@ant-design/icons';

import {
  repair_1,
  repair_2,
  repair_3,
} from '../../../assets/img/blog';

import { user_1, user_2, user_3 } from '../../../assets/img/user';
import BlogDetailModal from './BlogDetail';

const { Title, Text, Paragraph } = Typography;
const { Search } = Input;

const NewBlog = () => {
  const [openDetail, setOpenDetail] = useState(false);
  const [selectedPost, setSelectedPost] = useState(null);

  const openPost = (post) => {
    setSelectedPost(post);
    setOpenDetail(true);
  };

  const posts = [
    {
      id: 1,
      title: 'Cách sửa điều hòa không mát hiệu quả',
      image: repair_1,
      author: 'KTV Nguyễn Văn Thợ',
      authorImg: user_1,
      date: '04/12/2023',
      description:
        'Hướng dẫn từng bước kiểm tra và khắc phục lỗi điều hòa không mát.',
      content: `Hướng dẫn từng bước kiểm tra...
Kiểm tra remote...
Vệ sinh lưới lọc...
Kiểm tra gas và block...`,
      comments: [],
    },
    {
      id: 2,
      title: 'Các lỗi thường gặp ở máy giặt và cách khắc phục',
      image: repair_2,
      author: 'KTV Trần Minh Tuấn',
      authorImg: user_2,
      date: '03/12/2023',
      description:
        'Tổng hợp các lỗi phổ biến ở máy giặt và cách xử lý tại nhà.',
      content: `Máy giặt không vắt...
Máy giặt kêu to...
Nước không vào hoặc không xả...`,
      comments: [],
    },
    {
      id: 3,
      title: 'Mẹo bảo trì tủ lạnh giúp tiết kiệm điện',
      image: repair_3,
      author: 'KTV Lê Hoàng Nam',
      authorImg: user_3,
      date: '02/12/2023',
      description: 'Những mẹo đơn giản giúp tủ lạnh bền hơn và tiết kiệm điện.',
      content: `Không để quá đầy...
Vệ sinh gioăng cao su...
Điều chỉnh nhiệt độ hợp lý...`,
      comments: [],
    },
  ];

  return (
    <>
      <div className='content'>
        <div className='container'>
          <Row gutter={24}>
            {/* MAIN BLOG */}
            <Col lg={16} md={24}>
              <Row gutter={[24, 24]}>
                {posts.map((post) => (
                  <Col md={12} xs={24} key={post.id}>
                    <Card
                      hoverable
                      style={{ height: '100%' }}
                      bodyStyle={{
                        display: 'flex',
                        flexDirection: 'column',
                      }}
                      cover={
                        <img
                          src={post.image}
                          alt={post.title}
                          style={{
                            cursor: 'pointer',
                            height: 200,
                            objectFit: 'cover',
                          }}
                          onClick={() => openPost(post)}
                        />
                      }
                    >
                      {/* META */}
                      {/* META */}
                      <Row align='middle' gutter={8}>
                        <Col>
                          <Avatar src={post.authorImg} />
                        </Col>
                        <Col>
                          <Text strong>{post.author}</Text>
                        </Col>
                        <Col>
                          <ClockCircleOutlined />
                          <Text style={{ marginLeft: 4 }}>{post.date}</Text>
                        </Col>
                      </Row>

                      <Title
                        level={4}
                        style={{ marginTop: 12, cursor: 'pointer' }}
                        onClick={() => openPost(post)}
                      >
                        {post.title}
                      </Title>

                      {/* DESCRIPTION */}
                      <Paragraph style={{ flexGrow: 1 }} ellipsis={{ rows: 3 }}>
                        {post.description}
                      </Paragraph>
                    </Card>
                  </Col>
                ))}
              </Row>
            </Col>

            {/* SIDEBAR */}
            <Col lg={8} md={24}>
              {/* SEARCH */}
              <Card style={{ marginBottom: 24 }}>
                <Search
                  placeholder='Tìm kiếm...'
                  enterButton={<SearchOutlined />}
                />
              </Card>

              {/* LATEST POSTS */}
              <Card title='Bài viết mới'>
                <List
                  itemLayout='horizontal'
                  dataSource={posts}
                  renderItem={(item) => (
                    <List.Item>
                      <List.Item.Meta
                        avatar={
                          <Avatar shape='square' size={64} src={item.image} />
                        }
                        title={
                          <a
                            onClick={() => openPost(item)}
                            style={{ cursor: 'pointer' }}
                          >
                            {item.title}
                          </a>
                        }
                        description={item.date}
                      />
                    </List.Item>
                  )}
                />
              </Card>
            </Col>
          </Row>
        </div>
      </div>

      {/* MODAL */}
      <BlogDetailModal
        open={openDetail}
        post={selectedPost}
        onClose={() => setOpenDetail(false)}
      />
    </>
  );
};

export default NewBlog;
