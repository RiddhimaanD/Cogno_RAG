import type { NextFunction, Request, Response } from "express";
export class AppError extends Error {
    status: number;
    constructor(message: string, status = 500) {
        super(message);
        this.name = "AppError";
        this.status = status;
    }
}
export function errorHandler(err: unknown, _req: Request, res: Response, _next: NextFunction) {
    const isAppError = err instanceof AppError;
    const status = isAppError ? err.status : 500;
    const message = err instanceof Error ? err.message : "Unexpected server error";
    if (!isAppError) {
        console.error("[unhandled error]", err);
    }
    res.status(status).json({ error: message });
}
export function asyncHandler<T extends (...args: any[]) => Promise<any>>(fn: T) {
    return (req: Request, res: Response, next: NextFunction) => {
        Promise.resolve(fn(req, res, next)).catch(next);
    };
}
