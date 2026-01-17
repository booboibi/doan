import React from 'react';
import {
  Modal,
  Avatar,
  Divider,
  List,
  Form,
  Input,
  Button,
  Typography,
} from 'antd';
import { UserOutlined } from '@ant-design/icons';

const { TextArea } = Input;
const { Text, Paragraph } = Typography;

const BlogDetailModal = ({ open, post, onClose }) => {
  if (!post) return null;

  return (
    <Modal
      open={open}
      onCancel={onClose}
      footer={null}
      width={900}
      title={post.title}
      destroyOnClose
    >
      <div
        className='overflow-auto'
        style={{
          maxHeight: '70vh',
        }}
      >
        {/* IMAGE */}
        {post.image && (
          <img
            src={post.image}
            alt='blog'
            style={{
              width: '100%',
              maxHeight: 360,
              objectFit: 'cover',
              borderRadius: 8,
              marginBottom: 16,
            }}
          />
        )}

        {/* AUTHOR */}
        <div
          style={{ display: 'flex', alignItems: 'center', marginBottom: 16 }}
        >
          <Avatar src={post.authorImg} icon={<UserOutlined />} />
          <div style={{ marginLeft: 12 }}>
            <div style={{ fontWeight: 600 }}>{post.author}</div>
            <div style={{ fontSize: 12, color: '#888' }}>{post.date}</div>
          </div>
        </div>

        <Divider />

        {/* CONTENT */}
        <div style={{ fontSize: 15, lineHeight: 1.8 }}>
          {post.content?.split('\n').map((p, i) => (
            <p key={i}>{p}</p>
          ))}
        </div>

        <Divider />

        {/* COMMENTS */}
        <h4>Bình luận</h4>

        <List
          dataSource={post.comments || []}
          locale={{ emptyText: 'Chưa có bình luận' }}
          renderItem={(c) => (
            <List.Item>
              <List.Item.Meta
                avatar={<Avatar src={c.avatar} icon={<UserOutlined />} />}
                title={
                  <div>
                    <Text strong>{c.author}</Text>
                    <Text
                      type='secondary'
                      style={{ marginLeft: 8, fontSize: 12 }}
                    >
                      {c.date}
                    </Text>
                  </div>
                }
                description={<Paragraph>{c.content}</Paragraph>}
              />
            </List.Item>
          )}
        />

        <Divider />

        {/* ADD COMMENT */}
        <Form layout='vertical'>
          <Form.Item label='Bình luận'>
            <TextArea rows={3} placeholder='Nhập bình luận...' />
          </Form.Item>
          <Form.Item>
            <Button type='primary'>Gửi bình luận</Button>
          </Form.Item>
        </Form>
      </div>
    </Modal>
  );
};

export default BlogDetailModal;
