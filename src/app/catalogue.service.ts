import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import Papa from 'papaparse';
import { catchError, map, Observable, of } from 'rxjs';
import { STORE_CONFIG } from './store-config';

export interface Product {
  sku: string;
  name: string;
  category: string;
  description: string;
  price: number;
  currency: string;
  imageUrl: string;
  imageAlt: string;
  availability: string;
  featured: boolean;
  scent: string;
  size: string;
}

export interface CatalogueResult {
  products: Product[];
  message: string;
}

@Injectable({ providedIn: 'root' })
export class CatalogueService {
  private readonly http = inject(HttpClient);

  loadProducts(): Observable<CatalogueResult> {
    const configuredUrl = STORE_CONFIG.googleSheetsCsvUrl.trim();
    if (!configuredUrl) {
      return of({
        products: [],
        message: 'The product catalogue is not connected. Configure the published Google Sheets URL to display products.'
      });
    }

    const sourceUrl = this.toCsvUrl(configuredUrl);
    return this.http.get(sourceUrl, { responseType: 'text' }).pipe(
      map((csv) => {
        const products = this.parseProducts(csv);
        if (!products.length) {
          return {
            products: [],
            message: 'The catalogue feed has no valid active products. Check that the published sheet has active rows with valid INR prices.'
          };
        }
        return { products, message: '' };
      }),
      catchError(() => of({
        products: [],
        message: 'The Google Sheets catalogue could not be loaded. Check the published URL and sheet access.'
      }))
    );
  }

  private toCsvUrl(url: string): string {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.pathname.endsWith('/pubhtml')) {
        parsedUrl.pathname = parsedUrl.pathname.replace(/\/pubhtml$/, '/pub');
        parsedUrl.searchParams.set('output', 'csv');
      } else if (parsedUrl.pathname.endsWith('/pub')) {
        parsedUrl.searchParams.set('output', 'csv');
      }
      return parsedUrl.toString();
    } catch {
      return url;
    }
  }

  private parseProducts(csv: string): Product[] {
    const rows = Papa.parse<Record<string, string>>(csv, {
      header: true,
      skipEmptyLines: true,
      transformHeader: (header) => header.trim().toLowerCase()
    }).data;

    return rows.flatMap((row) => {
      const price = Number(row['price']);
      const active = row['active']?.trim().toLowerCase() !== 'false';
      const currency = row['currency']?.trim().toUpperCase() || STORE_CONFIG.currency;
      const required = ['sku', 'name', 'category', 'description', 'imageurl'];
      if (!active || currency !== STORE_CONFIG.currency || required.some((field) => !row[field]?.trim()) || !Number.isFinite(price) || price <= 0) return [];

      return [{
        sku: row['sku'].trim(),
        name: row['name'].trim(),
        category: row['category'].trim(),
        description: row['description'].trim(),
        price,
        currency: STORE_CONFIG.currency,
        imageUrl: row['imageurl'].trim(),
        imageAlt: row['imagealt']?.trim() || row['name'].trim(),
        availability: row['availability']?.trim() || 'In stock',
        featured: row['featured']?.trim().toLowerCase() === 'true',
        scent: row['scent']?.trim() || 'Signature scent',
        size: row['size']?.trim() || 'Standard'
      }];
    });
  }
}