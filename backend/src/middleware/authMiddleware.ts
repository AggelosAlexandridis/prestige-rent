import jwt from 'jsonwebtoken';
import {NextFunction, Request, Response} from 'express';

export interface AuthRequest extends Request {
    user?: any;
}

export const authMiddleware = async (
    req: AuthRequest,
    res: Response,
    next: NextFunction
) => {
    const authHeader = req.headers.authorization;

    if (!authHeader?.startsWith('Bearer ')) {
        return res.status(401).json({ message: 'Unauthorized' });
    }

    const token = authHeader.split(' ')[1];

    try {
        const payload = jwt.verify(token, process.env.JWT_SECRET!) as any;

        // 🔑 fetch user from DB
        const user = await User.findById(payload.userId);

        if (!user) {
            return res.status(401).json({ message: 'User not found' });
        }

        // 🔥 attach user to request
        req.user = user;

        next();
    } catch {
        return res.status(401).json({ message: 'Invalid token' });
    }
};
