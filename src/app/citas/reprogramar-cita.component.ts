import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router, ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface CitaExistente {
  id: number;
  nombreMedico: string;
  fecha: string;
  horaInicio: string;
  tipo: string;
  motivoConsulta: string;
  estado: string;
  especialidad: string;
  consultorio: string;
  telefono: string;
}

@Component({
  selector: 'app-reprogramar-cita',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  template: `
    <div class="min-h-screen bg-gray-50 py-8">
      <div class="max-w-4xl mx-auto px-6">
        
        <!-- Header -->
        <div class="mb-8">
          <div class="flex items-center space-x-4 mb-4">
            <button 
              (click)="volver()"
              class="p-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
              <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
              </svg>
            </button>
            <div>
              <h1 class="text-3xl font-bold text-gray-900">Reprogramar Cita</h1>
              <p class="text-gray-600 mt-1">Cambia la fecha y hora de tu cita médica</p>
            </div>
          </div>
        </div>

        <!-- Loading state -->
        <div *ngIf="!citaActual && cargando" class="flex justify-center items-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>

        <!-- Error state -->
        <div *ngIf="!citaActual && !cargando" class="text-center py-12">
          <svg class="mx-auto h-12 w-12 text-red-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.73 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
          </svg>
          <h3 class="mt-2 text-lg font-medium text-gray-900">Cita no encontrada</h3>
          <p class="mt-1 text-sm text-gray-500">La cita que intentas reprogramar no existe o no tienes permisos para modificarla.</p>
          <button 
            (click)="volver()"
            class="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg">
            Volver al dashboard
          </button>
        </div>

        <!-- Content when cita is loaded -->
        <div *ngIf="citaActual">
          
          <!-- Información actual de la cita -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-4">
              <svg class="w-6 h-6 inline mr-2 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>
              </svg>
              Información Actual de la Cita
            </h2>
            
            <div class="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <h3 class="font-semibold text-blue-900 mb-2">Detalles de la Cita</h3>
                  <div class="space-y-2">
                    <div class="flex justify-between">
                      <span class="text-blue-700">Médico:</span>
                      <span class="font-medium text-blue-900">{{ citaActual.nombreMedico }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-blue-700">Especialidad:</span>
                      <span class="font-medium text-blue-900">{{ citaActual.especialidad }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-blue-700">Ubicación:</span>
                      <span class="font-medium text-blue-900">{{ citaActual.consultorio }}</span>
                    </div>
                  </div>
                </div>
                
                <div>
                  <h3 class="font-semibold text-blue-900 mb-2">Fecha y Hora Actual</h3>
                  <div class="space-y-2">
                    <div class="flex justify-between">
                      <span class="text-blue-700">Fecha:</span>
                      <span class="font-medium text-blue-900">{{ formatearFecha(citaActual.fecha) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-blue-700">Hora:</span>
                      <span class="font-medium text-blue-900">{{ citaActual.horaInicio }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-blue-700">Estado:</span>
                      <span class="inline-flex px-2 py-1 rounded-full text-xs font-medium bg-yellow-100 text-yellow-800">
                        {{ mapearEstado(citaActual.estado) }}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
              
              <div *ngIf="citaActual.motivoConsulta" class="mt-4 pt-4 border-t border-blue-200">
                <h3 class="font-semibold text-blue-900 mb-2">Motivo de la Consulta</h3>
                <p class="text-blue-800">{{ citaActual.motivoConsulta }}</p>
              </div>
            </div>
          </div>

          <!-- Formulario de reprogramación -->
          <form [formGroup]="reprogramarForm" (ngSubmit)="onSubmit()">
            
            <!-- Nueva fecha y hora -->
            <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">
                <svg class="w-6 h-6 inline mr-2 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                Seleccionar Nueva Fecha y Hora
              </h2>
              <p class="text-gray-600 mb-6">Elige la nueva fecha y hora para tu cita</p>
              
              <!-- Selector de Nueva Fecha -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">Nueva fecha</label>
                <input 
                  type="date" 
                  formControlName="nuevaFecha"
                  [min]="fechaMinima"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                <div *ngIf="reprogramarForm.get('nuevaFecha')?.invalid && reprogramarForm.get('nuevaFecha')?.touched" 
                     class="mt-1 text-sm text-red-600">
                  Selecciona una fecha válida
                </div>
              </div>
              
              <!-- Selector de Nueva Hora -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">Nueva hora</label>
                <select 
                  formControlName="nuevaHora"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Selecciona una hora</option>
                  <option value="08:00">08:00</option>
                  <option value="08:30">08:30</option>
                  <option value="09:00">09:00</option>
                  <option value="09:30">09:30</option>
                  <option value="10:00">10:00</option>
                  <option value="10:30">10:30</option>
                  <option value="11:00">11:00</option>
                  <option value="11:30">11:30</option>
                  <option value="14:00">14:00</option>
                  <option value="14:30">14:30</option>
                  <option value="15:00">15:00</option>
                  <option value="15:30">15:30</option>
                  <option value="16:00">16:00</option>
                  <option value="16:30">16:30</option>
                  <option value="17:00">17:00</option>
                </select>
              </div>
              
              <!-- Motivo del cambio -->
              <div class="mb-6">
                <label class="block text-sm font-medium text-gray-700 mb-2">
                  Motivo del cambio <span class="text-gray-500">(opcional)</span>
                </label>
                <textarea 
                  formControlName="motivoCambio"
                  rows="3"
                  placeholder="Explica por qué necesitas cambiar la fecha de tu cita..."
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
              </div>
            </div>

            <!-- Comparación lado a lado -->
            <div *ngIf="reprogramarForm.get('nuevaFecha')?.value && reprogramarForm.get('nuevaHora')?.value" 
                 class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
              <h2 class="text-xl font-semibold text-gray-900 mb-4">
                <svg class="w-6 h-6 inline mr-2 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"/>
                </svg>
                Comparación de Cambios
              </h2>
              
              <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                <!-- Cita Actual -->
                <div class="bg-red-50 border border-red-200 rounded-lg p-4">
                  <h3 class="font-semibold text-red-900 mb-3 flex items-center">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"/>
                    </svg>
                    Cita Actual
                  </h3>
                  <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                      <span class="text-red-700">Fecha:</span>
                      <span class="font-medium text-red-900">{{ formatearFecha(citaActual.fecha) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-red-700">Hora:</span>
                      <span class="font-medium text-red-900">{{ citaActual.horaInicio }}</span>
                    </div>
                  </div>
                </div>
                
                <!-- Nueva Cita -->
                <div class="bg-green-50 border border-green-200 rounded-lg p-4">
                  <h3 class="font-semibold text-green-900 mb-3 flex items-center">
                    <svg class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                    </svg>
                    Nueva Cita
                  </h3>
                  <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                      <span class="text-green-700">Fecha:</span>
                      <span class="font-medium text-green-900">{{ formatearFecha(reprogramarForm.get('nuevaFecha')?.value) }}</span>
                    </div>
                    <div class="flex justify-between">
                      <span class="text-green-700">Hora:</span>
                      <span class="font-medium text-green-900">{{ reprogramarForm.get('nuevaHora')?.value }}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Advertencias importantes -->
            <div class="bg-yellow-50 border border-yellow-200 rounded-lg p-4 mb-6">
              <div class="flex items-start space-x-3">
                <svg class="w-6 h-6 text-yellow-600 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.73 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                </svg>
                <div>
                  <h3 class="text-sm font-medium text-yellow-800">Información Importante</h3>
                  <div class="mt-2 text-sm text-yellow-700">
                    <ul class="list-disc list-inside space-y-1">
                      <li>La reprogramación debe ser confirmada por el centro médico</li>
                      <li>Te contactaremos para confirmar la nueva fecha y hora</li>
                      <li>Si necesitas cancelar completamente, hazlo desde tu dashboard</li>
                      <li>Notifica con al menos 24 horas de anticipación</li>
                    </ul>
                  </div>
                </div>
              </div>
            </div>

            <!-- Confirmación -->
            <div class="mb-6">
              <label class="flex items-start space-x-3">
                <input 
                  type="checkbox" 
                  formControlName="confirmaReprogramacion"
                  class="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500">
                <span class="text-sm text-gray-600">
                  Confirmo que quiero reprogramar mi cita y entiendo que este cambio debe ser aprobado por el centro médico.
                </span>
              </label>
            </div>

            <!-- Botones de acción -->
            <div class="flex justify-between items-center bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <button 
                type="button"
                (click)="volver()"
                class="px-6 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors flex items-center space-x-2">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 19l-7-7 7-7"/>
                </svg>
                <span>Cancelar</span>
              </button>
              
              <button 
                type="submit"
                [disabled]="!reprogramarForm.valid || enviando"
                [ngClass]="reprogramarForm.valid && !enviando ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
                class="px-8 py-2 rounded-lg transition-colors flex items-center space-x-2">
                <svg *ngIf="enviando" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                </svg>
                <svg *ngIf="!enviando" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"/>
                </svg>
                <span>{{ enviando ? 'Reprogramando...' : 'Reprogramar Cita' }}</span>
              </button>
            </div>

          </form>
        </div>
      </div>
    </div>
  `,
  styleUrls: []
})
export class ReprogramarCitaComponent implements OnInit {
  reprogramarForm: FormGroup;
  citaActual: CitaExistente | null = null;
  citaId: number = 0;
  enviando = false;
  cargando = true;
  fechaMinima = '';
  
  private apiUrl = 'http://localhost:8082/api/citas';
  
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private http: HttpClient
  ) {
    this.reprogramarForm = this.fb.group({
      nuevaFecha: ['', Validators.required],
      nuevaHora: ['', Validators.required],
      motivoCambio: [''],
      confirmaReprogramacion: [false, Validators.requiredTrue]
    });
  }
  
  ngOnInit(): void {
    // Obtener ID de la cita desde la ruta
    this.citaId = Number(this.route.snapshot.paramMap.get('id'));
    
    // Establecer fecha mínima (mañana)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.fechaMinima = tomorrow.toISOString().split('T')[0];
    
    // Cargar datos de la cita
    this.cargarCitaActual();
  }
  
  cargarCitaActual(): void {
    this.cargando = true;
    
    // Cargar cita desde tu API real
    this.http.get<CitaExistente>(`${this.apiUrl}/${this.citaId}`).subscribe({
      next: (cita) => {
        this.citaActual = cita;
        this.cargando = false;
      },
      error: (error: any) => {
        console.error('Error cargando cita:', error);
        this.cargando = false;
        this.citaActual = null;
      }
    });
  }
  
  mapearEstado(estado: string): string {
    const mapeoEstados: { [key: string]: string } = {
      'PROGRAMADA': 'Programada',
      'CONFIRMADA': 'Confirmada',
      'COMPLETADA': 'Completada',
      'CANCELADA': 'Cancelada'
    };
    return mapeoEstados[estado] || estado;
  }
  
  formatearFecha(fecha: string): string {
    if (!fecha) return '';
    return new Date(fecha).toLocaleDateString('es-ES', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  }
  
  volver(): void {
    this.router.navigate(['/patient-dashboard']);
  }
  
  onSubmit(): void {
    if (this.reprogramarForm.valid && this.citaActual) {
      this.enviando = true;
      
      // Crear request para reprogramar
      const reprogramarData = {
        nuevaFecha: this.reprogramarForm.get('nuevaFecha')?.value,
        nuevaHora: this.reprogramarForm.get('nuevaHora')?.value,
        motivoCambio: this.reprogramarForm.get('motivoCambio')?.value || 'Reprogramación solicitada por el paciente'
      };
      
      // Llamar a la API para reprogramar
      this.http.put(`${this.apiUrl}/${this.citaId}/reprogramar`, reprogramarData).subscribe({
        next: () => {
          this.enviando = false;
          alert('¡Solicitud de reprogramación enviada! Te contactaremos pronto para confirmar la nueva fecha y hora.');
          this.router.navigate(['/patient-dashboard']);
        },
        error: (error: any) => {
          console.error('Error reprogramando cita:', error);
          this.enviando = false;
          alert('Error al reprogramar la cita. Inténtalo nuevamente.');
        }
      });
    }
  }
}