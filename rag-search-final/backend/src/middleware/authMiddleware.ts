import type { NextFunction, Request, Response } from "express";
import { createClient } from "@supabase/supabase-js";
import { config } from "../config.js";
export const supabaseAdmin = createClient(config.supabase.url, config.supabase.serviceRoleKey, { auth: { autoRefreshToken: false, persistSession: false } });
export interface AuthedRequest extends Request {
    userId?: string;
    userEmail?: string;
}
export async function authMiddleware(req: AuthedRequest, res: Response, next: NextFunction) {
    const authHeader = req.headers.authorization;
    if (!authHeader?.startsWith("Bearer ")) {
        return res.status(401).json({ error: "Missing or malformed Authorization header" });
    }
    const token = authHeader.slice("Bearer ".length);
    const { data, error } = await supabaseAdmin.auth.getUser(token);
    if (error || !data.user) {
        return res.status(401).json({ error: "Invalid or expired session" });
    }
    req.userId = data.user.id;
    req.userEmail = data.user.email ?? undefined;
    next();
}
