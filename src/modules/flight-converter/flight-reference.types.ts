export interface IAirlineDto {
  iata: string;
  name: string;
  country?: string;
  logoUrl: string;
}

export interface IAirportDto {
  iata: string;
  name: string;
  city?: string;
  country?: string;
}
