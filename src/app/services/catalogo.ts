import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';

export interface LojaParceira {
  nome: string;
  formato: 'Físico' | 'Digital / E-book';
  precoEstimado: string;
  url: string;
}

export interface ComentarioItem {
  usuario: string;
  texto: string;
  nota: number;
  data: string;
}

export interface ItemCatalogo {
  id: number;
  titulo: string;
  autor: string;
  universo: string;
  ordemCronologica: number;
  marcoTemporal: string;
  midia: 'Mangá' | 'Light Novel' | 'Livro';
  categoriaArco: 'História Principal' | 'Spin-off' | 'Arco Dividido' | 'Prequel';
  notaComunidade: number;
  minhaNota: number;
  sinopseCurta: string;
  capaUrl: string;
  corCapa: string;
  lojas: LojaParceira[];
  comentarios: ComentarioItem[];
}

export type StatusLeitura = 'Quero Ler' | 'Lendo' | 'Concluído';

export interface RegistroLeituraUsuario {
  itemId: number;
  status: StatusLeitura;
  progressoAtual: string;
  atualizadoEm: string;
}

@Injectable({
  providedIn: 'root'
})
export class CatalogoService {
  private readonly STORAGE_KEY = 'chronicals_catalogo_v3';
  private readonly UNIVERSOS_KEY = 'chronicals_universos_v1';
  private readonly LISTA_USUARIO_KEY = 'chronicals_minha_lista_v1';
  private isBrowser: boolean;

  public isAdmin: boolean = true;

  private itens: ItemCatalogo[] = [];
  private universos: string[] = [];
  private minhaLista: RegistroLeituraUsuario[] = [];

  constructor(@Inject(PLATFORM_ID) platformId: Object) {
    this.isBrowser = isPlatformBrowser(platformId);
    this.carregarDoStorage();
  }

  private carregarDoStorage(): void {
    if (this.isBrowser && typeof window !== 'undefined' && window.localStorage) {
      const salvoItens = window.localStorage.getItem(this.STORAGE_KEY);
      this.itens = salvoItens ? JSON.parse(salvoItens) : [];

      const salvoUniversos = window.localStorage.getItem(this.UNIVERSOS_KEY);
      this.universos = salvoUniversos ? JSON.parse(salvoUniversos) : [];

      const salvoLista = window.localStorage.getItem(this.LISTA_USUARIO_KEY);
      this.minhaLista = salvoLista ? JSON.parse(salvoLista) : [];
      return;
    }

    this.itens = [];
    this.universos = [];
    this.minhaLista = [];
  }

  salvarNoStorage(): void {
    if (this.isBrowser && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.itens));
      window.localStorage.setItem(this.UNIVERSOS_KEY, JSON.stringify(this.universos));
      window.localStorage.setItem(this.LISTA_USUARIO_KEY, JSON.stringify(this.minhaLista));
    }
  }

  // ================= CRUD DE UNIVERSOS (EXCLUSIVO ADMIN) =================

  listarUniversos(): string[] {
    return this.universos;
  }

  adicionarUniverso(nome: string): string {
    if (!this.isAdmin) throw new Error('Apenas administradores podem criar universos.');
    const limpo = nome.trim();
    if (!limpo) return '';

    const existente = this.universos.find(u => u.toLowerCase() === limpo.toLowerCase());
    if (existente) return existente;

    this.universos.push(limpo);
    this.salvarNoStorage();
    return limpo;
  }

  editarUniverso(nomeAntigo: string, nomeNovo: string): string {
    if (!this.isAdmin) throw new Error('Apenas administradores podem editar universos.');
    const novoLimpo = nomeNovo.trim();
    if (!novoLimpo) return nomeAntigo;

    const index = this.universos.findIndex(u => u === nomeAntigo);
    if (index !== -1) {
      this.universos[index] = novoLimpo;
    }

    this.itens.forEach(item => {
      if (item.universo === nomeAntigo) {
        item.universo = novoLimpo;
      }
    });

    this.salvarNoStorage();
    return novoLimpo;
  }

  excluirUniverso(nome: string, excluirItensVinculados: boolean = true): void {
    if (!this.isAdmin) throw new Error('Apenas administradores podem excluir universos.');

    this.universos = this.universos.filter(u => u !== nome);

    if (excluirItensVinculados) {
      const idsRemovidos = this.itens.filter(i => i.universo === nome).map(i => i.id);
      this.itens = this.itens.filter(item => item.universo !== nome);
      this.minhaLista = this.minhaLista.filter(reg => !idsRemovidos.includes(reg.itemId));
    }

    this.salvarNoStorage();
  }

  // ================= CRUD DE CATÁLOGO (EXCLUSIVO ADMIN) =================

  listarCatalogo(): ItemCatalogo[] {
    return this.itens;
  }

  adicionarAoCatalogo(novo: Omit<ItemCatalogo, 'id' | 'notaComunidade' | 'minhaNota' | 'comentarios'>): ItemCatalogo {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem adicionar itens ao catálogo.');
    }

    const universoFinal = this.adicionarUniverso(novo.universo);

    const novoId = this.itens.length > 0 ? Math.max(...this.itens.map(i => i.id)) + 1 : 1;
    const itemCompleto: ItemCatalogo = {
      ...novo,
      universo: universoFinal,
      id: novoId,
      notaComunidade: 5.0,
      minhaNota: 0,
      comentarios: []
    };
    this.itens.push(itemCompleto);
    this.salvarNoStorage();
    return itemCompleto;
  }

  editarItemCatalogo(
    id: number,
    dadosAtualizados: Omit<ItemCatalogo, 'id' | 'notaComunidade' | 'minhaNota' | 'comentarios'>
  ): ItemCatalogo | null {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem editar itens do catálogo.');
    }

    const index = this.itens.findIndex(i => i.id === id);
    if (index === -1) return null;

    const universoFinal = this.adicionarUniverso(dadosAtualizados.universo);

    this.itens[index] = {
      ...this.itens[index],
      ...dadosAtualizados,
      universo: universoFinal
    };

    this.salvarNoStorage();
    return this.itens[index];
  }

  excluirItemCatalogo(id: number): void {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem excluir itens do catálogo.');
    }

    const index = this.itens.findIndex(i => i.id === id);
    if (index !== -1) {
      this.itens.splice(index, 1);
      this.minhaLista = this.minhaLista.filter(reg => reg.itemId !== id);
      this.salvarNoStorage();
    }
  }

  adicionarLojaAoItem(itemId: number, loja: LojaParceira): void {
    if (!this.isAdmin) return;
    const item = this.itens.find(i => i.id === itemId);
    if (item) {
      item.lojas.push(loja);
      this.salvarNoStorage();
    }
  }

  removerLojaDoItem(itemId: number, indexLoja: number): void {
    if (!this.isAdmin) return;
    const item = this.itens.find(i => i.id === itemId);
    if (item) {
      item.lojas.splice(indexLoja, 1);
      this.salvarNoStorage();
    }
  }

  // ================= LISTA PESSOAL DO LEITOR (QUALQUER USUÁRIO) =================

  listarMinhaLista(): RegistroLeituraUsuario[] {
    return this.minhaLista;
  }

  obterStatusNaMinhaLista(itemId: number): RegistroLeituraUsuario | undefined {
    return this.minhaLista.find(reg => reg.itemId === itemId);
  }

  definirStatusLeitura(itemId: number, status: StatusLeitura, progressoAtual?: string): void {
    const existente = this.minhaLista.find(reg => reg.itemId === itemId);
    const agora = new Date().toLocaleDateString('pt-BR');

    if (existente) {
      existente.status = status;
      if (progressoAtual !== undefined) {
        existente.progressoAtual = progressoAtual;
      }
      existente.atualizadoEm = agora;
    } else {
      this.minhaLista.push({
        itemId,
        status,
        progressoAtual: progressoAtual || '',
        atualizadoEm: agora
      });
    }

    this.salvarNoStorage();
  }

  atualizarProgressoLeitura(itemId: number, progressoAtual: string): void {
    const existente = this.minhaLista.find(reg => reg.itemId === itemId);
    if (existente) {
      existente.progressoAtual = progressoAtual;
      existente.atualizadoEm = new Date().toLocaleDateString('pt-BR');
      this.salvarNoStorage();
    }
  }

  removerDaMinhaLista(itemId: number): void {
    this.minhaLista = this.minhaLista.filter(reg => reg.itemId !== itemId);
    this.salvarNoStorage();
  }
}