import { Ollama } from 'ollama';
import config from './config.js';

export default new Ollama({
    host: config.ollamaServerUrl,
});
