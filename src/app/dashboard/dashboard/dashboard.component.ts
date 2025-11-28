import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CitasService } from '../../core/services/citas.service';

interface Stat {
  title: string;
  value: string;
  change: string;
  changeType: 'increase' | 'decrease';
  icon: string;
  description: string;
  color: string;
}

interface CitaReciente {
  id: number;
  paciente: string;
  medico: string;
  hora: string;
  estado: string;
  especialidad?: string;
  telefono?: string;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header del Admin Dashboard -->
      <div class="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-purple-500 to-indigo-600 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">👨‍💼</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Dashboard Administrativo</h1>
                <p class="text-gray-600">Vista general del sistema médico</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-500">{{ getCurrentDate() }}</p>
              <p class="text-lg font-semibold text-gray-900">{{ getCurrentTime() }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="px-6">
        <!-- Loading State -->
        <div *ngIf="loading" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600"></div>
          <span class="ml-3 text-gray-600">Cargando métricas del sistema...</span>
        </div>

        <!-- Métricas principales -->
        <div *ngIf="!loading" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div *ngFor="let stat of stats" 
               class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 hover:shadow-md transition-shadow">
            <div class="flex items-center justify-between">
              <div class="flex items-center">
                <div [ngClass]="'w-12 h-12 rounded-lg flex items-center justify-center ' + stat.color">
                  <span class="text-2xl">{{ stat.icon }}</span>
                </div>
                <div class="ml-4">
                  <p class="text-sm font-medium text-gray-500">{{ stat.title }}</p>
                  <p class="text-2xl font-bold text-gray-900">{{ stat.value }}</p>
                </div>
              </div>
            </div>
            <div class="mt-4">
              <div class="flex items-center">
                <span [ngClass]="getChangeClass(stat.changeType)" 
                      class="text-sm font-medium">
                  {{ stat.change }}
                </span>
                <span class="text-sm text-gray-500 ml-2">vs mes anterior</span>
              </div>
              <p class="text-xs text-gray-500 mt-1">{{ stat.description }}</p>
            </div>
          </div>
        </div>

        <!-- Contenido principal en dos columnas -->
        <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          <!-- Citas recientes -->
          <div class="lg:col-span-2 bg-white rounded-xl shadow-sm border border-gray-200">
            <div class="px-6 py-4 border-b border-gray-200">
              <div class="flex items-center justify-between">
                <h2 class="text-xl font-semibold text-gray-900">
                  <svg class="w-5 h-5 inline mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                  </svg>
                  Citas Recientes
                </h2>
                <button routerLink="/citas" 
                        class="text-sm text-purple-600 hover:text-purple-700 font-medium">
                  Ver todas →
                </button>
              </div>
            </div>

            <div class="divide-y divide-gray-200">
              <div *ngFor="let cita of recentAppointments" 
                   class="px-6 py-4 hover:bg-gray-50 transition-colors">
                <div class="flex items-center justify-between">
                  <div class="flex items-center space-x-4">
                    <div class="w-10 h-10 bg-gray-100 rounded-full flex items-center justify-center">
                      <span class="text-sm font-medium text-gray-600">{{ getInitials(cita.paciente) }}</span>
                    </div>
                    <div>
                      <p class="text-sm font-semibold text-gray-900">{{ cita.paciente }}</p>
                      <p class="text-xs text-gray-500">{{ cita.medico }}</p>
                    </div>
                  </div>
                  <div class="text-right">
                    <p class="text-sm font-medium text-gray-900">{{ cita.hora }}</p>
                    <span [ngClass]="getStatusClass(cita.estado)" 
                          class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium">
                      {{ getStatusLabel(cita.estado) }}
                    </span>
                  </div>
                </div>
              </div>

              <div *ngIf="recentAppointments.length === 0" class="px-6 py-8 text-center">
                <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas recientes</h3>
                <p class="mt-1 text-sm text-gray-500">Las citas aparecerán aquí cuando se registren.</p>
              </div>
            </div>
          </div>

          <!-- Panel lateral -->
          <div class="space-y-6">
            
            <!-- Acciones rápidas -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">
                <svg class="w-5 h-5 inline mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
                Acciones Rápidas
              </h3>
              <div class="space-y-3">
                <button routerLink="/citas/crear" 
                        class="w-full inline-flex items-center justify-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                  </svg>
                  Nueva Cita
                </button>
                <button routerLink="/pacientes" 
                        class="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z"/>
                  </svg>
                  Gestionar Pacientes
                </button>
                <button routerLink="/calendario" 
                        class="w-full inline-flex items-center justify-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500 transition-colors">
                  <svg class="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  Ver Calendario
                </button>
              </div>
            </div>

            <!-- Estadísticas por estado -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">
                <svg class="w-5 h-5 inline mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z"/>
                </svg>
                Distribución de Citas
              </h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-blue-500 rounded-full mr-2"></div>
                    <span class="text-sm text-gray-600">Programadas</span>
                  </div>
                  <span class="text-sm font-semibold text-gray-900">{{ getStatValue('Citas Pendientes') }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-green-500 rounded-full mr-2"></div>
                    <span class="text-sm text-gray-600">Completadas</span>
                  </div>
                  <span class="text-sm font-semibold text-gray-900">{{ getStatValue('Citas Completadas') }}</span>
                </div>
                <div class="flex items-center justify-between">
                  <div class="flex items-center">
                    <div class="w-3 h-3 bg-yellow-500 rounded-full mr-2"></div>
                    <span class="text-sm text-gray-600">Confirmadas</span>
                  </div>
                  <span class="text-sm font-semibold text-gray-900">{{ getStatValue('Citas Hoy') }}</span>
                </div>
              </div>
            </div>

            <!-- Sistema status -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h3 class="text-lg font-semibold text-gray-900 mb-4">
                <svg class="w-5 h-5 inline mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                Estado del Sistema
              </h3>
              <div class="space-y-3">
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Servicio de Citas</span>
                  <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <div class="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                    Activo
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Base de Datos</span>
                  <span class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <div class="w-2 h-2 bg-green-500 rounded-full mr-1"></div>
                    Conectada
                  </span>
                </div>
                <div class="flex items-center justify-between">
                  <span class="text-sm text-gray-600">Última actualización</span>
                  <span class="text-xs text-gray-500">{{ getLastUpdate() }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: ['./dashboard.component.css']
})
export class DashboardComponent implements OnInit {
  
  stats: Stat[] = [
    {
      title: 'Citas Hoy',
      value: '0',
      change: '+12%',
      changeType: 'increase',
      icon: '📅',
      description: 'Citas programadas para hoy',
      color: 'bg-blue-100'
    },
    {
      title: 'Pacientes Registrados',
      value: '1',
      change: '+5%',
      changeType: 'increase',
      icon: '👥',
      description: 'Total de pacientes en el sistema',
      color: 'bg-green-100'
    },
    {
      title: 'Citas Completadas',
      value: '0',
      change: '+8%',
      changeType: 'increase',
      icon: '✅',
      description: 'Consultas finalizadas',
      color: 'bg-purple-100'
    },
    {
      title: 'Citas Pendientes',
      value: '0',
      change: '-3%',
      changeType: 'decrease',
      icon: '⏰',
      description: 'Esperando confirmación',
      color: 'bg-yellow-100'
    }
  ];

  recentAppointments: CitaReciente[] = [];
  loading = true;

  constructor(private citasService: CitasService) { }

  ngOnInit(): void {
    this.cargarMetricas();
    this.cargarCitasRecientes();
  }

  cargarMetricas() {
    // Cargar citas programadas
    this.citasService.obtenerCitasPorEstado('PROGRAMADA').subscribe({
      next: (citas) => {
        this.stats[3].value = citas.length.toString();
      },
      error: (error) => console.error('Error cargando citas programadas:', error)
    });
    
    // Cargar citas completadas
    this.citasService.obtenerCitasPorEstado('COMPLETADA').subscribe({
      next: (citas) => {
        this.stats[2].value = citas.length.toString();
      },
      error: (error) => console.error('Error cargando citas completadas:', error)
    });

    // Cargar citas confirmadas
    this.citasService.obtenerCitasPorEstado('CONFIRMADA').subscribe({
      next: (citas) => {
        this.stats[0].value = citas.length.toString();
      },
      error: (error) => console.error('Error cargando citas confirmadas:', error)
    });
  }

  cargarCitasRecientes() {
    this.citasService.obtenerCitasPorEstado('PROGRAMADA').subscribe({
      next: (citas) => {
        this.recentAppointments = citas.slice(0, 5).map(cita => ({
          id: cita.id,
          paciente: `Paciente ${cita.pacienteId}`,
          medico: `Dr. Médico ${cita.medicoId}`,
          hora: cita.horaInicio,
          estado: cita.estado,
          especialidad: 'Medicina General',
          telefono: '+34 600 000 000'
        }));
        this.loading = false;
      },
      error: (error) => {
        console.error('Error cargando citas recientes:', error);
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    const classes = {
      'EN_CURSO': 'bg-yellow-100 text-yellow-800',
      'PROGRAMADA': 'bg-blue-100 text-blue-800',
      'CONFIRMADA': 'bg-green-100 text-green-800',
      'COMPLETADA': 'bg-purple-100 text-purple-800',
      'CANCELADA': 'bg-red-100 text-red-800'
    };
    return classes[status as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  getStatusLabel(status: string): string {
    const labels = {
      'EN_CURSO': 'En Curso',
      'PROGRAMADA': 'Programada',
      'CONFIRMADA': 'Confirmada',
      'COMPLETADA': 'Completada',
      'CANCELADA': 'Cancelada'
    };
    return labels[status as keyof typeof labels] || status;
  }

  getChangeClass(changeType: 'increase' | 'decrease'): string {
    return changeType === 'increase' ? 'text-green-600' : 'text-red-600';
  }

  getInitials(name: string): string {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  }

  getStatValue(title: string): string {
    const stat = this.stats.find(s => s.title === title);
    return stat ? stat.value : '0';
  }

  getCurrentDate(): string {
    return new Date().toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  getCurrentTime(): string {
    return new Date().toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }

  getLastUpdate(): string {
    return new Date().toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
  }
}