export interface CountryCreate { 
  name: string; 
  code: string 
};

export interface PartialCountryUpdate extends Partial<CountryCreate> {}