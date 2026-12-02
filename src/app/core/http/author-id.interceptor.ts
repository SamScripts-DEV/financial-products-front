import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

const AUTHOR_ID_HEADER = 'authorId';

function isApiRequest(url: string): boolean {
  return url === environment.apiBaseUrl || url.startsWith(`${environment.apiBaseUrl}/`);
}

export const authorIdInterceptor: HttpInterceptorFn = (req, next) => {
  if (!isApiRequest(req.url)) {
    return next(req);
  }

  return next(req.clone({ setHeaders: { [AUTHOR_ID_HEADER]: environment.authorId } }));
};
