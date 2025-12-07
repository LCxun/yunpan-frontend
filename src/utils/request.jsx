import axios from 'axios'
import { message, Modal } from 'antd'
import Cookies from 'js-cookie'
import _ from 'lodash-es'

// --- 1. 常量与枚举定义 (对应原项目的 Enums) ---
const ContentTypeEnum = {
    JSON: 'application/json;charset=UTF-8',
    FORM_URLENCODED: 'application/x-www-form-urlencoded;charset=UTF-8',
    FORM_DATA: 'multipart/form-data;charset=UTF-8',
}

const ResultEnum = {
    SUCCESS: 200,
    token_TIMEOUT: 901, // 假设 901 是 token 失效，需根据你后端实际情况调整
}

// 基础配置
const BASE_URL = '/api' // 开发环境通常通过代理转发，这里设为 /api
const TIMEOUT = 10000

// --- 2. 工具函数 (对应 helper.js 和 axiosCancel.js) ---

// 存储请求的 Map，用于取消重复请求
const pendingMap = new Map()

const getPendingUrl = (config) => {
    return [config.method, config.url, JSON.stringify(config.data), JSON.stringify(config.params)].join('&')
}

const addPending = (config) => {
    const url = getPendingUrl(config)
    config.cancelToken =
        config.cancelToken ||
        new axios.CancelToken((cancel) => {
            if (!pendingMap.has(url)) {
                pendingMap.set(url, cancel)
            }
        })
}

const removePending = (config) => {
    const url = getPendingUrl(config)
    if (pendingMap.has(url)) {
        const cancel = pendingMap.get(url)
        cancel && cancel(url)
        pendingMap.delete(url)
    }
}

// --- 3. 创建 Axios 实例 ---
const instance = axios.create({
    baseURL: BASE_URL,
    timeout: TIMEOUT,
    headers: {
        'Content-Type': ContentTypeEnum.JSON,
    },
    withCredentials: true, // 允许跨域携带 cookie
})

// --- 4. 请求拦截器 (Request Interceptor) ---
instance.interceptors.request.use(
    (config) => {
        // 1. 取消重复请求
        removePending(config)
        if (config.requestOptions?.ignoreCancelToken !== true) {
            addPending(config)
        }

        // 2. 添加 Token (假设存在 Cookie 中，key 为 userInfo 或 token)
        // 原项目中似乎是从 store 或 cookie 取，这里演示从 Cookie 取
        // const token = Cookies.get('token'); 
        // if (token) {
        //   config.headers.Authorization = token;
        // }

        // 3. 处理 GET 请求的时间戳 (防缓存)
        if (config.method?.toUpperCase() === 'GET') {
            config.params = { ...config.params, _t: new Date().getTime() }
        }

        // 4. 处理文件上传的 Content-Type
        if (config.isUpload) {
            config.headers['Content-Type'] = ContentTypeEnum.FORM_DATA
        }

        return config
    },
    (error) => {
        return Promise.reject(error)
    }
)

// --- 5. 响应拦截器 (Response Interceptor) ---
instance.interceptors.response.use(
    (response) => {
        // 移除 pending
        removePending(response.config)

        const { data, config } = response
        // 如果配置了 isReturnNativeResponse，直接返回 response
        if (config.requestOptions?.isReturnNativeResponse) {
            return response
        }

        // 这里开始处理业务逻辑
        // 假设后端返回格式为 { code: 200, data: {...}, message: "xxx" }
        const { code, message: msg, info } = data // info 可能是另一种错误提示字段

        // 请求成功
        if (code === ResultEnum.SUCCESS) {
            // 如果配置了需要显示成功提示
            if (config.requestOptions?.isShowSuccessMessage) {
                message.success(msg || '操作成功')
            }
            return data.data // 直接返回业务数据
        }

        // 处理 Token 失效 (对应原项目 901/TOKEN_TIMEOUT)
        if (code === ResultEnum.token_TIMEOUT || code === 901) {
            Modal.warning({
                title: '登录已过期',
                content: '您的登录状态已失效，请重新登录',
                okText: '确定',
                onOk: () => {
                    // 清除用户信息
                    Cookies.remove('userInfo')
                    // 跳转登录页 (使用 window.location 确保彻底刷新状态)
                    window.location.href = '/login'
                },
            })
            return Promise.reject(new Error(msg || '登录失效'))
        }

        // 处理其他业务错误
        const errorMsg = msg || info || '请求失败'
        // 如果配置了不显示错误信息 (isShowErrorMessage = false)，则不弹窗
        if (config.requestOptions?.isShowErrorMessage !== false) {
            message.error(errorMsg)
        }

        return Promise.reject(new Error(errorMsg))
    },
    (error) => {
        const { response, config } = error || {}
        if (config) removePending(config)

        // 处理网络层面的错误 (404, 500, Timeout)
        let errMessage = '网络请求错误'
        if (error.message?.includes('timeout')) {
            errMessage = '请求超时，请稍后重试'
        } else if (error.message?.includes('Network Error')) {
            errMessage = '网络异常，请检查您的网络连接'
        } else if (response) {
            const status = response.status
            switch (status) {
                case 401: errMessage = '用户没有权限'; break
                case 403: errMessage = '访问被禁止'; break
                case 404: errMessage = '请求的资源不存在'; break
                case 500: errMessage = '服务器内部错误'; break
                case 502: errMessage = '网关错误'; break
                case 503: errMessage = '服务不可用'; break
                default: errMessage = `连接错误 ${status}`;
            }
        }

        // 避免重复取消请求导致的报错显示
        if (!axios.isCancel(error)) {
            message.error(errMessage)
        }

        return Promise.reject(error)
    }
)

/**
 * 通用请求函数
 * @param {Object} config Axios配置对象
 * @param {Object} options 自定义配置 { isShowSuccessMessage, isShowErrorMessage, ignoreCancelToken ... }
 */
const request = (config, options = {}) => {
    // 合并默认配置
    const requestOptions = {
        isShowSuccessMessage: false,
        isShowErrorMessage: true,
        ignoreCancelToken: false,
        ...options
    }

    return instance({
        ...config,
        requestOptions
    })
}

/**
 * 文件上传专用函数
 * 对应原项目 VAxios.uploadFile
 */
export const uploadFile = (url, params, config = {}) => {
    const formData = new FormData()
    const customFilename = params.name || 'file'

    // 放入文件
    if (params.file) {
        formData.append(customFilename, params.file, params.filename)
    }

    // 放入其他数据
    if (params.data) {
        Object.keys(params.data).forEach((key) => {
            const value = params.data[key]
            if (Array.isArray(value)) {
                value.forEach((item) => formData.append(`${key}[]`, item))
            } else {
                formData.append(key, value)
            }
        })
    }

    return instance.post(url, formData, {
        headers: {
            'Content-Type': ContentTypeEnum.FORM_DATA,
        },
        isUpload: true, // 标记，方便拦截器处理
        requestOptions: {
            ignoreCancelToken: true, // 上传通常不取消
            ...config.requestOptions
        },
        ...config
    })
}

export default request