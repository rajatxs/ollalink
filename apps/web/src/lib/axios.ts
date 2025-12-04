import Axios from 'axios';
import config from './config';
import type { AxiosRequestConfig } from 'axios';

/** Creates an axios instance */
export function axios(token: string = '') {
    const axiosConfig: AxiosRequestConfig = {
        baseURL: config.serverUrl,
        responseType: 'json',
        timeout: 10000,
    };

    if (token.length > 0) {
        axiosConfig.headers = {
            Authorization: `Bearer ${token}`,
        };
    }

    return Axios.create(axiosConfig);
}
