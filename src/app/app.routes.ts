import { Routes } from '@angular/router';
import { PaginaInicial } from './components/screens/pagina-inicial/pagina-inicial';
import { Catalogo } from './components/screens/catalogo/catalogo';
import { Autores } from './components/screens/autores/autores';
import { Cronologia } from './components/screens/cronologia/cronologia';

export const routes: Routes = [
  { path: '', redirectTo: 'catalogo', pathMatch: 'full' },
  { path: 'inicio', component: PaginaInicial },
  { path: 'catalogo', component: Catalogo },
  { path: 'autores', component: Autores },
  { path: 'cronologia', component: Cronologia },
  { path: '**', redirectTo: 'catalogo' }
];