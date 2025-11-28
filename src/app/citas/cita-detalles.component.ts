import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface CitaDetallada {
  id: number;
  nombreMedico: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  tipo: string;
  motivoConsulta: string;
  estado: string;
  especialidad: string;
  consultorio: string;
  centro: string;
  observaciones?: string;
  nombrePaciente: string;
  pacienteId: number;
}

@Component({
  selector: 'app-cita-detalles',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-6xl mx-auto px-6">
        
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <button 
                (click)="volver()"
                class="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
              </button>
              <div>
                <h1 class="text-3xl font-bold text-gray-900">Detalles de la Cita</h1>
                <p class="text-gray-600 mt-1">Información completa de tu cita médica</p>
              </div>
            </div>
            
            <!-- Acciones rápidas -->
            <div *ngIf="cita && puedeGestionarCita(cita.estado)" class="flex space-x-3">
              <button 
                (click)="reprogramarCita()"
                class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                <span>Reprogramar</span>
              </button>
              <button 
                (click)="cancelarCita()"
                class="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors flex items-center space-x-2">
                <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                </svg>
                <span>Cancelar</span>
              </button>
            </div>
          </div>
        </div>

        <!-- Loading state -->
        <div *ngIf="!cita && cargando" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>

        <!-- Error state -->
        <div *ngIf="!cita && !cargando" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.73 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
          </svg>
          <h3 class="mt-2 text-lg font-medium text-gray-900">Cita no encontrada</h3>
          <p class="mt-1 text-sm text-gray-500">La cita que buscas no existe o no tienes permisos para verla.</p>
          <button 
            (click)="volver()"
            class="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            Volver al dashboard
          </button>
        </div>

        <!-- Content when cita is loaded -->
        <div *ngIf="cita">
          
          <!-- Información principal de la cita -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
            <div class="p-6 border-b border-gray-200">
              <div class="flex items-center justify-between">
                <h2 class="text-2xl font-semibold text-gray-900">{{ cita.especialidad }}</h2>
                <span [ngClass]="getStatusClass(cita.estado)" 
                      class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium">
                  {{ mapearEstado(cita.estado) }}
                </span>
              </div>
            </div>
            
            <div class="p-6">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                <!-- Información del médico -->
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                    </svg>
                    Información del Médico
                  </h3>
                  
                  <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div class="flex items-center space-x-4 mb-4">
                      <div class="w-16 h-16 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-full flex items-center justify-center">
                        <span class="text-blue-600 font-semibold text-lg">{{ getInitials(cita.nombreMedico) }}</span>
                      </div>
                      <div>
                        <h4 class="text-xl font-semibold text-blue-900">{{ cita.nombreMedico }}</h4>
                        <p class="text-blue-700">{{ cita.especialidad }}</p>
                      </div>
                    </div>
                    
                    <div class="space-y-3">
                      <div class="flex items-center space-x-3">
                        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"/>
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"/>
                        </svg>
                        <span class="text-blue-800">{{ cita.consultorio || 'Consulta externa' }}</span>
                      </div>
                      <div class="flex items-center space-x-3">
                        <svg class="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-4m-5 0H9m0 0H5m4 0V9a2 2 0 012-2h2a2 2 0 012 2v12"/>
                        </svg>
                        <span class="text-blue-800">{{ cita.centro }}</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <!-- Fecha y hora -->
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                    Fecha y Hora
                  </h3>
                  
                  <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                    <div class="space-y-4">
                      <div>
                        <h4 class="font-semibold text-green-900 mb-2">Fecha de la Cita</h4>
                        <p class="text-2xl font-bold text-green-800">{{ formatearFecha(cita.fecha) }}</p>
                      </div>
                      <div class="grid grid-cols-2 gap-4">
                        <div>
                          <h5 class="font-medium text-green-900">Hora inicio</h5>
                          <p class="text-xl font-semibold text-green-800">{{ cita.horaInicio }}</p>
                        </div>
                        <div>
                          <h5 class="font-medium text-green-900">Hora fin</h5>
                          <p class="text-xl font-semibold text-green-800">{{ cita.horaFin }}</p>
                        </div>
                      </div>
                      
                      <!-- Countdown si la cita está próxima -->
                      <div *ngIf="getDiasParaCita() >= 0 && getDiasParaCita() <= 7" 
                           class="bg-green-100 border border-green-300 rounded-lg p-3">
                        <div class="flex items-center space-x-2">
                          <svg class="w-5 h-5 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"/>
                          </svg>
                          <span class="text-green-800 font-medium">
                            {{ getDiasParaCita() === 0 ? '¡Tu cita es hoy!' : 
                               getDiasParaCita() === 1 ? '¡Tu cita es mañana!' : 
                               'Faltan ' + getDiasParaCita() + ' días' }}
                          </span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Detalles de la consulta -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Detalles de la Consulta</h2>
            </div>
            
            <div class="p-6">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                <!-- Motivo y observaciones -->
                <div class="space-y-6">
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Motivo de la Consulta</h3>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p class="text-gray-700">{{ cita.motivoConsulta }}</p>
                    </div>
                  </div>
                  
                  <div *ngIf="cita.observaciones">
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Observaciones</h3>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <p class="text-gray-700">{{ cita.observaciones }}</p>
                    </div>
                  </div>
                </div>
                
                <!-- Información adicional -->
                <div class="space-y-6">
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Información de la Cita</h3>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4 space-y-3">
                      <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Tipo:</span>
                        <span class="text-gray-900 font-medium">{{ cita.tipo }}</span>
                      </div>
                      <div class="flex justify-between text-sm">
                        <span class="text-gray-600">ID de la cita:</span>
                        <span class="font-mono text-gray-900">#{{ cita.id.toString().padStart(6, '0') }}</span>
                      </div>
                      <div class="flex justify-between text-sm">
                        <span class="text-gray-600">Paciente:</span>
                        <span class="text-gray-900 font-medium">{{ cita.nombrePaciente }}</span>
                      </div>
                      <div class="flex justify-between text-sm">
                        <span class="text-gray-600">ID Paciente:</span>
                        <span class="font-mono text-gray-900">#{{ cita.pacienteId.toString().padStart(6, '0') }}</span>
                      </div>
                    </div>
                  </div>
                  
                  <!-- Estado de la cita -->
                  <div>
                    <h3 class="text-lg font-semibold text-gray-900 mb-3">Estado</h3>
                    <div class="bg-gray-50 border border-gray-200 rounded-lg p-4">
                      <div class="flex items-center space-x-3">
                        <span [ngClass]="getStatusClass(cita.estado)" 
                              class="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium">
                          {{ mapearEstado(cita.estado) }}
                        </span>
                        <span class="text-gray-600 text-sm">{{ getDescripcionEstado(cita.estado) }}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Instrucciones y preparación -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 mb-6">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Instrucciones Importantes</h2>
            </div>
            
            <div class="p-6">
              <div class="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                <!-- Instrucciones generales -->
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <svg class="w-5 h-5 mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                    Instrucciones Generales
                  </h3>
                  <div class="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <ul class="space-y-2">
                      <li class="flex items-start space-x-2">
                        <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="text-blue-800">Llegar 15 minutos antes de la cita</span>
                      </li>
                      <li class="flex items-start space-x-2">
                        <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="text-blue-800">Traer documento de identidad</span>
                      </li>
                      <li class="flex items-start space-x-2">
                        <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="text-blue-800">Traer estudios previos si los tiene</span>
                      </li>
                      <li class="flex items-start space-x-2">
                        <svg class="w-5 h-5 text-blue-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                        </svg>
                        <span class="text-blue-800">Lista de medicamentos actuales</span>
                      </li>
                    </ul>
                  </div>
                </div>
                
                <!-- Contacto -->
                <div>
                  <h3 class="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                    <svg class="w-5 h-5 mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    Información de Contacto
                  </h3>
                  <div class="bg-green-50 border border-green-200 rounded-lg p-4 space-y-3">
                    <div class="flex justify-between">
                      <span class="text-green-700">Recepción:</span>
                      <span class="text-green-800 font-medium">+595 21 234 567</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-green-700">Urgencias:</span>
                      <span class="text-red-600 font-medium">+595 21 234 568</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-green-700">Centro:</span>
                      <span class="text-green-800 font-medium">{{ cita.centro }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Acciones disponibles -->
          <div *ngIf="puedeGestionarCita(cita.estado)" class="bg-white rounded-xl shadow-sm border border-gray-200">
            <div class="p-6 border-b border-gray-200">
              <h2 class="text-xl font-semibold text-gray-900">Acciones Disponibles</h2>
            </div>
            
            <div class="p-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                <!-- Reprogramar -->
                <button 
                  (click)="reprogramarCita()"
                  class="flex items-center justify-center space-x-3 p-4 border border-blue-200 rounded-lg hover:bg-blue-50 transition-colors">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <div class="text-left">
                    <p class="font-medium text-gray-900">Reprogramar</p>
                    <p class="text-sm text-gray-600">Cambiar fecha y hora</p>
                  </div>
                </button>
                
                <!-- Cancelar -->
                <button 
                  (click)="cancelarCita()"
                  class="flex items-center justify-center space-x-3 p-4 border border-red-200 rounded-lg hover:bg-red-50 transition-colors">
                  <svg class="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                  </svg>
                  <div class="text-left">
                    <p class="font-medium text-gray-900">Cancelar</p>
                    <p class="text-sm text-gray-600">Cancelar esta cita</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: []
})
export class CitaDetallesComponent implements OnInit {
  cita: CitaDetallada | null = null;
  citaId: number = 0;
  cargando = true;
  
  private apiUrl = 'http://localhost:8082/api/citas';
  
  constructor(
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {}
  
  ngOnInit(): void {
    // Obtener ID de la cita desde la ruta
    this.citaId = Number(this.route.snapshot.paramMap.get('id'));
    
    // Cargar datos de la cita
    this.cargarDetallesCita();
  }
  
  cargarDetallesCita(): void {
    this.cargando = true;
    
    // Cargar cita desde tu API real
    this.http.get<CitaDetallada>(`${this.apiUrl}/${this.citaId}`).subscribe({
      next: (cita) => {
        this.cita = cita;
        this.cargando = false;
      },
      error: (error: any) => {
        console.error('Error cargando cita:', error);
        this.cargando = false;
        this.cita = null;
      }
    });
  }
  
  getInitials(nombre: string): string {
    return nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }
  
  getStatusClass(estado: string): string {
    switch(estado) {
      case 'PROGRAMADA':
      case 'CONFIRMADA': 
        return 'bg-blue-100 text-blue-800';
      case 'COMPLETADA': 
        return 'bg-green-100 text-green-800';
      case 'CANCELADA': 
        return 'bg-red-100 text-red-800';
      case 'EN_CURSO':
        return 'bg-yellow-100 text-yellow-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  }
  
  mapearEstado(estado: string): string {
    const mapeoEstados: { [key: string]: string } = {
      'PROGRAMADA': 'Programada',
      'CONFIRMADA': 'Confirmada',
      'COMPLETADA': 'Completada',
      'CANCELADA': 'Cancelada',
      'EN_CURSO': 'En Curso'
    };
    return mapeoEstados[estado] || estado;
  }
  
  getDescripcionEstado(estado: string): string {
    const descripciones: { [key: string]: string } = {
      'PROGRAMADA': 'Tu cita está programada y pendiente de confirmación',
      'CONFIRMADA': 'Tu cita ha sido confirmada por el centro médico',
      'COMPLETADA': 'La consulta fue realizada exitosamente',
      'CANCELADA': 'Esta cita fue cancelada',
      'EN_CURSO': 'La consulta está en progreso'
    };
    return descripciones[estado] || '';
  }
  
  puedeGestionarCita(estado: string): boolean {
    return estado === 'PROGRAMADA' || estado === 'CONFIRMADA';
  }
  
  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  getDiasParaCita(): number {
    if (!this.cita) return -1;
    
    const hoy = new Date();
    const fechaCita = new Date(this.cita.fecha);
    const diffTime = fechaCita.getTime() - hoy.getTime();
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    return diffDays;
  }
  
  reprogramarCita(): void {
    if (this.cita) {
      this.router.navigate(['/reprogramar-cita', this.cita.id]);
    }
  }
  
  cancelarCita(): void {
    if (!this.cita) return;
    
    const motivo = prompt(
      `¿Estás seguro de que quieres cancelar tu cita con ${this.cita.nombreMedico} programada para el ${this.formatearFecha(this.cita.fecha)} a las ${this.cita.horaInicio}?\n\nPor favor indica el motivo de la cancelación:`
    );
    
    if (motivo !== null && motivo.trim() !== '') {
      // Llamar a la API para cancelar
      this.http.put(`${this.apiUrl}/${this.cita.id}/cancelar?motivo=${encodeURIComponent(motivo)}`, {}).subscribe({
        next: () => {
          alert(`Tu cita con ${this.cita!.nombreMedico} ha sido cancelada exitosamente.`);
          this.router.navigate(['/patient-dashboard']);
        },
        error: (error: any) => {
          console.error('Error cancelando cita:', error);
          alert('Error al cancelar la cita. Inténtalo nuevamente.');
        }
      });
    }
  }
  
  volver(): void {
    this.router.navigate(['/patient-dashboard']);
  }
}