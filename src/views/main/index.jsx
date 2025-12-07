import React from 'react';
import { useParams } from 'react-router-dom';

const Main = () => {
  const { category } = useParams(); // 获取路由参数，例如 'all', 'video', 'doc'

  return (
    <div style={{ padding: 20, background: '#fff', minHeight: 500 }}>
      <h2>文件列表</h2>
      <p>当前分类: <span style={{ color: '#1890ff', fontWeight: 'bold' }}>{category}</span></p>
      <p>这里将放置文件列表表格、面包屑导航、上传按钮等。</p>
    </div>
  );
};

export default Main;