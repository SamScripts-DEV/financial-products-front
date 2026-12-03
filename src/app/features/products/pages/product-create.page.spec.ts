import { ComponentFixture, TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { provideRouter, Router } from '@angular/router';
import { Observable, of } from 'rxjs';
import { ProductForm } from '../components/product-form/product-form';
import { Product } from '../domain/product.model';
import { ProductsFacade } from '../state/products.facade';
import { PRODUCTS_URL } from '../product-urls';
import { ProductCreatePage } from './product-create.page';

const PRODUCT: Product = {
  id: 'trj-crd',
  name: 'Tarjeta Crédito',
  description: 'Tarjeta de consumo bajo la modalidad de crédito',
  logo: 'https://example.com/logo.png',
  dateRelease: '2099-01-15',
  dateRevision: '2100-01-15',
};

interface FakeProductsFacade {
  readonly create: jest.Mock<Promise<boolean>, [Product]>;
  readonly verifyId: jest.Mock<Observable<boolean>, [string]>;
}

describe('ProductCreatePage', () => {
  let facade: FakeProductsFacade;
  let navigateByUrl: jest.SpyInstance;
  let fixture: ComponentFixture<ProductCreatePage>;

  beforeEach(async () => {
    facade = {
      create: jest.fn(),
      verifyId: jest.fn<Observable<boolean>, [string]>(() => of(false)),
    };
    TestBed.configureTestingModule({
      providers: [provideRouter([]), { provide: ProductsFacade, useValue: facade }],
    });
    navigateByUrl = jest.spyOn(TestBed.inject(Router), 'navigateByUrl').mockResolvedValue(true);
    fixture = TestBed.createComponent(ProductCreatePage);
    await fixture.whenStable();
  });

  function productForm(): ProductForm {
    return fixture.debugElement.query(By.directive(ProductForm)).componentInstance as ProductForm;
  }

  async function submit(product: Product): Promise<void> {
    productForm().submitted.emit(product);
    await fixture.whenStable();
  }

  it('should render the registration form wired to the facade verifier', () => {
    const heading = (fixture.nativeElement as HTMLElement).querySelector('h1');

    expect(heading?.textContent).toBe('Formulario de Registro');
    expect(productForm().idVerifier()).toBe(facade.verifyId);
    expect(productForm().busy()).toBe(false);
  });

  it('should link back to the product list', () => {
    const link = (fixture.nativeElement as HTMLElement).querySelector('a.back-link');

    expect(link?.getAttribute('href')).toBe(PRODUCTS_URL);
    expect(link?.textContent?.trim()).toBe('Volver al listado');
  });

  it('should create the product and go back to the list', async () => {
    facade.create.mockResolvedValue(true);

    await submit(PRODUCT);

    expect(facade.create).toHaveBeenCalledWith(PRODUCT);
    expect(navigateByUrl).toHaveBeenCalledWith(PRODUCTS_URL);
  });

  it('should stay on the form and unlock it when the creation fails', async () => {
    facade.create.mockResolvedValue(false);

    await submit(PRODUCT);

    expect(navigateByUrl).not.toHaveBeenCalled();
    expect(productForm().busy()).toBe(false);
  });

  it('should lock the form while the creation is in progress', async () => {
    let finishCreation: (created: boolean) => void = () => undefined;
    facade.create.mockReturnValue(new Promise((resolve) => (finishCreation = resolve)));

    await submit(PRODUCT);

    expect(productForm().busy()).toBe(true);

    finishCreation(true);
    await fixture.whenStable();

    expect(navigateByUrl).toHaveBeenCalledWith(PRODUCTS_URL);
  });
});
