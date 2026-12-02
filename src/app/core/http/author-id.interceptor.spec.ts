import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { environment } from '../../../environments/environment';
import { authorIdInterceptor } from './author-id.interceptor';

describe('authorIdInterceptor', () => {
  let http: HttpClient;
  let httpMock: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authorIdInterceptor])),
        provideHttpClientTesting(),
      ],
    });
    http = TestBed.inject(HttpClient);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => httpMock.verify());

  it('should add the authorId header to api requests', () => {
    http.get('/bp/products').subscribe();

    const request = httpMock.expectOne('/bp/products');

    expect(request.request.headers.get('authorId')).toBe(environment.authorId);
    request.flush([]);
  });

  it.each(['https://example.com/logo.png', '/bpx/products'])(
    'should not add the authorId header to %s',
    (url) => {
      http.get(url).subscribe();

      const request = httpMock.expectOne(url);

      expect(request.request.headers.has('authorId')).toBe(false);
      request.flush(null);
    },
  );
});
