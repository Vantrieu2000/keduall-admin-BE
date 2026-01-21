import {
  Injectable,
  NestInterceptor,
  ExecutionContext,
  CallHandler,
} from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

/**
 * Response interface for standardized API responses
 */
export interface Response<T> {
  data: T;
}

/**
 * Transform Interceptor
 * Transforms all successful responses to a standardized format
 * Wraps response data in a consistent structure
 */
@Injectable()
export class TransformInterceptor<T>
  implements NestInterceptor<T, Response<T>>
{
  intercept(
    context: ExecutionContext,
    next: CallHandler,
  ): Observable<Response<T>> {
    return next.handle().pipe(
      map((data) => {
        // If data is already in the expected format (e.g., paginated response), return as is
        if (data && typeof data === 'object' && 'data' in data && 'meta' in data) {
          return data;
        }
        
        // Otherwise, wrap in standard response format
        return { data };
      }),
    );
  }
}
