import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { CitasService, Cita } from '../core/services/citas.service';

interface CitaPaciente {
  id: number;
  doctor: string;
  fecha: string;
  hora: string;
  tipo: string;
  motivo: string;
  estado: string;
  especialidad: string;
  ubicacion: string;
  telefono?: string;
  preparacion?: string;
}

@Component({
  selector: 'app-pacientes',
  standalone: true,
  imports: [CommonModule],
  template: `
    <div class="min-h-screen bg-gray-50">
      <!-- Header del Paciente -->
      <div class="bg-white shadow-sm border-b border-gray-200 mb-6">
        <div class="px-6 py-4">
          <div class="flex items-center justify-between">
            <div class="flex items-center space-x-4">
              <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                <span class="text-white text-xl">🏥</span>
              </div>
              <div>
                <h1 class="text-2xl font-bold text-gray-900">{{ title }}</h1>
                <p class="text-gray-600">Bienvenido, {{ nombrePaciente }}</p>
              </div>
            </div>
            <div class="flex items-center space-x-4">
              <!-- Botón Solicitar Nueva Cita -->
              <button 
                (click)="solicitarNuevaCita()"
                class="bg-gradient-to-r from-blue-500 to-cyan-500 hover:from-blue-600 hover:to-cyan-600 text-white px-6 py-2 rounded-lg font-medium transition-all duration-200 flex items-center space-x-2 shadow-sm">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                </svg>
                <span>Nueva Cita</span>
              </button>
              <div class="text-right">
                <p class="text-sm text-gray-500">{{ getCurrentDate() }}</p>
                <p class="text-lg font-semibold text-gray-900">{{ getCurrentTime() }}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div class="px-6">
        
        <!-- Loading state -->
        <div *ngIf="cargando" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>

        <!-- Content when loaded -->
        <div *ngIf="!cargando">
          <!-- Métricas del paciente -->
          <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div class="flex items-center">
                <div class="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                  <svg class="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                </div>
                <div class="ml-4">
                  <p class="text-sm font-medium text-gray-500">Total Citas</p>
                  <p class="text-2xl font-bold text-gray-900">{{ stats.totalCitas }}</p>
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
                  <p class="text-2xl font-bold text-gray-900">{{ stats.citasCompletadas }}</p>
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
                  <p class="text-2xl font-bold text-gray-900">{{ stats.citasPendientes }}</p>
                </div>
              </div>
            </div>
          </div>

          <!-- Contenido principal -->
          <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            <!-- Próxima cita destacada -->
            <div class="lg:col-span-2">
              <!-- Próxima Cita -->
              <div *ngIf="proximaCita" class="bg-gradient-to-r from-blue-500 to-cyan-500 rounded-xl shadow-lg p-6 mb-6 text-white">
                <div class="flex items-center justify-between">
                  <div>
                    <h3 class="text-lg font-semibold mb-2">
                      <svg class="w-5 h-5 inline mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fill-rule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-12a1 1 0 10-2 0v4a1 1 0 00.293.707l2.828 2.829a1 1 0 101.415-1.415L11 9.586V6z" clip-rule="evenodd"/>
                      </svg>
                      Próxima Cita
                    </h3>
                    <p class="text-2xl font-bold">{{ proximaCita.doctor }}</p>
                    <p class="text-blue-100">{{ proximaCita.tipo }}</p>
                    <p class="text-sm text-blue-100 mt-1">{{ proximaCita.motivo }}</p>
                  </div>
                  <div class="text-right">
                    <p class="text-lg font-semibold">{{ formatearFecha(proximaCita.fecha) }}</p>
                    <p class="text-2xl font-bold">{{ proximaCita.hora }}</p>
                    <p class="text-sm text-blue-100">{{ getUbicacion(proximaCita) }}</p>
                  </div>
                </div>
                <div class="mt-4 flex space-x-3">
                  <button 
                    (click)="reprogramarCita(proximaCita)"
                    class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                    Reprogramar
                  </button>
                  <button 
                    (click)="cancelarCita(proximaCita)"
                    class="bg-red-500/20 hover:bg-red-500/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                    Cancelar
                  </button>
                  <button class="bg-white/20 hover:bg-white/30 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    <svg class="w-4 h-4 inline mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                    </svg>
                    Llamar al consultorio
                  </button>
                </div>
              </div>

              <!-- Historial de citas -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-200">
                <div class="px-6 py-4 border-b border-gray-200">
                  <h2 class="text-xl font-semibold text-gray-900">
                    <svg class="w-5 h-5 inline mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                    </svg>
                    Historial de Citas
                  </h2>
                </div>

                <div class="divide-y divide-gray-200">
                  <div *ngFor="let cita of misCitas" 
                       class="px-6 py-4 hover:bg-gray-50 transition-colors">
                    <div class="flex items-center justify-between">
                      <div class="flex items-center space-x-4">
                        <div class="w-10 h-10 bg-gradient-to-r from-blue-100 to-cyan-100 rounded-lg flex items-center justify-center">
                          <span class="text-sm font-medium text-blue-600">{{ getDocInitials(cita.doctor) }}</span>
                        </div>
                        <div>
                          <p class="text-lg font-semibold text-gray-900">{{ cita.doctor }}</p>
                          <p class="text-sm text-gray-600">{{ cita.tipo }}</p>
                          <p class="text-xs text-gray-500">{{ cita.motivo }}</p>
                        </div>
                      </div>
                      <div class="text-right">
                        <p class="text-sm font-medium text-gray-900">{{ formatearFecha(cita.fecha) }}</p>
                        <p class="text-lg font-semibold text-gray-900">{{ cita.hora }}</p>
                        <span [ngClass]="getStatusClass(cita.estado)" 
                              class="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium mt-1">
                          {{ getStatusLabel(cita.estado) }}
                        </span>
                        <!-- Botones de acción para cada cita -->
                        <div *ngIf="puedeGestionarCita(cita.estado)" class="flex space-x-2 mt-2">
                          <button 
                            (click)="reprogramarCita(cita)"
                            class="text-blue-600 hover:text-blue-800 text-xs font-medium">
                            Reprogramar
                          </button>
                          <button 
                            (click)="cancelarCita(cita)"
                            class="text-red-600 hover:text-red-800 text-xs font-medium">
                            Cancelar
                          </button>
                          <button 
                            (click)="verDetallesCita(cita)"
                            class="text-gray-600 hover:text-gray-800 text-xs font-medium">
                            Ver detalles
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div *ngIf="misCitas.length === 0" class="px-6 py-8 text-center">
                    <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                    </svg>
                    <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas registradas</h3>
                    <p class="mt-1 text-sm text-gray-500">
                      <button 
                        (click)="solicitarNuevaCita()"
                        class="text-blue-600 hover:text-blue-800 font-medium">
                        Haz clic aquí para solicitar tu primera cita
                      </button>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <!-- Panel lateral -->
            <div class="space-y-6">
              
              <!-- Sin próxima cita -->
              <div *ngIf="!proximaCita" class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div class="text-center">
                  <svg class="mx-auto h-12 w-12 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                  </svg>
                  <h3 class="mt-2 text-sm font-medium text-gray-900">No hay citas próximas</h3>
                  <p class="mt-1 text-sm text-gray-500 mb-4">¿Necesitas programar una nueva cita?</p>
                  <button 
                    (click)="solicitarNuevaCita()"
                    class="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors">
                    Solicitar Cita
                  </button>
                </div>
              </div>

              <!-- Información de contacto -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">
                  <svg class="w-5 h-5 inline mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                  </svg>
                  Contactos Importantes
                </h3>
                <div class="space-y-3">
                  <div class="flex items-center justify-between">
                    <span class="text-sm text-gray-600">Recepción</span>
                    <span class="text-sm font-medium text-gray-900">+595 21 234 567</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm text-gray-600">Urgencias</span>
                    <span class="text-sm font-medium text-red-600">+595 21 234 568</span>
                  </div>
                  <div class="flex items-center justify-between">
                    <span class="text-sm text-gray-600">Laboratorio</span>
                    <span class="text-sm font-medium text-gray-900">+595 21 234 569</span>
                  </div>
                </div>
              </div>

              <!-- Información del paciente -->
              <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h3 class="text-lg font-semibold text-gray-900 mb-4">
                  <svg class="w-5 h-5 inline mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z"/>
                  </svg>
                  Mi Información
                </h3>
                <div class="space-y-3">
                  <div>
                    <p class="text-sm text-gray-500">Nombre</p>
                    <p class="text-sm font-medium text-gray-900">{{ nombrePaciente }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">ID Paciente</p>
                    <p class="text-sm font-medium text-gray-900">#{{ pacienteId.toString().padStart(6, '0') }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">Última visita</p>
                    <p class="text-sm font-medium text-gray-900">{{ getUltimaVisita() }}</p>
                  </div>
                  <div>
                    <p class="text-sm text-gray-500">Próxima revisión</p>
                    <p class="text-sm font-medium text-gray-900">{{ getProximaRevision() }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  styleUrls: []
})
export class PacientesComponent implements OnInit {
  title = 'Mis Citas Médicas';
  nombrePaciente = 'Paciente';
  pacienteId = 1; // Este debe venir del usuario logueado
  cargando = true;
  
  stats = {
    totalCitas: 0,
    citasCompletadas: 0,
    citasPendientes: 0
  };
  
  proximaCita: CitaPaciente | null = null;
  misCitas: CitaPaciente[] = [];
  
  constructor(
    private router: Router,
    private citasService: CitasService
  ) {}
  
  ngOnInit(): void {
    this.cargarDatosUsuario();
    this.cargarCitasPaciente();
  }
  
  cargarDatosUsuario(): void {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      const user = JSON.parse(userData);
      this.nombrePaciente = user.name || 'Juan Pérez Paciente';
      this.pacienteId = user.id || 1;
    }
  }
  
  cargarCitasPaciente(): void {
    this.cargando = true;
    
    // Cargar citas del paciente desde la BD
    this.citasService.obtenerCitasPorPaciente(this.pacienteId).subscribe({
      next: (citas: Cita[]) => {
        // Convertir formato de BD al formato del componente
        this.misCitas = citas.map(cita => this.convertirCita(cita));
        
        // Calcular estadísticas
        this.calcularStats();
        
        // Encontrar próxima cita
        this.encontrarProximaCita();
        
        this.cargando = false;
      },
      error: (error) => {
        console.error('Error cargando citas:', error);
        this.cargando = false;
        // Fallback a datos vacíos
        this.misCitas = [];
        this.calcularStats();
      }
    });
  }
  
  // Convertir formato de cita de BD al formato del componente
  convertirCita(citaBD: Cita): CitaPaciente {
    return {
      id: citaBD.id,
      doctor: citaBD.nombreMedico,
      fecha: citaBD.fecha,
      hora: citaBD.horaInicio.substring(0, 5), // Quitar segundos (09:00:00 -> 09:00)
      tipo: citaBD.especialidad,
      motivo: citaBD.motivoConsulta || 'Sin motivo especificado',
      estado: this.mapearEstado(citaBD.estado),
      especialidad: citaBD.especialidad,
      ubicacion: citaBD.consultorio || citaBD.centro,
      telefono: '(021) 123-456' // Placeholder - debe venir de BD
    };
  }
  
  // Mapear estados de BD a estados del componente
  mapearEstado(estadoBD: string): string {
    const mapeoEstados: { [key: string]: string } = {
      'PROGRAMADA': 'programada',
      'CONFIRMADA': 'programada',
      'COMPLETADA': 'completada',
      'CANCELADA': 'cancelada',
      'EN_CURSO': 'en_curso'
    };
    return mapeoEstados[estadoBD] || estadoBD.toLowerCase();
  }
  
  calcularStats(): void {
    this.stats.totalCitas = this.misCitas.length;
    this.stats.citasCompletadas = this.misCitas.filter(c => c.estado === 'completada').length;
    this.stats.citasPendientes = this.misCitas.filter(c => 
      c.estado === 'programada' || c.estado === 'confirmada'
    ).length;
  }
  
  encontrarProximaCita(): void {
    const citasPendientes = this.misCitas
      .filter(c => c.estado === 'programada' || c.estado === 'confirmada')
      .sort((a, b) => new Date(a.fecha + ' ' + a.hora).getTime() - new Date(b.fecha + ' ' + b.hora).getTime());
    
    this.proximaCita = citasPendientes.length > 0 ? citasPendientes[0] : null;
  }
  
  // ================================
  // MÉTODOS PARA GESTIÓN DE CITAS
  // ================================
  
  solicitarNuevaCita(): void {
    this.router.navigate(['/solicitar-cita']);
  }
  
  reprogramarCita(cita: CitaPaciente): void {
    if (confirm(`¿Estás seguro de que quieres reprogramar tu cita con ${cita.doctor}?`)) {
      this.router.navigate(['/reprogramar-cita', cita.id]);
    }
  }
  
  cancelarCita(cita: CitaPaciente): void {
    const motivo = prompt(
      `¿Estás seguro de que quieres cancelar tu cita con ${cita.doctor} programada para el ${this.formatearFecha(cita.fecha)} a las ${cita.hora}?\n\nPor favor indica el motivo de la cancelación:`
    );
    
    if (motivo !== null && motivo.trim() !== '') {
      // Llamar al servicio para cancelar
      this.citasService.cancelarCita(cita.id, motivo).subscribe({
        next: () => {
          alert(`Tu cita con ${cita.doctor} ha sido cancelada exitosamente.`);
          // Recargar las citas
          this.cargarCitasPaciente();
        },
        error: (error) => {
          console.error('Error cancelando cita:', error);
          alert('Error al cancelar la cita. Inténtalo nuevamente.');
        }
      });
    }
  }
  
  verDetallesCita(cita: CitaPaciente): void {
    this.router.navigate(['/cita-detalles', cita.id]);
  }
  
  // ================================
  // MÉTODOS UTILITARIOS
  // ================================
  
  puedeGestionarCita(estado: string): boolean {
    return estado === 'programada' || estado === 'confirmada';
  }
  
  formatearFecha(fecha: string): string {
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  getStatusClass(estado: string): string {
    switch(estado) {
      case 'programada':
      case 'confirmada': 
        return 'bg-blue-100 text-blue-800';
      case 'completada': 
        return 'bg-green-100 text-green-800';
      case 'cancelada': 
        return 'bg-red-100 text-red-800';
      case 'en_curso':
        return 'bg-yellow-100 text-yellow-800';
      default: 
        return 'bg-gray-100 text-gray-800';
    }
  }

  getStatusLabel(estado: string): string {
    const labels = {
      'programada': 'Programada',
      'confirmada': 'Confirmada',
      'completada': 'Completada',
      'cancelada': 'Cancelada',
      'en_curso': 'En Curso'
    };
    return labels[estado as keyof typeof labels] || estado;
  }

  getDocInitials(nombre: string): string {
    return nombre.split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }

  getUbicacion(cita: CitaPaciente): string {
    return cita.ubicacion || 'Consulta externa';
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

  getUltimaVisita(): string {
    const completadas = this.misCitas.filter(c => c.estado === 'completada');
    if (completadas.length > 0) {
      const ultima = completadas.sort((a, b) => 
        new Date(b.fecha).getTime() - new Date(a.fecha).getTime()
      )[0];
      return this.formatearFecha(ultima.fecha);
    }
    return 'No hay visitas registradas';
  }

  getProximaRevision(): string {
    return this.proximaCita ? this.formatearFecha(this.proximaCita.fecha) : 'No programada';
  }
}