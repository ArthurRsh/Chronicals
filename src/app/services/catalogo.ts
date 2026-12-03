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

export interface PerfilAutor {
  nome: string;
  biografia: string;
  nacionalidade: string;
  fotoUrl: string;
  siteOficial?: string;
}

export interface NoticiaEditorial {
  id: number;
  tag: string;
  titulo: string;
  resumo: string;
  imagemUrl: string;
  universoRelacionado?: string;
  dataPublicacao: string;
}

export type StatusLeitura = 'Quero Ler' | 'Lendo' | 'Concluído';

export interface RegistroLeituraUsuario {
  itemId: number;
  status: StatusLeitura;
  progressoAtual: string;
  atualizadoEm: string;
}

@Injectable({
  providedIn: 'root',
})
export class CatalogoService {
  private readonly STORAGE_KEY = 'chronicals_catalogo_v3';
  private readonly UNIVERSOS_KEY = 'chronicals_universos_v1';
  private readonly LISTA_USUARIO_KEY = 'chronicals_minha_lista_v1';
  private readonly NOTICIAS_KEY = 'chronicals_noticias_v1';
  private readonly AUTORES_KEY = 'chronicals_autores_v1';
  private isBrowser: boolean;

  public isAdmin: boolean = true;

  private itens: ItemCatalogo[] = [];
  private universos: string[] = [];
  private minhaLista: RegistroLeituraUsuario[] = [];
  private noticias: NoticiaEditorial[] = [];
  private perfisAutores: PerfilAutor[] = [];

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

      const salvoAutores = window.localStorage.getItem(this.AUTORES_KEY);
      this.perfisAutores = salvoAutores ? JSON.parse(salvoAutores) : [];

      const salvoNoticias = window.localStorage.getItem(this.NOTICIAS_KEY);
      if (salvoNoticias) {
        this.noticias = JSON.parse(salvoNoticias);
      } else {
        this.noticias = this.obterNoticiasIniciais();
      }
      return;
    }

    this.itens = [];
    this.universos = [];
    this.minhaLista = [];
    this.perfisAutores = [];
    this.noticias = this.obterNoticiasIniciais();
  }

  private obterNoticiasIniciais(): NoticiaEditorial[] {
    return [
      {
        id: 1,
        tag: 'Destaque Editorial • Mangá',
        titulo: 'Steel Ball Run e a revolução da Parte 7 na cronologia de JoJo',
        resumo:
          'Entenda como a corrida de 1890 inaugura um novo universo independente na obra de Hirohiko Araki e por onde começar a ler.',
        imagemUrl: '',
        universoRelacionado: 'JoJo',
        dataPublicacao: 'Hoje',
      },
      {
        id: 2,
        tag: 'Mercado Editorial • Brasil',
        titulo: 'Edições Remix e de Colecionador ganham força nas livrarias brasileiras',
        resumo:
          'Séries clássicas como Bleach, Berserk e Vagabond recebem reimpressões em formato especial com acabamento aprimorado.',
        imagemUrl: '',
        universoRelacionado: 'Bleach',
        dataPublicacao: 'Esta semana',
      },
      {
        id: 3,
        tag: 'Guia de Leitura • Fantasia',
        titulo: 'Frieren e a Jornada para o Além: ordem dos volumes e spin-offs',
        resumo:
          'Acompanhe a cronologia completa da jornada após a derrota do Rei Demônio e os próximos lançamentos físicos.',
        imagemUrl: '',
        universoRelacionado: 'Frieren',
        dataPublicacao: 'Recente',
      },
    ];
  }

  salvarNoStorage(): void {
    if (this.isBrowser && typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(this.STORAGE_KEY, JSON.stringify(this.itens));
      window.localStorage.setItem(this.UNIVERSOS_KEY, JSON.stringify(this.universos));
      window.localStorage.setItem(this.LISTA_USUARIO_KEY, JSON.stringify(this.minhaLista));
      window.localStorage.setItem(this.NOTICIAS_KEY, JSON.stringify(this.noticias));
      window.localStorage.setItem(this.AUTORES_KEY, JSON.stringify(this.perfisAutores));
    }
  }

  private normalizarTexto(texto: string): string {
    return texto
      .trim()
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/\s+/g, ' ');
  }

  // ================= PERFIS DE AUTORES =================

  obterPerfilAutor(nome: string): PerfilAutor {
    const encontrado = this.perfisAutores.find(
      (a) => this.normalizarTexto(a.nome) === this.normalizarTexto(nome),
    );
    return (
      encontrado || {
        nome,
        biografia: '',
        nacionalidade: '',
        fotoUrl: '',
        siteOficial: '',
      }
    );
  }

  salvarPerfilAutor(perfil: PerfilAutor): void {
    if (!this.isAdmin) throw new Error('Apenas administradores podem editar perfis de autores.');
    const index = this.perfisAutores.findIndex(
      (a) => this.normalizarTexto(a.nome) === this.normalizarTexto(perfil.nome),
    );

    if (index !== -1) {
      this.perfisAutores[index] = { ...perfil };
    } else {
      this.perfisAutores.push({ ...perfil });
    }

    this.salvarNoStorage();
  }

  // ================= BUSCA GLOBAL =================

  buscarGlobal(termo: string): ItemCatalogo[] {
    const q = this.normalizarTexto(termo);
    if (!q) return [];

    return this.itens.filter(
      (item) =>
        this.normalizarTexto(item.titulo).includes(q) ||
        this.normalizarTexto(item.autor).includes(q) ||
        this.normalizarTexto(item.universo).includes(q) ||
        this.normalizarTexto(item.midia).includes(q),
    );
  }

  // ================= CRUD DE NOTÍCIAS (ADMIN) =================

  listarNoticias(): NoticiaEditorial[] {
    return this.noticias;
  }

  adicionarNoticia(nova: Omit<NoticiaEditorial, 'id' | 'dataPublicacao'>): NoticiaEditorial {
    if (!this.isAdmin) throw new Error('Apenas administradores podem publicar notícias.');
    const novoId = this.noticias.length > 0 ? Math.max(...this.noticias.map((n) => n.id)) + 1 : 1;
    const noticiaCompleta: NoticiaEditorial = {
      ...nova,
      id: novoId,
      dataPublicacao: new Date().toLocaleDateString('pt-BR'),
    };
    this.noticias.unshift(noticiaCompleta);
    this.salvarNoStorage();
    return noticiaCompleta;
  }

  excluirNoticia(id: number): void {
    if (!this.isAdmin) return;
    this.noticias = this.noticias.filter((n) => n.id !== id);
    this.salvarNoStorage();
  }

  // ================= VERIFICAÇÃO DE DUPLICIDADE =================

  obraJaExiste(titulo: string, universo: string, ignorarId?: number): boolean {
    const tituloNorm = this.normalizarTexto(titulo);
    const universoNorm = this.normalizarTexto(universo);

    return this.itens.some((item) => {
      if (ignorarId !== undefined && item.id === ignorarId) {
        return false;
      }
      return (
        this.normalizarTexto(item.titulo) === tituloNorm &&
        this.normalizarTexto(item.universo) === universoNorm
      );
    });
  }

  universoJaExiste(nome: string, ignorarNome?: string): boolean {
    const nomeNorm = this.normalizarTexto(nome);
    return this.universos.some((u) => {
      if (ignorarNome && this.normalizarTexto(u) === this.normalizarTexto(ignorarNome)) {
        return false;
      }
      return this.normalizarTexto(u) === nomeNorm;
    });
  }

  // ================= CRUD DE UNIVERSOS (EXCLUSIVO ADMIN) =================

  listarUniversos(): string[] {
    return this.universos;
  }

  adicionarUniverso(nome: string, bloquearSeExistir: boolean = false): string {
    if (!this.isAdmin) throw new Error('Apenas administradores podem criar universos.');
    const limpo = nome.trim();
    if (!limpo) return '';

    const existente = this.universos.find(
      (u) => this.normalizarTexto(u) === this.normalizarTexto(limpo),
    );

    if (existente) {
      if (bloquearSeExistir) {
        throw new Error(`O universo "${existente}" já está cadastrado.`);
      }
      return existente;
    }

    this.universos.push(limpo);
    this.salvarNoStorage();
    return limpo;
  }

  editarUniverso(nomeAntigo: string, nomeNovo: string): string {
    if (!this.isAdmin) throw new Error('Apenas administradores podem editar universos.');
    const novoLimpo = nomeNovo.trim();
    if (!novoLimpo) return nomeAntigo;

    if (this.universoJaExiste(novoLimpo, nomeAntigo)) {
      throw new Error(`Já existe outro universo chamado "${novoLimpo}".`);
    }

    const index = this.universos.findIndex((u) => u === nomeAntigo);
    if (index !== -1) {
      this.universos[index] = novoLimpo;
    }

    this.itens.forEach((item) => {
      if (item.universo === nomeAntigo) {
        item.universo = novoLimpo;
      }
    });

    this.salvarNoStorage();
    return novoLimpo;
  }

  excluirUniverso(nome: string, excluirItensVinculados: boolean = true): void {
    if (!this.isAdmin) throw new Error('Apenas administradores podem excluir universos.');

    this.universos = this.universos.filter((u) => u !== nome);

    if (excluirItensVinculados) {
      const idsRemovidos = this.itens.filter((i) => i.universo === nome).map((i) => i.id);
      this.itens = this.itens.filter((item) => item.universo !== nome);
      this.minhaLista = this.minhaLista.filter((reg) => !idsRemovidos.includes(reg.itemId));
    }

    this.salvarNoStorage();
  }

  // ================= CRUD DE CATÁLOGO (EXCLUSIVO ADMIN) =================

  listarCatalogo(): ItemCatalogo[] {
    return this.itens;
  }

  adicionarAoCatalogo(
    novo: Omit<ItemCatalogo, 'id' | 'notaComunidade' | 'minhaNota' | 'comentarios'>,
  ): ItemCatalogo {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem adicionar itens ao catálogo.');
    }

    if (this.obraJaExiste(novo.titulo, novo.universo)) {
      throw new Error(
        `A obra "${novo.titulo.trim()}" já está cadastrada no universo "${novo.universo.trim()}".`,
      );
    }

    const universoFinal = this.adicionarUniverso(novo.universo, false);

    const novoId = this.itens.length > 0 ? Math.max(...this.itens.map((i) => i.id)) + 1 : 1;
    const itemCompleto: ItemCatalogo = {
      ...novo,
      titulo: novo.titulo.trim(),
      autor: novo.autor.trim(),
      universo: universoFinal,
      id: novoId,
      notaComunidade: 5.0,
      minhaNota: 0,
      comentarios: [],
    };

    this.itens.push(itemCompleto);
    this.salvarNoStorage();
    return itemCompleto;
  }

  editarItemCatalogo(
    id: number,
    dadosAtualizados: Omit<ItemCatalogo, 'id' | 'notaComunidade' | 'minhaNota' | 'comentarios'>,
  ): ItemCatalogo | null {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem editar itens do catálogo.');
    }

    const index = this.itens.findIndex((i) => i.id === id);
    if (index === -1) return null;

    if (this.obraJaExiste(dadosAtualizados.titulo, dadosAtualizados.universo, id)) {
      throw new Error(
        `Já existe outra obra chamada "${dadosAtualizados.titulo.trim()}" no universo "${dadosAtualizados.universo.trim()}".`,
      );
    }

    const universoFinal = this.adicionarUniverso(dadosAtualizados.universo, false);

    this.itens[index] = {
      ...this.itens[index],
      ...dadosAtualizados,
      titulo: dadosAtualizados.titulo.trim(),
      autor: dadosAtualizados.autor.trim(),
      universo: universoFinal,
    };

    this.salvarNoStorage();
    return this.itens[index];
  }

  excluirItemCatalogo(id: number): void {
    if (!this.isAdmin) {
      throw new Error('Apenas administradores podem excluir itens do catálogo.');
    }

    const index = this.itens.findIndex((i) => i.id === id);
    if (index !== -1) {
      this.itens.splice(index, 1);
      this.minhaLista = this.minhaLista.filter((reg) => reg.itemId !== id);
      this.salvarNoStorage();
    }
  }

  adicionarLojaAoItem(itemId: number, loja: LojaParceira): void {
    if (!this.isAdmin) return;
    const item = this.itens.find((i) => i.id === itemId);
    if (item) {
      item.lojas.push(loja);
      this.salvarNoStorage();
    }
  }

  removerLojaDoItem(itemId: number, indexLoja: number): void {
    if (!this.isAdmin) return;
    const item = this.itens.find((i) => i.id === itemId);
    if (item) {
      item.lojas.splice(indexLoja, 1);
      this.salvarNoStorage();
    }
  }

  // ================= LISTA PESSOAL DO LEITOR =================

  listarMinhaLista(): RegistroLeituraUsuario[] {
    return this.minhaLista;
  }

  obterStatusNaMinhaLista(itemId: number): RegistroLeituraUsuario | undefined {
    return this.minhaLista.find((reg) => reg.itemId === itemId);
  }

  definirStatusLeitura(itemId: number, status: StatusLeitura, progressoAtual?: string): void {
    const existente = this.minhaLista.find((reg) => reg.itemId === itemId);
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
        atualizadoEm: agora,
      });
    }

    this.salvarNoStorage();
  }

  atualizarProgressoLeitura(itemId: number, progressoAtual: string): void {
    const existente = this.minhaLista.find((reg) => reg.itemId === itemId);
    if (existente) {
      existente.progressoAtual = progressoAtual;
      existente.atualizadoEm = new Date().toLocaleDateString('pt-BR');
      this.salvarNoStorage();
    }
  }

  removerDaMinhaLista(itemId: number): void {
    this.minhaLista = this.minhaLista.filter((reg) => reg.itemId !== itemId);
    this.salvarNoStorage();
  }
  editarNoticia(id: number, dados: Omit<NoticiaEditorial, 'id' | 'dataPublicacao'>): void {
    const noticia = this.noticias.find((n) => n.id === id);
    if (!noticia) return;

    noticia.tag = dados.tag;
    noticia.titulo = dados.titulo;
    noticia.resumo = dados.resumo;
    noticia.imagemUrl = dados.imagemUrl;
    noticia.universoRelacionado = dados.universoRelacionado;

    this.salvarNoStorage();
  }
}
