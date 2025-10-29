export interface UserCreate {
  email: string;
  name: string;
  username: string;
  password: string;
  countryCode: string;
}

export interface PartialUserUpdate extends Partial<UserCreate> {}