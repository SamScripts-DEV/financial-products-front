export interface ProductDto {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly logo: string;
  readonly date_release: string;
  readonly date_revision: string;
}

export interface MessageResponse {
  readonly message: string;
}

export interface DataResponse<T> {
  readonly data: T;
}

export interface MessageDataResponse<T> extends MessageResponse, DataResponse<T> {}
