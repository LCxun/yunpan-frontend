import React, { useState, useEffect } from 'react';
import { Layout, Menu, Progress } from 'antd';
import { useNavigate, useLocation } from 'react-router-dom';
import { menuRoutes } from '@/router/routes'; // 导入我们在路由里定义的菜单配置

const { Sider } = Layout;

// 简单的字节转换函数
const size2Str = (limit) => {
  let size = "";
  if (limit < 0.1 * 1024) {
    size = limit.toFixed(2) + "B";
  } else if (limit < 0.1 * 1024 * 1024) {
    size = (limit / 1024).toFixed(2) + "KB";
  } else if (limit < 0.1 * 1024 * 1024 * 1024) {
    size = (limit / (1024 * 1024)).toFixed(2) + "MB";
  } else {
    size = (limit / (1024 * 1024 * 1024)).toFixed(2) + "GB";
  }
  const sizeStr = size + "";
  const len = sizeStr.indexOf(".");
  const dec = sizeStr.substr(len + 1, 2);
  if (dec === "00") {
    return sizeStr.substring(0, len) + sizeStr.substr(len + 3, 2);
  }
  return sizeStr;
};

const SideMenu = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [selectedKeys, setSelectedKeys] = useState([]);
  const [openKeys, setOpenKeys] = useState([]);

  // 模拟空间数据 (实际应从 API 获取)
  const useSpaceInfo = {
    useSpace: 1024 * 1024 * 500, // 500MB
    totalSpace: 1024 * 1024 * 1024 * 5 // 5GB
  };

  // 根据当前 URL 设置选中项
  useEffect(() => {
    // 简单的匹配逻辑，取 URL 的前两段或完整路径
    const pathname = location.pathname;
    setSelectedKeys([pathname]);
    
    // 自动展开父菜单
    const parentPath = '/' + pathname.split('/')[1];
    setOpenKeys([parentPath]);
  }, [location.pathname]);

  // 将路由配置转换为 Antd Menu 格式
  const getMenuItems = (routes) => {
    return routes.map(route => {
      // 获取图标 (如果 meta 里有 src 数组，取第一个作为 active/inactive 图标)
      // 这里简化处理，直接用 img 标签，实际建议封装 Icon 组件
      const iconUrl = route.meta?.src ? route.meta.src[0] : null; 
      
      return {
        key: route.path.startsWith('/') ? route.path : `/${route.path}`,
        icon: iconUrl ? <img src={iconUrl} alt="icon" style={{ width: 18, marginRight: 5 }} /> : null,
        label: route.meta?.title,
        children: route.children ? route.children.map(child => {
           // 处理子菜单项，比如 "全部", "视频", "音频"
           // 注意：React Router 配置里我们把这些写在 meta.menuItems 或者 children 里了
           // 如果是按照上一轮 routes.js 的 children 写法：
           const childPath = child.path.startsWith('/') ? child.path : `${route.path}/${child.path}`;
           // 过滤掉 Navigate 重定向的条目
           if(child.element?.type?.name === 'Navigate') return null;
           
           // 处理 meta 中的子分类菜单 (Vue 项目中特有的逻辑)
           if (child.meta?.menuItems) {
             return child.meta.menuItems.map(subItem => ({
               key: subItem.path,
               label: subItem.name,
               icon: <span className={`iconfont icon-${subItem.icon}`} /> // 假设你引入了 iconfont
             }));
           }

           return {
             key: childPath,
             label: child.meta?.title
           };
        }).flat().filter(Boolean) : null
      };
    });
  };

  const menuItems = getMenuItems(menuRoutes);

  return (
    <Sider width={220} theme="light" style={{ borderRight: '1px solid #f0f0f0' }}>
      <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* 菜单区域 */}
        <div style={{ flex: 1, overflowY: 'auto' }}>
          <Menu
            mode="inline"
            selectedKeys={selectedKeys}
            openKeys={openKeys}
            onOpenChange={setOpenKeys}
            onClick={({ key }) => navigate(key)}
            items={menuItems}
            style={{ borderRight: 0, marginTop: 10 }}
          />
        </div>

        {/* 底部空间使用情况 */}
        <div style={{ padding: '20px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: '#666', marginBottom: 5 }}>
            <span>空间使用</span>
            <span>{size2Str(useSpaceInfo.useSpace)} / {size2Str(useSpaceInfo.totalSpace)}</span>
          </div>
          <Progress 
            percent={(useSpaceInfo.useSpace / useSpaceInfo.totalSpace) * 100} 
            showInfo={false} 
            size="small" 
            strokeColor="#1890ff"
          />
        </div>
      </div>
    </Sider>
  );
};

export default SideMenu;