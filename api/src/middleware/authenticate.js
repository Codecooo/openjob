import 'dotenv/config';
import jwt from 'jsonwebtoken';

export function authenticate(req, res, next) {
  const authorization = req.get('authorization');
  const [scheme, token] = authorization?.split(' ') ?? [];

  if (scheme !== 'Bearer' || !token) {
    const error = new Error('Authentication required');
    error.status = 401;
    return next(error);
  }

  try {
    const payload = jwt.verify(token, process.env.ACCESS_TOKEN_KEY);
    if (typeof payload !== 'object' || typeof payload.id !== 'string') {
      throw new Error('Invalid access token payload');
    }
    req.user = { id: payload.id };
    return next();
  } catch {
    const error = new Error('Invalid or expired access token');
    error.status = 401;
    return next(error);
  }
}
