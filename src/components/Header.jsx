import React from 'react';
import { Layout, Popover, Avatar, message } from 'antd';
import { UserOutlined } from '@ant-design/icons';
import Cookies from 'js-cookie';
import { useNavigate } from 'react-router-dom';

const { Header } = Layout;

const AppHeader = () => {
  const navigate = useNavigate();
  // 从 Cookie 获取用户信息 (假设存储的是 JSON 字符串)
  const userInfo = Cookies.get('userInfo') ? JSON.parse(Cookies.get('userInfo')) : {};

  const handleLogout = () => {
    Cookies.remove('userInfo');
    message.success('退出成功');
    window.location.href = '/login';
  };

  // Popover 的内容
  const content = (
    <div style={{ width: 150, cursor: 'pointer' }}>
      <div className="popover-item" style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>修改头像</div>
      <div className="popover-item" style={{ padding: '8px 0', borderBottom: '1px solid #f0f0f0' }}>修改密码</div>
      <div className="popover-item" onClick={handleLogout} style={{ padding: '8px 0', color: 'red' }}>
        退出
      </div>
    </div>
  );

  return (
    <Header 
      style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        padding: '0 24px',
        background: '#fff',
        boxShadow: '0 2px 8px #f0f1f2',
        zIndex: 10
      }}
    >
      <div style={{ fontSize: 20, fontWeight: 'bold', color: '#05a' }}>
        Easy云盘
      </div>
      
      <Popover content={content} trigger="click" placement="bottomRight">
        <div style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
          <Avatar 
            size={40} 
            src={userInfo.avatar} 
            icon={<UserOutlined />} 
            style={{ marginRight: 10, backgroundColor: '#1890ff' }}
          />
          <span style={{ color: '#333' }}>{userInfo.nickname || '用户'}</span>
        </div>
      </Popover>
    </Header>
  );
};

export default AppHeader;