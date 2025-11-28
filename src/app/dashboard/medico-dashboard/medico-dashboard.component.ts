import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';

interface CitaMedica {
  id: number;
  paciente: string;
  hora: string;
  estado: 'programada' | 'en-progreso' | 'completada' | 'no-asistio';
  telefono: string;
  motivo: string;
  duracion: number;
}

@Component({
  selector: 'app-medico-dashboard',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header del médico -->
      <div class="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">👩‍⚕️</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900">Dashboard Médico</h1>
                <p class="text-gray-600">Dr. {{ userName }} - {{ especialidad }}</p>
              </div>
            </div>
            <div class="text-right">
              <p class="text-sm text-gray-500">{{ currentDate }}</p>
              <p class="text-lg font-semibold text-gray-900">{{ currentTime }}</p>
            </div>
          </div>
        </div>
      </div>

      <div class="px-6">
        <!-- Métricas rápidas -->
        <div class="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="flex items-center">
              <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Total Hoy</p>
                <p class="text-2xl font-bold text-gray-900">{{ getTotalCitas() }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="flex items-center">
              <div class="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Completadas</p>
                <p class="text-2xl font-bold text-gray-900">{{ getCitasCompletadas() }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="flex items-center">
              <div class="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">Pendientes</p>
                <p class="text-2xl font-bold text-gray-900">{{ getCitasPendientes() }}</p>
              </div>
            </div>
          </div>

          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
            <div class="flex items-center">
              <div class="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                <svg class="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 10V3L4 14h7v7l9-11h-7z"/>
                </svg>
              </div>
              <div class="ml-4">
                <p class="text-sm font-medium text-gray-500">En Progreso</p>
                <p class="text-2xl font-bold text-gray-900">{{ getCitasEnProgreso() }}</p>
              </div>
            </div>
          </div>
        </div>

        <!-- Citas del día -->
        <div class="bg-white rounded-xl shadow-sm border border-gray-200">
          <div class="px-6 py-4 border-b border-gray-200">
            <div class="flex items-center justify-between">
              <h2 class="text-xl font-semibold text-gray-900">
                <svg class="w-5 h-5 inline mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                Agenda del Día
              </h2>
              <span class="text-sm text-gray-500">{{ currentDate }}</span>
            </div>
          </div>

          <div class="divide-y divide-gray-200">
            <div *ngFor="let cita of citasDelDia; let i = index" 
                 class="px-6 py-4 hover:bg-gray-50 transition-colors">
              <div class="flex items-center justify-between">
                <div class="flex items-center space-x-4">
                  <!-- Hora -->
                  <div class="text-center min-w-0 flex-shrink-0">
                    <p class="text-lg font-bold text-gray-900">{{ cita.hora }}</p>
                    <p class="text-xs text-gray-500">{{ cita.duracion }}min</p>
                  </div>

                  <!-- Información del paciente -->
                  <div class="min-w-0 flex-1">
                    <p class="text-lg font-semibold text-gray-900 truncate">{{ cita.paciente }}</p>
                    <p class="text-sm text-gray-600 truncate">{{ cita.motivo }}</p>
                    <p class="text-xs text-gray-500">📞 {{ cita.telefono }}</p>
                  </div>

                  <!-- Estado -->
                  <div class="flex-shrink-0">
                    <span [ngClass]="getEstadoClass(cita.estado)" 
                          class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium">
                      {{ getEstadoLabel(cita.estado) }}
                    </span>
                  </div>
                </div>

                <!-- Acciones -->
                <div class="flex items-center space-x-2 ml-4">
                  <button *ngIf="cita.estado === 'programada'"
                          (click)="iniciarConsulta(cita)"
                          class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14.828 14.828a4 4 0 01-5.656 0M9 10h1m4 0h1m-6 4h8m2-10a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Iniciar
                  </button>

                  <button *ngIf="cita.estado === 'en-progreso'"
                          (click)="completarConsulta(cita)"
                          class="inline-flex items-center px-3 py-2 border border-transparent text-sm leading-4 font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors">
                    <svg class="w-4 h-4 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Completar
                  </button>

                  <button *ngIf="cita.estado === 'programada'"
                          (click)="marcarNoAsistio(cita)"
                          class="inline-flex items-center px-2 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                  </button>

                  <button (click)="verHistorial(cita)"
                          class="inline-flex items-center px-2 py-2 border border-gray-300 text-sm leading-4 font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors">
                    <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
                    </svg>
                  </button>
                </div>
              </div>
            </div>

            <!-- Mensaje cuando no hay citas -->
            <div *ngIf="citasDelDia.length === 0" class="px-6 py-8 text-center">
              <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
              </svg>
              <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas programadas</h3>
              <p class="mt-1 text-sm text-gray-500">Disfruta de tu día libre.</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styles: [`
    .transition-colors {
      transition: background-color 0.2s ease-in-out, color 0.2s ease-in-out;
    }
  `]
})
export class MedicoDashboardComponent implements OnInit {
  userName = 'Juan Martínez';
  especialidad = 'Cardiología';
  currentTime = '';
  currentDate = '';

  citasDelDia: CitaMedica[] = [
    {
      id: 1,
      paciente: 'Ana García López',
      hora: '09:00',
      estado: 'completada',
      telefono: '+34 666 123 456',
      motivo: 'Consulta de seguimiento cardiológico',
      duracion: 30
    },
    {
      id: 2,
      paciente: 'Carlos Ruiz Mendez',
      hora: '09:30',
      estado: 'en-progreso',
      telefono: '+34 677 234 567',
      motivo: 'Electrocardiograma y revisión',
      duracion: 45
    },
    {
      id: 3,
      paciente: 'María Fernández Silva',
      hora: '10:15',
      estado: 'programada',
      telefono: '+34 688 345 678',
      motivo: 'Primera consulta - dolor en el pecho',
      duracion: 30
    },
    {
      id: 4,
      paciente: 'Luis Rodríguez Pérez',
      hora: '11:00',
      estado: 'programada',
      telefono: '+34 699 456 789',
      motivo: 'Control post-operatorio',
      duracion: 20
    },
    {
      id: 5,
      paciente: 'Elena Morales Castro',
      hora: '11:30',
      estado: 'programada',
      telefono: '+34 611 567 890',
      motivo: 'Revisión de medicación',
      duracion: 15
    }
  ];

  constructor() {
    console.log('MedicoDashboardComponent - Versión completa cargada');
  }

  ngOnInit(): void {
    this.updateTime();
    // Actualizar la hora cada minuto
    setInterval(() => {
      this.updateTime();
    }, 60000);
  }

  private updateTime(): void {
    const now = new Date();
    this.currentTime = now.toLocaleTimeString('es-ES', { 
      hour: '2-digit', 
      minute: '2-digit' 
    });
    this.currentDate = now.toLocaleDateString('es-ES', { 
      weekday: 'long', 
      year: 'numeric', 
      month: 'long', 
      day: 'numeric' 
    });
  }

  getTotalCitas(): number {
    return this.citasDelDia.length;
  }

  getCitasCompletadas(): number {
    return this.citasDelDia.filter(cita => cita.estado === 'completada').length;
  }

  getCitasPendientes(): number {
    return this.citasDelDia.filter(cita => cita.estado === 'programada').length;
  }

  getCitasEnProgreso(): number {
    return this.citasDelDia.filter(cita => cita.estado === 'en-progreso').length;
  }

  getEstadoClass(estado: string): string {
    const classes = {
      'programada': 'bg-blue-100 text-blue-800',
      'en-progreso': 'bg-yellow-100 text-yellow-800',
      'completada': 'bg-green-100 text-green-800',
      'no-asistio': 'bg-red-100 text-red-800'
    };
    return classes[estado as keyof typeof classes] || 'bg-gray-100 text-gray-800';
  }

  getEstadoLabel(estado: string): string {
    const labels = {
      'programada': 'Programada',
      'en-progreso': 'En Progreso',
      'completada': 'Completada',
      'no-asistio': 'No Asistió'
    };
    return labels[estado as keyof typeof labels] || estado;
  }

  iniciarConsulta(cita: CitaMedica): void {
    cita.estado = 'en-progreso';
    console.log(`Iniciando consulta para ${cita.paciente}`);
    // Aquí integrarías con tu servicio de citas
  }

  completarConsulta(cita: CitaMedica): void {
    cita.estado = 'completada';
    console.log(`Consulta completada para ${cita.paciente}`);
    // Aquí integrarías con tu servicio de citas
  }

  marcarNoAsistio(cita: CitaMedica): void {
    cita.estado = 'no-asistio';
    console.log(`Marcando como no asistió: ${cita.paciente}`);
    // Aquí integrarías con tu servicio de citas
  }

  verHistorial(cita: CitaMedica): void {
    console.log(`Viendo historial de ${cita.paciente}`);
    // Aquí navegarías al historial del paciente
  }
}