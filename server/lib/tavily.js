import { tavily } from '@tavily/core';
import config from './config.js';

export default tavily({
    apiKey: config.tavilyApiKey,
});
