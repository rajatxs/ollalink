import httpService from '../services/http/http.service.js';

/** Starts the server */
async function run() {
    try {
        await httpService.start();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

/** Stops the server */
async function terminate() {
    try {
        await httpService.stop();
    } catch (error) {
        console.error(error);
        process.exit(1);
    }
}

process.on('SIGINT', terminate);
process.on('SIGTERM', terminate);

run();
