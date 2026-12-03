import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  CatalogoService,
  ItemCatalogo,
  PerfilAutor,
  RegistroLeituraUsuario,
  StatusLeitura,
} from '../../../services/catalogo';
import { Menu } from '../../shared/menu/menu';

export interface AutorAgrupado {
  nome: string;
  perfil: PerfilAutor;
  obras: ItemCatalogo[];
  universos: string[];
  midias: string[];
  mediaNotas: number;
}

@Component({
  selector: 'app-autores',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Menu],
  templateUrl: './autores.html',
  styleUrl: './autores.css',
})
export class Autores implements OnInit {
  filtroUniverso: string = 'Todos';
  autorSelecionadoNome: string | null = null;

  modalEditarAutorAberto: boolean = false;
  formPerfilAutor: PerfilAutor = {
    nome: '',
    biografia: '',
    nacionalidade: '',
    fotoUrl: '',
    siteOficial: '',
  };

  statusLeituraOpcoes: StatusLeitura[] = ['Quero Ler', 'Lendo', 'Concluído'];

  constructor(
    public catalogoService: CatalogoService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const lista = this.autoresAgrupados;
    if (lista.length > 0) {
      this.autorSelecionadoNome = lista[0].nome;
    }
  }

  get isAdmin(): boolean {
    return this.catalogoService.isAdmin;
  }

  get universosDisponiveis(): string[] {
    return ['Todos', ...this.catalogoService.listarUniversos()];
  }

  get autoresAgrupados(): AutorAgrupado[] {
    const catalogo = this.catalogoService.listarCatalogo();
    const mapa = new Map<string, ItemCatalogo[]>();

    for (const item of catalogo) {
      const chave = item.autor.trim();
      if (!chave) continue;
      if (!mapa.has(chave)) {
        mapa.set(chave, []);
      }
      mapa.get(chave)!.push(item);
    }

    const resultado: AutorAgrupado[] = [];

    mapa.forEach((obras, nome) => {
      const obrasOrdenadas = [...obras].sort((a, b) => a.ordemCronologica - b.ordemCronologica);
      const universos = Array.from(new Set(obrasOrdenadas.map((o) => o.universo)));
      const midias = Array.from(new Set(obrasOrdenadas.map((o) => o.midia)));
      const somaNotas = obrasOrdenadas.reduce((acc, o) => acc + (o.notaComunidade || 5), 0);

      resultado.push({
        nome,
        perfil: this.catalogoService.obterPerfilAutor(nome),
        obras: obrasOrdenadas,
        universos,
        midias,
        mediaNotas: Number((somaNotas / obrasOrdenadas.length).toFixed(1)),
      });
    });

    return resultado
      .filter(
        (autor) => this.filtroUniverso === 'Todos' || autor.universos.includes(this.filtroUniverso),
      )
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }

  get autorAtivo(): AutorAgrupado | null {
    const lista = this.autoresAgrupados;
    if (lista.length === 0) return null;

    if (this.autorSelecionadoNome) {
      const encontrado = lista.find((a) => a.nome === this.autorSelecionadoNome);
      if (encontrado) return encontrado;
    }

    return lista[0];
  }

  selecionarAutor(nome: string): void {
    this.autorSelecionadoNome = nome;
  }

  obterIniciais(nome: string): string {
    const partes = nome.trim().split(/\s+/);
    if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
    return (partes[0][0] + partes[partes.length - 1][0]).toUpperCase();
  }

  abrirModalEditarAutor(autor: AutorAgrupado): void {
    if (!this.isAdmin) return;
    this.formPerfilAutor = { ...autor.perfil, nome: autor.nome };
    this.modalEditarAutorAberto = true;
  }

  salvarPerfilAutor(): void {
    if (!this.isAdmin) return;
    this.catalogoService.salvarPerfilAutor({
      nome: this.formPerfilAutor.nome,
      biografia: this.formPerfilAutor.biografia.trim(),
      nacionalidade: this.formPerfilAutor.nacionalidade.trim(),
      fotoUrl: this.formPerfilAutor.fotoUrl.trim(),
      siteOficial: this.formPerfilAutor.siteOficial?.trim() || '',
    });
    this.modalEditarAutorAberto = false;
  }

  obterRegistroLeitura(itemId: number): RegistroLeituraUsuario | undefined {
    return this.catalogoService.obterStatusNaMinhaLista(itemId);
  }

  marcarStatusLeitura(itemId: number, status: StatusLeitura, event: Event): void {
    event.stopPropagation();
    const atual = this.obterRegistroLeitura(itemId);
    if (atual?.status === status) {
      this.catalogoService.removerDaMinhaLista(itemId);
    } else {
      this.catalogoService.definirStatusLeitura(itemId, status);
    }
  }

  abrirObraNoCatalogo(item: ItemCatalogo): void {
    this.router.navigate(['/catalogo'], {
      queryParams: { universo: item.universo, obraId: item.id },
    });
  }

  tratarErroImagem(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
