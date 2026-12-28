import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CatalogueService, Product } from './catalogue.service';
import { STORE_CONFIG } from './store-config';

@Component({
  selector: 'app-root',
  imports: [FormsModule],
  templateUrl: './storefront.component.html',
  styleUrl: './app.component.scss'
})
export class AppComponent implements OnInit {
  products: Product[] = [];
  searchTerm = '';
  activeCategory = 'All';
  cart: { product: Product; quantity: number }[] = [];
  cartOpen = false;
  sourceMessage = '';
  customerName = '';
  customerPhone = '';
  deliveryAddress = '';
  customerNotes = '';
  orderError = '';

  readonly heroImage = 'https://images.unsplash.com/photo-1603006905003-be475563bc59?auto=format&fit=crop&w=1500&q=85';
  readonly config = STORE_CONFIG;

  constructor(
    private readonly catalogue: CatalogueService,
    @Inject(PLATFORM_ID) private readonly platformId: object
  ) {}

  ngOnInit(): void {
    if (!isPlatformBrowser(this.platformId)) return;

    this.restoreCart();
    this.catalogue.loadProducts().subscribe((result) => {
      this.products = result.products;
      this.sourceMessage = result.message;
    });
  }

  get categories(): string[] {
    return ['All', ...new Set(this.products.map((product) => product.category))];
  }

  get filteredProducts(): Product[] {
    const query = this.searchTerm.trim().toLowerCase();
    return this.products.filter((product) => {
      const matchesCategory = this.activeCategory === 'All' || product.category === this.activeCategory;
      const matchesSearch = !query || `${product.name} ${product.description} ${product.scent}`.toLowerCase().includes(query);
      return matchesCategory && matchesSearch;
    });
  }

  get cartCount(): number {
    return this.cart.reduce((count, line) => count + line.quantity, 0);
  }

  get cartTotal(): number {
    return this.cart.reduce((total, line) => total + line.product.price * line.quantity, 0);
  }

  get formattedCartTotal(): string {
    return this.formatPrice(this.cartTotal, this.cart[0]?.product.currency ?? this.config.currency);
  }

  formatPrice(price: number, currency: string): string {
    try {
      return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency,
        maximumFractionDigits: 2
      }).format(price);
    } catch {
      return `${currency} ${price.toFixed(2)}`;
    }
  }

  addToCart(product: Product): void {
    const line = this.cart.find((item) => item.product.sku === product.sku);
    if (line) line.quantity += 1;
    else this.cart.push({ product, quantity: 1 });
    this.persistCart();
    this.cartOpen = true;
  }

  changeQuantity(sku: string, amount: number): void {
    const line = this.cart.find((item) => item.product.sku === sku);
    if (!line) return;
    line.quantity += amount;
    if (line.quantity <= 0) this.removeFromCart(sku);
    else this.persistCart();
  }

  removeFromCart(sku: string): void {
    this.cart = this.cart.filter((line) => line.product.sku !== sku);
    this.persistCart();
  }

  submitOrder(): void {
    this.orderError = '';
    const number = this.config.whatsappNumber.replace(/\D/g, '');
    if (!number) {
      this.orderError = 'Add the business WhatsApp number in store-config.ts to place an order.';
      return;
    }

    const lines = this.cart.map(({ product, quantity }) =>
      `- ${product.name} x ${quantity} — ${this.formatPrice(product.price * quantity, product.currency)}`
    );
    const message = [
      'Hello, I would like to enquire about this order:',
      ...lines,
      `Estimated total: ${this.formattedCartTotal}`,
      '',
      `Name: ${this.customerName}`,
      `Contact: ${this.customerPhone}`,
      `Delivery address: ${this.deliveryAddress || 'To be confirmed'}`,
      `Notes: ${this.customerNotes || 'None'}`,
      '',
      'I understand availability and final order details are subject to confirmation.'
    ].join('\n');

    if (isPlatformBrowser(this.platformId)) {
      window.open(`https://wa.me/${number}?text=${encodeURIComponent(message)}`, '_blank', 'noopener,noreferrer');
    }
  }

  private restoreCart(): void {
    try {
      const saved = localStorage.getItem('storefront-cart');
      this.cart = saved ? JSON.parse(saved) : [];
    } catch {
      this.cart = [];
    }
  }

  private persistCart(): void {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.setItem('storefront-cart', JSON.stringify(this.cart));
    }
  }
}
