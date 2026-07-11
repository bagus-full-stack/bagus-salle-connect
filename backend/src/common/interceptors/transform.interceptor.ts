import { Injectable, NestInterceptor, ExecutionContext, CallHandler, StreamableFile } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface Response<T> {
  success: boolean;
  data: T;
  timestamp: string;
}

@Injectable()
export class TransformInterceptor<T> implements NestInterceptor<T, Response<T> | any> {
  intercept(context: ExecutionContext, next: CallHandler): Observable<Response<T> | any> {
    return next.handle().pipe(
      map(data => {
        // Ne pas wrapper les streams ou les fichiers
        if (data instanceof StreamableFile || (data && data.pipe && typeof data.pipe === 'function')) {
          return data;
        }
        
        return {
          success: true,
          data,
          timestamp: new Date().toISOString(),
        };
      }),
    );
  }
}
