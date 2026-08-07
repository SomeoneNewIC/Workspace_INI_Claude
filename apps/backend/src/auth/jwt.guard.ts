import { Injectable, CanActivate, ExecutionContext, UnauthorizedException } from '@nestjs/common';
import * as jwt from 'jsonwebtoken';

@Injectable()
export class JwtGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers.authorization;

    if (!authHeader) {
      // Development mode: create mock user if no token
      if (process.env.NODE_ENV === 'development') {
        request.user = { id: 'dev-user-123' };
        return true;
      }
      throw new UnauthorizedException('Missing authorization header');
    }

    const token = authHeader.replace('Bearer ', '');

    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'test-secret');
      request.user = decoded;
      return true;
    } catch {
      // Development mode: accept test token
      if (process.env.NODE_ENV === 'development' && token === 'test-token') {
        request.user = { id: 'dev-user-123' };
        return true;
      }
      throw new UnauthorizedException('Invalid token');
    }
  }
}
