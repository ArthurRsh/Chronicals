import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { CatalogoService, ItemCatalogo } from '../../../services/catalogo';

@Component({
  selector: 'app-menu',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './menu.html',
})
export class Menu {
  termoBuscaGlobal: string = '';

  constructor(
    public catalogoService: CatalogoService,
    private router: Router,
  ) {}

  get isAdmin(): boolean {
    return this.catalogoService.isAdmin;
  }

  alternarModoAdmin(): void {
    this.catalogoService.isAdmin = !this.catalogoService.isAdmin;
  }

  get resultadosBuscaGlobal(): ItemCatalogo[] {
    return this.catalogoService.buscarGlobal(this.termoBuscaGlobal);
  }

  limparBusca(): void {
    this.termoBuscaGlobal = '';
  }

  irParaObraNoCatalogo(item: ItemCatalogo): void {
    this.termoBuscaGlobal = '';
    this.router.navigate(['/catalogo'], {
      queryParams: { universo: item.universo, obraId: item.id },
    });
  }

  tratarErroImagem(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
