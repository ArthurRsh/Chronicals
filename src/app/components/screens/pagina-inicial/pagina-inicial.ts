import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';

export interface LojaParceira {
  nome: string;
  formato: 'Físico' | 'Digital / E-book';
  precoEstimado: string;
  url: string;
}

export interface ComentarioObra {
  usuario: string;
  texto: string;
  nota: number;
  data: string;
}

export interface ObraChronicals {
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
  corCapa: string;
  lojas: LojaParceira[];
  comentarios: ComentarioObra[];
}

@Component({
  selector: 'app-pagina-inicial',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './pagina-inicial.html',
  styleUrl: './pagina-inicial.css'
})
export class PaginaInicial {
  termoBusca: string = '';
  universoAtivo: string = 'Avatar';
  filtroArco: string = 'Todos';
  obraSelecionada: ObraChronicals | null = null;
  mostrarModalCompra: boolean = false;
  novoComentarioTexto: string = '';

  universos: string[] = ['Avatar', 'Bleach', 'JoJo', 'Ordem Paranormal'];
  tiposArco: string[] = ['Todos', 'História Principal', 'Spin-off', 'Arco Dividido', 'Prequel'];

  obras: ObraChronicals[] = [
    {
      id: 1,
      titulo: 'A Ascensão de Kyoshi',
      autor: 'F. C. Yee',
      universo: 'Avatar',
      ordemCronologica: 1,
      marcoTemporal: '312 AG',
      midia: 'Light Novel',
      categoriaArco: 'Prequel',
      notaComunidade: 4.9,
      minhaNota: 5,
      sinopseCurta: 'A origem da Avatar Kyoshi e a formação das bases do Reino da Terra séculos antes de Aang.',
      corCapa: 'from-emerald-800 to-slate-950',
      lojas: [
        { nome: 'Amazon Brasil', formato: 'Físico', precoEstimado: 'R$ 54,90', url: 'https://www.amazon.com.br' },
        { nome: 'Kindle Store', formato: 'Digital / E-book', precoEstimado: 'R$ 32,90', url: 'https://www.amazon.com.br' }
      ],
      comentarios: [
        { usuario: 'LeitorShounen21', texto: 'Melhor ponto de partida cronológico para entender o passado do Reino da Terra.', nota: 5, data: 'Há 2 dias' }
      ]
    },
    {
      id: 2,
      titulo: 'A Sombra de Kyoshi',
      autor: 'F. C. Yee',
      universo: 'Avatar',
      ordemCronologica: 2,
      marcoTemporal: '311 AG',
      midia: 'Light Novel',
      categoriaArco: 'Prequel',
      notaComunidade: 4.8,
      minhaNota: 0,
      sinopseCurta: 'Continuação direta da jornada política e espiritual de Kyoshi nas Nações do Fogo e Terra.',
      corCapa: 'from-amber-800 to-slate-950',
      lojas: [
        { nome: 'Amazon Brasil', formato: 'Físico', precoEstimado: 'R$ 59,90', url: 'https://www.amazon.com.br' }
      ],
      comentarios: [
        { usuario: 'DevoraFantasia', texto: 'Fecha perfeitamente o arco iniciado no primeiro livro.', nota: 5, data: 'Há 5 dias' }
      ]
    },
    {
      id: 3,
      titulo: 'A Promessa (Arco Pós-Guerra)',
      autor: 'Gene Luen Yang',
      universo: 'Avatar',
      ordemCronologica: 3,
      marcoTemporal: '101 DG',
      midia: 'Mangá',
      categoriaArco: 'História Principal',
      notaComunidade: 4.7,
      minhaNota: 4,
      sinopseCurta: 'Os conflitos nas colônias da Nação do Fogo logo após o encerramento da Guerra dos Cem Anos.',
      corCapa: 'from-sky-800 to-slate-950',
      lojas: [
        { nome: 'Amazon Brasil', formato: 'Físico', precoEstimado: 'R$ 69,90', url: 'https://www.amazon.com.br' },
        { nome: 'Panini / Loja Oficial', formato: 'Físico', precoEstimado: 'R$ 64,90', url: 'https://panini.com.br' }
      ],
      comentarios: []
    },
    {
      id: 4,
      titulo: 'Suki, Sozinha',
      autor: 'Faith Erin Hicks',
      universo: 'Avatar',
      ordemCronologica: 4,
      marcoTemporal: '101 DG (Paralelo)',
      midia: 'Mangá',
      categoriaArco: 'Spin-off',
      notaComunidade: 4.6,
      minhaNota: 0,
      sinopseCurta: 'História paralela focada na líder das Guerreiras Kyoshi durante seu período na Rocha Fervente.',
      corCapa: 'from-rose-800 to-slate-950',
      lojas: [
        { nome: 'Amazon Brasil', formato: 'Físico', precoEstimado: 'R$ 49,90', url: 'https://www.amazon.com.br' }
      ],
      comentarios: []
    },
    {
      id: 5,
      titulo: "Can't Fear Your Own World",
      autor: 'Ryohgo Narita',
      universo: 'Bleach',
      ordemCronologica: 1,
      marcoTemporal: 'Pós-Guerra Sangrenta',
      midia: 'Light Novel',
      categoriaArco: 'Spin-off',
      notaComunidade: 4.9,
      minhaNota: 5,
      sinopseCurta: 'Shuhei Hisagi investiga os segredos originais da Soul Society e das quatro famílias nobres.',
      corCapa: 'from-orange-800 to-slate-950',
      lojas: [
        { nome: 'Amazon Brasil', formato: 'Físico', precoEstimado: 'R$ 74,90', url: 'https://www.amazon.com.br' }
      ],
      comentarios: [
        { usuario: 'SoulReaperRS', texto: 'Leitura obrigatória depois do arco Thousand-Year Blood War.', nota: 5, data: 'Ontem' }
      ]
    }
  ];

  get timelineFiltrada(): ObraChronicals[] {
    return this.obras
      .filter(obra => {
        const bateUniverso = obra.universo === this.universoAtivo;
        const bateArco = this.filtroArco === 'Todos' || obra.categoriaArco === this.filtroArco;
        const bateBusca =
          obra.titulo.toLowerCase().includes(this.termoBusca.toLowerCase()) ||
          obra.autor.toLowerCase().includes(this.termoBusca.toLowerCase());
        return bateUniverso && bateArco && bateBusca;
      })
      .sort((a, b) => a.ordemCronologica - b.ordemCronologica);
  }

  get obrasDoMesmoAutor(): ObraChronicals[] {
    if (!this.obraSelecionada) return [];
    return this.obras.filter(o => o.autor === this.obraSelecionada!.autor);
  }

  selecionarUniverso(universo: string): void {
    this.universoAtivo = universo;
    this.obraSelecionada = null;
    this.mostrarModalCompra = false;
  }

  abrirDetalhes(obra: ObraChronicals): void {
    this.obraSelecionada = obra;
    this.mostrarModalCompra = false;
  }

  avaliarObra(obra: ObraChronicals, estrelas: number, event: Event): void {
    event.stopPropagation();
    obra.minhaNota = estrelas;
  }

  abrirOndeComprar(obra: ObraChronicals, event: Event): void {
    event.stopPropagation();
    this.obraSelecionada = obra;
    this.mostrarModalCompra = true;
  }

  adicionarComentario(): void {
    if (!this.obraSelecionada || !this.novoComentarioTexto.trim()) return;
    this.obraSelecionada.comentarios.unshift({
      usuario: 'Árthur Machado',
      texto: this.novoComentarioTexto.trim(),
      nota: this.obraSelecionada.minhaNota || 5,
      data: 'Agora mesmo'
    });
    this.novoComentarioTexto = '';
  }
}