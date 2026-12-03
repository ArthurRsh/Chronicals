import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import {
  CatalogoService,
  ItemCatalogo,
  LojaParceira,
  RegistroLeituraUsuario,
  StatusLeitura,
} from '../../../services/catalogo';
import { Menu } from '../../shared/menu/menu';

@Component({
  selector: 'app-catalogo',
  standalone: true,
  imports: [CommonModule, FormsModule, Menu],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css',
})
export class Catalogo implements OnInit {
  subAbaCatalogo: 'explorar' | 'minha-lista' = 'explorar';
  filtroStatusLista: 'Todos' | StatusLeitura = 'Todos';

  universoAtivo: string = '';
  filtroArco: string = 'Todos';
  itemSelecionado: ItemCatalogo | null = null;
  novoComentarioTexto: string = '';

  erroModalCadastro: string = '';
  erroModalUniverso: string = '';

  modalUniversoAberto: boolean = false;
  universoEditandoNome: string | null = null;
  nomeUniversoForm: string = '';

  novaLojaPainel: LojaParceira = {
    nome: '',
    formato: 'Físico',
    precoEstimado: '',
    url: '',
  };

  modalCadastroAberto: boolean = false;
  itemEditandoId: number | null = null;

  novoItem = {
    titulo: '',
    autor: '',
    universo: '',
    ordemCronologica: 1,
    marcoTemporal: '',
    midia: 'Mangá' as 'Mangá' | 'Light Novel' | 'Livro',
    categoriaArco: 'História Principal' as
      'História Principal' | 'Spin-off' | 'Arco Dividido' | 'Prequel',
    sinopseCurta: '',
    capaUrl: '',
    corCapa: 'from-orange-700 to-slate-950',
    lojas: [
      { nome: '', formato: 'Físico' as 'Físico' | 'Digital / E-book', precoEstimado: '', url: '' },
    ],
  };

  tiposArco: string[] = ['Todos', 'História Principal', 'Spin-off', 'Arco Dividido', 'Prequel'];
  statusLeituraOpcoes: StatusLeitura[] = ['Quero Ler', 'Lendo', 'Concluído'];
  catalogo: ItemCatalogo[] = [];

  constructor(
    public catalogoService: CatalogoService,
    private route: ActivatedRoute,
  ) {}

  ngOnInit(): void {
    this.catalogo = this.catalogoService.listarCatalogo();
    if (this.universos.length > 0) {
      this.universoAtivo = this.universos[0];
    }

    this.route.queryParams.subscribe((params) => {
      if (params['universo']) {
        this.universoAtivo = params['universo'];
      }
      if (params['obraId']) {
        const encontrada = this.catalogo.find((i) => i.id === Number(params['obraId']));
        if (encontrada) {
          this.itemSelecionado = encontrada;
        }
      }
    });
  }

  get isAdmin(): boolean {
    return this.catalogoService.isAdmin;
  }

  get universos(): string[] {
    return this.catalogoService.listarUniversos();
  }

  get minhaListaCompleta(): Array<{ item: ItemCatalogo; registro: RegistroLeituraUsuario }> {
    const registros = this.catalogoService.listarMinhaLista();
    return registros
      .map((reg) => {
        const item = this.catalogo.find((i) => i.id === reg.itemId);
        return item ? { item, registro: reg } : null;
      })
      .filter(
        (entry): entry is { item: ItemCatalogo; registro: RegistroLeituraUsuario } =>
          entry !== null,
      )
      .filter(
        (entry) =>
          this.filtroStatusLista === 'Todos' || entry.registro.status === this.filtroStatusLista,
      );
  }

  get totalNaMinhaLista(): number {
    return this.catalogoService.listarMinhaLista().length;
  }

  contarPorStatus(status: StatusLeitura): number {
    return this.catalogoService.listarMinhaLista().filter((r) => r.status === status).length;
  }

  obterRegistroLeitura(itemId: number): RegistroLeituraUsuario | undefined {
    return this.catalogoService.obterStatusNaMinhaLista(itemId);
  }

  marcarStatusLeitura(itemId: number, status: StatusLeitura, event?: Event): void {
    if (event) event.stopPropagation();
    const atual = this.obterRegistroLeitura(itemId);

    if (atual?.status === status) {
      this.catalogoService.removerDaMinhaLista(itemId);
    } else {
      this.catalogoService.definirStatusLeitura(itemId, status);
    }
  }

  salvarProgressoLeitura(itemId: number, progresso: string): void {
    this.catalogoService.atualizarProgressoLeitura(itemId, progresso);
  }

  removerDaMinhaLista(itemId: number, event?: Event): void {
    if (event) event.stopPropagation();
    this.catalogoService.removerDaMinhaLista(itemId);
  }

  abrirModalNovoUniverso(): void {
    if (!this.isAdmin) return;
    this.erroModalUniverso = '';
    this.universoEditandoNome = null;
    this.nomeUniversoForm = '';
    this.modalUniversoAberto = true;
  }

  abrirModalEditarUniverso(nome: string, event: Event): void {
    event.stopPropagation();
    if (!this.isAdmin) return;
    this.erroModalUniverso = '';
    this.universoEditandoNome = nome;
    this.nomeUniversoForm = nome;
    this.modalUniversoAberto = true;
  }

  salvarUniverso(): void {
    if (!this.isAdmin) return;
    if (!this.nomeUniversoForm.trim()) {
      this.erroModalUniverso = 'Informe o nome do universo.';
      return;
    }

    try {
      this.erroModalUniverso = '';
      if (this.universoEditandoNome !== null) {
        const novoNome = this.catalogoService.editarUniverso(
          this.universoEditandoNome,
          this.nomeUniversoForm,
        );
        if (this.universoAtivo === this.universoEditandoNome) {
          this.universoAtivo = novoNome;
        }
      } else {
        const criado = this.catalogoService.adicionarUniverso(this.nomeUniversoForm, true);
        this.universoAtivo = criado;
      }

      this.modalUniversoAberto = false;
      this.universoEditandoNome = null;
      this.nomeUniversoForm = '';
    } catch (erro: any) {
      this.erroModalUniverso = erro?.message || 'Não foi possível salvar o universo.';
    }
  }

  excluirUniverso(nome: string, event?: Event): void {
    if (event) event.stopPropagation();
    if (!this.isAdmin) return;

    this.catalogoService.excluirUniverso(nome, true);
    this.catalogo = this.catalogoService.listarCatalogo();

    if (this.itemSelecionado?.universo === nome) {
      this.itemSelecionado = null;
    }

    if (this.universoAtivo === nome) {
      this.universoAtivo = this.universos.length > 0 ? this.universos[0] : '';
    }

    this.modalUniversoAberto = false;
    this.universoEditandoNome = null;
  }

  get timelineFiltrada(): ItemCatalogo[] {
    if (!this.universoAtivo) return [];
    return this.catalogo
      .filter((item) => {
        const bateUniverso = item.universo === this.universoAtivo;
        const bateArco = this.filtroArco === 'Todos' || item.categoriaArco === this.filtroArco;
        return bateUniverso && bateArco;
      })
      .sort((a, b) => a.ordemCronologica - b.ordemCronologica);
  }

  get catalogoDoMesmoAutor(): ItemCatalogo[] {
    if (!this.itemSelecionado) return [];
    return this.catalogo.filter((item) => item.autor === this.itemSelecionado!.autor);
  }

  selecionarUniverso(universo: string): void {
    this.universoAtivo = universo;
    this.itemSelecionado = null;
  }

  abrirDetalhes(item: ItemCatalogo): void {
    this.itemSelecionado = item;
  }

  avaliarItem(item: ItemCatalogo, estrelas: number, event: Event): void {
    event.stopPropagation();
    item.minhaNota = estrelas;
    this.catalogoService.salvarNoStorage();
  }

  abrirOndeComprar(item: ItemCatalogo, event: Event): void {
    event.stopPropagation();
    this.itemSelecionado = item;
  }

  formatarUrl(url: string): string {
    const limpa = url.trim();
    if (!limpa) return '#';
    return limpa.startsWith('http://') || limpa.startsWith('https://') ? limpa : `https://${limpa}`;
  }

  formatarPreco(valor: string): string {
    const limpo = valor.replace(/R\$/gi, '').trim();
    if (!limpo) return 'Consultar';

    const numerico = Number(limpo.replace(/\./g, '').replace(',', '.'));
    if (!isNaN(numerico)) {
      return numerico.toLocaleString('pt-BR', {
        style: 'currency',
        currency: 'BRL',
      });
    }

    return limpo.startsWith('R$') ? limpo : `R$ ${limpo}`;
  }

  adicionarLojaNoItemSelecionado(): void {
    if (
      !this.isAdmin ||
      !this.itemSelecionado ||
      !this.novaLojaPainel.nome.trim() ||
      !this.novaLojaPainel.url.trim()
    )
      return;

    this.catalogoService.adicionarLojaAoItem(this.itemSelecionado.id, {
      nome: this.novaLojaPainel.nome.trim(),
      formato: this.novaLojaPainel.formato,
      precoEstimado: this.formatarPreco(this.novaLojaPainel.precoEstimado),
      url: this.formatarUrl(this.novaLojaPainel.url),
    });

    this.novaLojaPainel = { nome: '', formato: 'Físico', precoEstimado: '', url: '' };
  }

  removerLojaDoItemSelecionado(index: number): void {
    if (!this.isAdmin || !this.itemSelecionado) return;
    this.catalogoService.removerLojaDoItem(this.itemSelecionado.id, index);
  }

  adicionarCampoLojaModal(): void {
    this.novoItem.lojas.push({
      nome: '',
      formato: 'Físico',
      precoEstimado: '',
      url: '',
    });
  }

  removerCampoLojaModal(index: number): void {
    if (this.novoItem.lojas.length > 1) {
      this.novoItem.lojas.splice(index, 1);
    }
  }

  adicionarComentario(): void {
    if (!this.itemSelecionado || !this.novoComentarioTexto.trim()) return;
    this.itemSelecionado.comentarios.unshift({
      usuario: 'Árthur Machado',
      texto: this.novoComentarioTexto.trim(),
      nota: this.itemSelecionado.minhaNota || 5,
      data: 'Agora mesmo',
    });
    this.novoComentarioTexto = '';
    this.catalogoService.salvarNoStorage();
  }

  tratarErroImagem(event: Event): void {
    const img = event.target as HTMLImageElement;
    img.style.display = 'none';
  }

  abrirModalCadastro(): void {
    if (!this.isAdmin) return;
    this.erroModalCadastro = '';
    this.itemEditandoId = null;

    const proximaOrdem = this.timelineFiltrada.length + 1;
    this.novoItem = {
      titulo: '',
      autor: '',
      universo: this.universoAtivo,
      ordemCronologica: proximaOrdem,
      marcoTemporal: '',
      midia: 'Mangá',
      categoriaArco: 'História Principal',
      sinopseCurta: '',
      capaUrl: '',
      corCapa: 'from-orange-700 to-slate-950',
      lojas: [{ nome: '', formato: 'Físico', precoEstimado: '', url: '' }],
    };
    this.modalCadastroAberto = true;
  }

  abrirModalEdicao(item: ItemCatalogo, event?: Event): void {
    if (event) event.stopPropagation();
    if (!this.isAdmin) return;

    this.erroModalCadastro = '';
    this.itemEditandoId = item.id;
    this.novoItem = {
      titulo: item.titulo,
      autor: item.autor,
      universo: item.universo,
      ordemCronologica: item.ordemCronologica,
      marcoTemporal: item.marcoTemporal,
      midia: item.midia,
      categoriaArco: item.categoriaArco,
      sinopseCurta: item.sinopseCurta,
      capaUrl: item.capaUrl,
      corCapa: item.corCapa,
      lojas:
        item.lojas.length > 0
          ? item.lojas.map((l) => ({ ...l, precoEstimado: l.precoEstimado.replace(/^R\$\s?/, '') }))
          : [{ nome: '', formato: 'Físico', precoEstimado: '', url: '' }],
    };
    this.modalCadastroAberto = true;
  }

  salvarNoCatalogo(): void {
    if (!this.isAdmin) return;

    if (
      !this.novoItem.titulo.trim() ||
      !this.novoItem.autor.trim() ||
      !this.novoItem.universo.trim()
    ) {
      this.erroModalCadastro = 'Preencha os campos obrigatórios: Título, Autor(a) e Universo.';
      return;
    }

    const lojasValidas: LojaParceira[] = this.novoItem.lojas
      .filter((l) => l.nome.trim() && l.url.trim())
      .map((l) => ({
        nome: l.nome.trim(),
        formato: l.formato,
        precoEstimado: this.formatarPreco(l.precoEstimado),
        url: this.formatarUrl(l.url),
      }));

    const payload = {
      titulo: this.novoItem.titulo.trim(),
      autor: this.novoItem.autor.trim(),
      universo: this.novoItem.universo.trim(),
      ordemCronologica: Number(this.novoItem.ordemCronologica) || 1,
      marcoTemporal: this.novoItem.marcoTemporal.trim() || 'Cronologia Principal',
      midia: this.novoItem.midia,
      categoriaArco: this.novoItem.categoriaArco,
      sinopseCurta:
        this.novoItem.sinopseCurta.trim() || 'Item registrado no catálogo do Chronicals.',
      capaUrl: this.novoItem.capaUrl.trim(),
      corCapa: this.novoItem.corCapa,
      lojas: lojasValidas,
    };

    try {
      this.erroModalCadastro = '';

      if (this.itemEditandoId !== null) {
        const atualizado = this.catalogoService.editarItemCatalogo(this.itemEditandoId, payload);
        if (atualizado) {
          this.universoAtivo = atualizado.universo;
          if (this.itemSelecionado?.id === atualizado.id) {
            this.itemSelecionado = atualizado;
          }
        }
      } else {
        const criado = this.catalogoService.adicionarAoCatalogo(payload);
        this.universoAtivo = criado.universo;
      }

      this.catalogo = this.catalogoService.listarCatalogo();
      this.modalCadastroAberto = false;
      this.itemEditandoId = null;
    } catch (erro: any) {
      this.erroModalCadastro = erro?.message || 'Não foi possível salvar a obra.';
    }
  }

  excluirItemEmEdicao(): void {
    if (!this.isAdmin || this.itemEditandoId === null) return;

    this.catalogoService.excluirItemCatalogo(this.itemEditandoId);
    this.catalogo = this.catalogoService.listarCatalogo();

    if (this.itemSelecionado?.id === this.itemEditandoId) {
      this.itemSelecionado = null;
    }
    this.modalCadastroAberto = false;
    this.itemEditandoId = null;
  }
}
