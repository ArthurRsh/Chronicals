import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CatalogoService, ItemCatalogo, NoticiaEditorial } from '../../../services/catalogo';
import { Menu } from '../../shared/menu/menu';

@Component({
  selector: 'app-pagina-inicial',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Menu],
  templateUrl: 'pagina-inicial.html',
  styleUrl: 'pagina-inicial.css',
})
export class PaginaInicial implements OnInit {
  @ViewChild('carrosselObras') carrosselObras?: ElementRef<HTMLDivElement>;

  indiceNoticiaAtiva: number = 0;

  modalNoticiaAberto: boolean = false;
  noticiaEditandoId: number | null = null;

  formNoticia = {
    tag: 'Notícias • Mangá & Livros',
    titulo: '',
    resumo: '',
    imagemUrl: '',
    universoRelacionado: '',
  };

  constructor(
    public catalogoService: CatalogoService,
    private router: Router,
  ) {}

  ngOnInit(): void {}

  get isAdmin(): boolean {
    return this.catalogoService.isAdmin;
  }

  irParaObraNoCatalogo(item: ItemCatalogo): void {
    this.router.navigate(['/catalogo'], {
      queryParams: { universo: item.universo, obraId: item.id },
    });
  }

  get noticias(): NoticiaEditorial[] {
    return this.catalogoService.listarNoticias();
  }

  get noticiaAtual(): NoticiaEditorial | null {
    if (this.noticias.length === 0) return null;
    if (this.indiceNoticiaAtiva >= this.noticias.length) {
      this.indiceNoticiaAtiva = 0;
    }
    return this.noticias[this.indiceNoticiaAtiva];
  }

  proximaNoticia(): void {
    if (this.noticias.length === 0) return;
    this.indiceNoticiaAtiva = (this.indiceNoticiaAtiva + 1) % this.noticias.length;
  }

  noticiaAnterior(): void {
    if (this.noticias.length === 0) return;
    this.indiceNoticiaAtiva =
      (this.indiceNoticiaAtiva - 1 + this.noticias.length) % this.noticias.length;
  }

  selecionarNoticia(index: number): void {
    this.indiceNoticiaAtiva = index;
  }

  abrirModalNoticia(): void {
    if (!this.isAdmin) return;
    this.noticiaEditandoId = null;
    this.formNoticia = {
      tag: 'Notícias • Mangá & Livros',
      titulo: '',
      resumo: '',
      imagemUrl: '',
      universoRelacionado: '',
    };
    this.modalNoticiaAberto = true;
  }

  abrirModalEditarNoticia(): void {
    if (!this.isAdmin || !this.noticiaAtual) return;
    this.noticiaEditandoId = this.noticiaAtual.id;
    this.formNoticia = {
      tag: this.noticiaAtual.tag,
      titulo: this.noticiaAtual.titulo,
      resumo: this.noticiaAtual.resumo,
      imagemUrl: this.noticiaAtual.imagemUrl,
      universoRelacionado: this.noticiaAtual.universoRelacionado || '',
    };
    this.modalNoticiaAberto = true;
  }

  salvarNoticia(): void {
    if (!this.isAdmin || !this.formNoticia.titulo.trim()) return;

    const dados = {
      tag: this.formNoticia.tag.trim() || 'Notícias',
      titulo: this.formNoticia.titulo.trim(),
      resumo:
        this.formNoticia.resumo.trim() ||
        'Confira os detalhes e a ordem de leitura no catálogo do Chronicals.',
      imagemUrl: this.formNoticia.imagemUrl.trim(),
      universoRelacionado: this.formNoticia.universoRelacionado.trim(),
    };

    if (this.noticiaEditandoId !== null) {
      this.catalogoService.editarNoticia(this.noticiaEditandoId, dados);
    } else {
      this.catalogoService.adicionarNoticia(dados);
      this.indiceNoticiaAtiva = 0;
    }

    this.noticiaEditandoId = null;
    this.modalNoticiaAberto = false;
  }

  excluirNoticiaAtual(): void {
    if (!this.isAdmin || !this.noticiaAtual) return;
    this.catalogoService.excluirNoticia(this.noticiaAtual.id);
    this.indiceNoticiaAtiva = 0;
  }

  get obrasDestaque(): ItemCatalogo[] {
    return this.catalogoService.listarCatalogo();
  }

  rolarCarrossel(direcao: 'esquerda' | 'direita'): void {
    const el = this.carrosselObras?.nativeElement;
    if (!el) return;
    const deslocamento = direcao === 'direita' ? 520 : -520;
    el.scrollBy({ left: deslocamento, behavior: 'smooth' });
  }

  tratarErroImagem(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
