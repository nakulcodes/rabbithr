import { Request } from 'express';

export const getDeviceInfo = (req: Request): string => {
    const userAgent = req.headers['user-agent'] || '';
    const acceptLanguage = req.headers['accept-language'] || '';
    const acceptEncoding = req.headers['accept-encoding'] || '';
    const forwardFor = req.headers['x-forwarded-for'] || '';
    const remoteAddress = req.socket.remoteAddress || '';
    const ip = req.ip || req.headers['x-forwarded-for'] || req.headers['x-real-ip'] || '';
    const host = req.headers['host'] || '';
    const browser = req.headers['sec-ch-ua'] || '';     

    return JSON.stringify({
        userAgent,
        acceptLanguage,
        acceptEncoding,
        ip,
        forwardFor,
        remoteAddress,
        host,
        browser,
    });
};