import { HttpClient, HttpRequest, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom, throwError } from 'rxjs';
import { ERROR_MESSAGES } from '../errors/http-error.mapper';
import { httpErrorInterceptor } from './http-error.interceptor';

describe('httpErrorInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([httpErrorInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should propagate an AppError when the server responds with an error', async () => {
    const response = firstValueFrom(http.get('/bp/products'));

    httpMock.expectOne('/bp/products').flush(null, { status: 404, statusText: 'Not Found' });

    await expect(response).rejects.toEqual({
      kind: 'notFound',
      status: 404,
      message: ERROR_MESSAGES.notFound,
    });
  });

  it('should propagate a network AppError when the connection fails', async () => {
    const response = firstValueFrom(http.get('/bp/products'));

    httpMock.expectOne('/bp/products').error(new ProgressEvent('error'));

    await expect(response).rejects.toMatchObject({ kind: 'network', status: 0 });
  });

  it('should rethrow non http errors untouched', async () => {
    const original = new Error('boom');
    const request = new HttpRequest('GET', '/bp/products');

    const result = firstValueFrom(httpErrorInterceptor(request, () => throwError(() => original)));

    await expect(result).rejects.toBe(original);
  });
});
