import { Ollama } from 'ollama';
import config from './config.js';

export default new Ollama({
    host: config.ollamaServerUrl,
    headers: {
        Authorization: `Bearer ${config.ollamaServerApiKey}`,
    },
});
