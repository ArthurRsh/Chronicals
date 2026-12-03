import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import {
  CatalogoService,
  ItemCatalogo,
  RegistroLeituraUsuario,
  StatusLeitura,
} from '../../../services/catalogo';
import { Menu } from '../../shared/menu/menu';

@Component({
  selector: 'app-cronologia',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, Menu],
  templateUrl: './cronologia.html',
  styleUrl: './cronologia.css',
})
export class Cronologia implements OnInit {
  universoAtivo: string = '';
  apenasPrincipal: boolean = false;
  filtroMidia: 'Todas' | 'Mangá' | 'Light Novel' | 'Livro' = 'Todas';

  statusLeituraOpcoes: StatusLeitura[] = ['Quero Ler', 'Lendo', 'Concluído'];
  midiasOpcoes: Array<'Todas' | 'Mangá' | 'Light Novel' | 'Livro'> = [
    'Todas',
    'Mangá',
    'Light Novel',
    'Livro',
  ];

  constructor(
    public catalogoService: CatalogoService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    const listaUniversos = this.universos;
    if (listaUniversos.length > 0) {
      this.universoAtivo = listaUniversos[0];
    }
  }

  get universos(): string[] {
    return this.catalogoService.listarUniversos();
  }

  selecionarUniverso(universo: string): void {
    this.universoAtivo = universo;
  }

  get itensDoUniverso(): ItemCatalogo[] {
    if (!this.universoAtivo) return [];
    return this.catalogoService
      .listarCatalogo()
      .filter((item) => item.universo === this.universoAtivo)
      .sort((a, b) => a.ordemCronologica - b.ordemCronologica);
  }

  get etapasCronologia(): ItemCatalogo[] {
    return this.itensDoUniverso.filter((item) => {
      const batePrincipal = !this.apenasPrincipal || item.categoriaArco === 'História Principal';
      const bateMidia = this.filtroMidia === 'Todas' || item.midia === this.filtroMidia;
      return batePrincipal && bateMidia;
    });
  }

  get totalObrasUniverso(): number {
    return this.itensDoUniverso.length;
  }

  get concluidosNoUniverso(): number {
    return this.itensDoUniverso.filter(
      (item) => this.obterRegistroLeitura(item.id)?.status === 'Concluído',
    ).length;
  }

  get percentualConcluido(): number {
    if (this.totalObrasUniverso === 0) return 0;
    return Math.round((this.concluidosNoUniverso / this.totalObrasUniverso) * 100);
  }

  get proximaLeituraSugerida(): ItemCatalogo | null {
    const lendo = this.itensDoUniverso.find(
      (i) => this.obterRegistroLeitura(i.id)?.status === 'Lendo',
    );
    if (lendo) return lendo;

    const naoConcluido = this.itensDoUniverso.find(
      (i) => this.obterRegistroLeitura(i.id)?.status !== 'Concluído',
    );
    return naoConcluido || null;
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
