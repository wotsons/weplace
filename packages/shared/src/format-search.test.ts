import { describe, expect, it } from 'vitest';
import { brDateToIso, formatDate, formatPrice, reaisToCents } from './format';
import { readSearch, toListingsQuery } from './search';

describe('formatação', () => {
  it('formata preço em reais e data sem depender do fuso', () => {
    expect(formatPrice(120_050).replace(/\s/g, ' ')).toBe('R$ 1.200,50');
    expect(formatDate('2027-02-01')).toBe('01/02/2027');
  });

  it('converte reais digitados em centavos', () => {
    expect(reaisToCents('1.200,50')).toBe(120_050);
    expect(reaisToCents('800')).toBe(80_000);
    expect(reaisToCents('')).toBeUndefined();
    expect(reaisToCents('-5')).toBeUndefined();
    expect(reaisToCents('abc')).toBeUndefined();
  });

  it('converte data digitada no formato brasileiro e recusa datas impossíveis', () => {
    expect(brDateToIso('01/02/2027')).toBe('2027-02-01');
    expect(brDateToIso(' 29/02/2028 ')).toBe('2028-02-29');
    expect(brDateToIso('29/02/2027')).toBeUndefined();
    expect(brDateToIso('31/04/2027')).toBeUndefined();
    expect(brDateToIso('2027-02-01')).toBeUndefined();
  });
});

describe('busca', () => {
  it('monta a query da API só com filtros válidos', () => {
    const search = readSearch({ city: ' São Paulo ', maxPrice: '1.500', lat: '-23.5', lng: '-46.6', radiusKm: '3' });
    const query = new URLSearchParams(toListingsQuery(search, 2));
    expect(Object.fromEntries(query)).toEqual({
      page: '2',
      city: 'São Paulo',
      maxPriceCents: '150000',
      lat: '-23.5',
      lng: '-46.6',
      radiusKm: '3',
    });
  });

  it('ignora coordenada pela metade, raio inválido e cidade curta', () => {
    const query = toListingsQuery(readSearch({ city: 'S', lat: '-23.5', radiusKm: '999' }));
    expect(query).toBe('page=1');
  });
});
