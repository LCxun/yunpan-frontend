import request from '@/utils/request';

const CONTENT_TYPE_FORM = 'application/x-www-form-urlencoded;charset=UTF-8';
const CONTENT_TYPE_UPLOAD = 'multipart/form-data;charset=UTF-8';

// 登录
export const login = (data) => {
  return request({
    url: '/login',
    method: 'post',
    data,
  });
};

// 注册
export const register = (data) => {
  return request({
    url: '/register',
    method: 'post',
    data,
  });
};

// 重置密码
export const resetPwd = (data) => {
  return request({
    url: '/resetPwd',
    method: 'post',
    data,
  });
};

// 发送邮箱验证码
export const sendEmailCode = (data) => {
  return request({
    url: '/sendEmailCode',
    method: 'post',
    data,
    headers: {
      'Content-Type': CONTENT_TYPE_FORM,
    },
  });
};

// 登出
export const logout = () => {
  return request({
    url: '/logout',
    method: 'post',
  });
};

// 获取验证码图片地址 (这不是一个请求，而是一个静态地址生成函数)
export const getCheckCodeUrl = (type) => {
  return `/api/checkCode?type=${type}&time=${new Date().getTime()}`;
};