import { Request, Response, NextFunction } from 'express';
import { ForbiddenError } from '../utils/errors.js';
import { env } from '../config/env.js';
import { isAllowedOrigin } from '../config/cors.js';

const SAFE_METHODS = ['GET', 'HEAD', 'OPTIONS'];

export const csrfProtection = (req: Request, _res: Response, next: NextFunction): void => {
  // Safe read-only HTTP methods do not require CSRF header check
  if (SAFE_METHODS.includes(req.method)) {
    return next();
  }

  // Exempt during automated tests if configured
  if (env.NODE_ENV === 'test' && req.headers['x-bypass-csrf'] === 'true') {
    return next();
  }

  // 1. Mandatory Custom Header Check
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith !== 'tutorhub') {
    return next(
      new ForbiddenError(
        'Invalid or missing CSRF security header (X-Requested-With: tutorhub required)',
        'CSRF_HEADER_MISSING'
      )
    );
  }

  // 2. Origin / Referer validation in production (skip for native mobile / Bearer token clients)
  const isMobileOrBearer =
    req.headers['x-client-type'] === 'mobile' ||
    req.headers.authorization?.startsWith('Bearer ');

  if (env.NODE_ENV === 'production' && !isMobileOrBearer) {
    let sourceOrigin = req.headers.origin;
    if (!sourceOrigin && req.headers.referer) {
      try {
        sourceOrigin = new URL(req.headers.referer).origin;
      } catch {
        return next(new ForbiddenError('Invalid Referer header', 'CSRF_ORIGIN_INVALID'));
      }
    }

    if (!sourceOrigin || !isAllowedOrigin(sourceOrigin)) {
      return next(
        new ForbiddenError('Cross-origin request rejected', 'CSRF_ORIGIN_INVALID')
      );
    }
  }

  next();
};
