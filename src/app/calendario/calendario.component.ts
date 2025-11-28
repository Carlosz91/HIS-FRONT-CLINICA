import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CitasService, Cita } from '../core/services/citas.service';

@Component({
  selector: 'app-calendario',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header mejorado -->
      <div class="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                <svg class="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Calendario de Citas</h1>
                <p class="text-gray-600">Gestión integral de citas médicas</p>
              </div>
            </div>
            
            <!-- Controles -->
            <div class="flex items-center space-x-3">
              <button 
                (click)="recargarCitas()"
                class="px-4 py-2 bg-green-600 text-white text-sm font-medium rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors"
              >
                <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                Actualizar
              </button>
              
              <button 
                routerLink="/dashboard"
                class="px-4 py-2 bg-gray-600 text-white text-sm font-medium rounded-md hover:bg-gray-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-500 transition-colors"
              >
                Dashboard
              </button>
            </div>
          </div>
        </div>
      </div>

      <div class="px-6">
        <!-- Métricas rápidas -->
        <div class="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-xs font-medium text-gray-500">Total</p>
                <p class="text-xl font-bold text-gray-900">{{ getTotalCitas() }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-xs font-medium text-gray-500">Confirmadas</p>
                <p class="text-xl font-bold text-gray-900">{{ getCitasPorEstado('CONFIRMADA') }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-xs font-medium text-gray-500">En Curso</p>
                <p class="text-xl font-bold text-gray-900">{{ getCitasPorEstado('EN_CURSO') }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-xs font-medium text-gray-500">Completadas</p>
                <p class="text-xl font-bold text-gray-900">{{ getCitasPorEstado('COMPLETADA') }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4">
            <div class="flex items-center">
              <div class="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                <svg class="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-3">
                <p class="text-xs font-medium text-gray-500">Programadas</p>
                <p class="text-xl font-bold text-gray-900">{{ getCitasPorEstado('PROGRAMADA') }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Filtros -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-4 mb-6">
          <div class="flex flex-wrap items-center gap-4">
            <div class="flex items-center space-x-2">
              <label class="text-sm font-medium text-gray-700">Filtrar por estado:</label>
              <select 
                [(ngModel)]="filtroEstado"
                (change)="aplicarFiltros()"
                class="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-green-500"
              >
                <option value="">Todos</option>
                <option value="PROGRAMADA">Programadas</option>
                <option value="CONFIRMADA">Confirmadas</option>
                <option value="EN_CURSO">En Curso</option>
                <option value="COMPLETADA">Completadas</option>
                <option value="CANCELADA">Canceladas</option>
              </select>
            </div>

            <div class="flex items-center space-x-2">
              <label class="text-sm font-medium text-gray-700">Buscar paciente:</label>
              <input 
                [(ngModel)]="busquedaPaciente"
                (input)="aplicarFiltros()"
                placeholder="Nombre del paciente"
                class="text-sm border border-gray-300 rounded-md px-3 py-1 focus:outline-none focus:ring-2 focus:ring-green-500"
              />
            </div>

            <button 
              (click)="limpiarFiltros()"
              class="px-3 py-1 text-sm bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200"
            >
              Limpiar filtros
            </button>
          </div>
        </div>

        <!-- Loading -->
        <div *ngIf="loading" class="bg-white rounded-xl shadow-sm border border-gray-200 p-8 mb-6">
          <div class="flex justify-center items-center">
            <div class="animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
            <span class="ml-3 text-gray-600">Cargando citas...</span>
          </div>
        </div>

        <!-- Lista de citas -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200" *ngIf="!loading">
          <div class="px-6 py-4 border-b border-gray-200">
            <h2 class="text-xl font-semibold text-gray-900">
              Citas ({{ citasFiltradas.length }} de {{ citas.length }})
            </h2>
          </div>

          <div class="divide-y divide-gray-200">
            <div *ngFor="let cita of citasFiltradas" 
                 class="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4 flex-1">
                  <div class="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center">
                    <span class="text-sm font-medium text-gray-600">{{ getInitials(cita.pacienteNombre || cita.nombrePaciente) }}</span>
                  </div>
                  <div class="flex-1">
                    <div class="flex items-center space-x-3">
                      <p class="text-lg font-semibold text-gray-900">{{ cita.pacienteNombre || cita.nombrePaciente || 'Paciente ' + cita.pacienteId }}</p>
                      <span [ngClass]="getStatusClass(cita.estado)" 
                            class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium">
                        {{ getStatusLabel(cita.estado) }}
                      </span>
                    </div>
                    <p class="text-sm text-gray-600">{{ cita.nombreMedico || 'Dr. Médico ' + cita.medicoId }}</p>
                    <p class="text-sm text-gray-500">{{ cita.especialidad || 'Medicina General' }} • {{ cita.centro || 'Centro Principal' }}</p>
                    <div class="flex items-center space-x-4 mt-1">
                      <span class="text-sm text-gray-600">
                        <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                        </svg>
                        {{ formatearFecha(cita.fecha) }}
                      </span>
                      <span class="text-sm text-gray-600">
                        <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        {{ cita.horaInicio }} - {{ cita.horaFin }}
                      </span>
                      <span *ngIf="cita.consultorio" class="text-sm text-gray-600">
                        <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        {{ cita.consultorio }}
                      </span>
                    </div>
                  </div>
                </div>

                <!-- Acciones -->
                <div class="flex items-center space-x-2 ml-4">
                  <!-- Botón Confirmar -->
                  <button 
                    *ngIf="cita.estado === 'PROGRAMADA'"
                    (click)="confirmarCita(cita)"
                    [disabled]="procesando === cita.id"
                    class="px-3 py-1 bg-green-600 text-white text-sm rounded-md hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Confirmar cita"
                  >
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Confirmar
                  </button>

                  <!-- Botón Iniciar -->
                  <button 
                    *ngIf="cita.estado === 'CONFIRMADA'"
                    (click)="iniciarCita(cita)"
                    [disabled]="procesando === cita.id"
                    class="px-3 py-1 bg-yellow-600 text-white text-sm rounded-md hover:bg-yellow-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Iniciar consulta"
                  >
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m2-10a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Iniciar
                  </button>

                  <!-- Botón Completar -->
                  <button 
                    *ngIf="cita.estado === 'EN_CURSO'"
                    (click)="completarCita(cita)"
                    [disabled]="procesando === cita.id"
                    class="px-3 py-1 bg-purple-600 text-white text-sm rounded-md hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Completar consulta"
                  >
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Completar
                  </button>

                  <!-- Botón Cancelar -->
                  <button 
                    *ngIf="['PROGRAMADA', 'CONFIRMADA'].includes(cita.estado)"
                    (click)="cancelarCita(cita)"
                    [disabled]="procesando === cita.id"
                    class="px-3 py-1 bg-red-600 text-white text-sm rounded-md hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    title="Cancelar cita"
                  >
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                    Cancelar
                  </button>

                  <!-- Indicador de procesando -->
                  <div *ngIf="procesando === cita.id" class="flex items-center">
                    <div class="animate-spin rounded-full h-4 w-4 border-b-2 border-green-600"></div>
                  </div>
                </div>
              </div>
              
              <!-- Motivo de consulta -->
              <div *ngIf="cita.motivoConsulta" class="mt-3 pl-16">
                <p class="text-sm text-gray-600">
                  <strong>Motivo:</strong> {{ cita.motivoConsulta }}
                </p>
              </div>

              <!-- Observaciones -->
              <div *ngIf="cita.observaciones" class="mt-2 pl-16">
                <p class="text-sm text-gray-600">
                  <strong>Observaciones:</strong> {{ cita.observaciones }}
                </p>
              </div>
            </div>

            <!-- Sin citas -->
            <div *ngIf="citasFiltradas.length === 0" class="px-6 py-8 text-center">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas que coincidan con los filtros</h3>
              <p class="mt-1 text-sm text-gray-500">Intenta cambiar los filtros para ver más resultados.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `
})
export class CalendarioComponent implements OnInit {
  
  loading = true;
  procesando: number | null = null;
  citas: Cita[] = [];
  citasFiltradas: Cita[] = [];
  filtroEstado = '';
  busquedaPaciente = '';

  constructor(private citasService: CitasService) {
    console.log('Calendario loaded successfully');
  }

  ngOnInit(): void {
    this.cargarCitas();
  }

  cargarCitas(): void {
    this.loading = true;
    
    // Cargar todas las citas de todos los estados
    const estados = ['PROGRAMADA', 'CONFIRMADA', 'EN_CURSO', 'COMPLETADA', 'CANCELADA'];
    const promesas = estados.map(estado => 
      this.citasService.obtenerCitasPorEstado(estado).toPromise()
    );

    Promise.all(promesas).then(resultados => {
      // Combinar todas las citas de todos los estados
      this.citas = resultados
        .filter(array => array && array.length > 0)
        .flat()
        .filter((cita): cita is Cita => cita !== undefined);
      
      this.aplicarFiltros();
      this.loading = false;
      console.log('Total citas cargadas:', this.citas.length);
    }).catch(error => {
      console.error('Error cargando citas:', error);
      this.loading = false;
    });
  }

  recargarCitas(): void {
    this.cargarCitas();
  }

  aplicarFiltros(): void {
    let resultado = [...this.citas];

    // Filtro por estado
    if (this.filtroEstado) {
      resultado = resultado.filter(cita => cita.estado === this.filtroEstado);
    }

    // Filtro por búsqueda de paciente
    if (this.busquedaPaciente.trim()) {
      const termino = this.busquedaPaciente.toLowerCase();
      resultado = resultado.filter(cita => {
        const nombrePaciente = (cita.pacienteNombre || cita.nombrePaciente || '').toLowerCase();
        return nombrePaciente.includes(termino);
      });
    }

    this.citasFiltradas = resultado;
  }

  limpiarFiltros(): void {
    this.filtroEstado = '';
    this.busquedaPaciente = '';
    this.aplicarFiltros();
  }

  // Métodos para cambiar estados usando CitasService
  confirmarCita(cita: Cita): void {
    this.procesando = cita.id;
    this.citasService.confirmarCita(cita.id).subscribe({
      next: () => {
        cita.estado = 'CONFIRMADA';
        this.procesando = null;
        console.log('Cita confirmada exitosamente');
      },
      error: (error) => {
        console.error('Error al confirmar cita:', error);
        this.procesando = null;
      }
    });
  }

  iniciarCita(cita: Cita): void {
    this.procesando = cita.id;
    this.citasService.iniciarCita(cita.id).subscribe({
      next: () => {
        cita.estado = 'EN_CURSO';
        this.procesando = null;
        console.log('Cita iniciada exitosamente');
      },
      error: (error) => {
        console.error('Error al iniciar cita:', error);
        this.procesando = null;
      }
    });
  }

  completarCita(cita: Cita): void {
    const observaciones = prompt('Observaciones de la consulta (opcional):');
    this.procesando = cita.id;
    
    this.citasService.completarCita(cita.id, observaciones || undefined).subscribe({
      next: () => {
        cita.estado = 'COMPLETADA';
        if (observaciones) {
          cita.observaciones = observaciones;
        }
        this.procesando = null;
        console.log('Cita completada exitosamente');
      },
      error: (error) => {
        console.error('Error al completar cita:', error);
        this.procesando = null;
      }
    });
  }

  cancelarCita(cita: Cita): void {
    const motivo = prompt('Motivo de cancelación:');
    if (!motivo) return;
    
    this.procesando = cita.id;
    this.citasService.cancelarCita(cita.id, motivo).subscribe({
      next: () => {
        cita.estado = 'CANCELADA';
        this.procesando = null;
        console.log('Cita cancelada exitosamente');
      },
      error: (error) => {
        console.error('Error al cancelar cita:', error);
        this.procesando = null;
      }
    });
  }

  getTotalCitas(): number {
    return this.citas.length;
  }

  getCitasPorEstado(estado: string): number {
    return this.citas.filter(cita => cita.estado === estado).length;
  }

  getStatusClass(estado: string): string {
    const classes = {
      'PROGRAMADA': 'bg-blue-100 text-blue-800',
      'CONFIRMADA': 'bg-green-100 text-green-800',
      'EN_CURSO': 'bg-yellow-100 text-yellow-800',
      'COMPLETADA': 'bg-purple-100 text-purple-800',
      'CANCELADA': 'bg-red-100 text-red-800'
    };
    return classes[estado as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  getStatusLabel(estado: string): string {
    const labels = {
      'PROGRAMADA': 'Programada',
      'CONFIRMADA': 'Confirmada',
      'EN_CURSO': 'En Curso',
      'COMPLETADA': 'Completada',
      'CANCELADA': 'Cancelada'
    };
    return labels[estado as keyof typeof labels] || estado;
  }

  getInitials(nombre: string): string {
    if (!nombre) return 'P';
    return nombre.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  }
}