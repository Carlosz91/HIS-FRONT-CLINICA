import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { HttpClient } from '@angular/common/http';

interface CrearCitaRequest {
  pacienteId: number;
  medicoId: number;
  centroId: number;
  especialidadId: number;
  consultorioId?: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  tipo: string;
  motivoConsulta: string;
}

@Component({
  selector: 'app-solicitar-cita',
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
              <h1 class="text-3xl font-bold text-gray-900">Solicitar Nueva Cita</h1>
              <p class="text-gray-600 mt-1">Completa el formulario para solicitar tu cita médica</p>
            </div>
          </div>
        </div>

        <form [formGroup]="citaForm" (ngSubmit)="onSubmit()">
          
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6">Información de la Cita</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <!-- Especialidad -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Especialidad</label>
                <select 
                  formControlName="especialidadId"
                  (change)="onEspecialidadChange($event)"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Selecciona una especialidad</option>
                  <option value="1">Medicina General</option>
                  <option value="2">Cardiología</option>
                  <option value="3">Dermatología</option>
                  <option value="4">Neurología</option>
                  <option value="5">Pediatría</option>
                  <option value="6">Ginecología</option>
                </select>
              </div>

              <!-- Médico -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Médico</label>
                <select 
                  formControlName="medicoId"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Selecciona un médico</option>
                  <option *ngFor="let medico of medicosFiltrados" [value]="medico.id">
                    {{ medico.nombre }} - {{ medico.consultorio }}
                  </option>
                </select>
                <p class="text-xs text-gray-500 mt-1">Selecciona primero una especialidad para ver los médicos disponibles</p>
              </div>

              <!-- Fecha -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Fecha de la cita</label>
                <input 
                  type="date" 
                  formControlName="fecha"
                  [min]="fechaMinima"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              </div>

              <!-- Hora -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Hora de inicio</label>
                <select 
                  formControlName="horaInicio"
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

              <!-- Tipo de consulta -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de consulta</label>
                <select 
                  formControlName="tipo"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Selecciona el tipo</option>
                  <option value="CONSULTA">Consulta</option>
                  <option value="CONTROL">Control</option>
                  <option value="URGENCIA">Urgencia</option>
                  <option value="SEGUIMIENTO">Seguimiento</option>
                </select>
              </div>

              <!-- Centro -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Centro médico</label>
                <select 
                  formControlName="centroId"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">Selecciona el centro</option>
                  <option value="1">Centro Principal</option>
                  <option value="2">Sucursal Norte</option>
                  <option value="3">Sucursal Sur</option>
                </select>
              </div>
            </div>

            <!-- Motivo de la consulta -->
            <div class="mt-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Motivo de la consulta</label>
              <textarea 
                formControlName="motivoConsulta"
                rows="4"
                placeholder="Describe brevemente el motivo de tu consulta..."
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"></textarea>
            </div>
          </div>

          <!-- Información del paciente -->
          <div class="bg-blue-50 border border-blue-200 rounded-xl p-6 mb-6">
            <h3 class="text-lg font-semibold text-blue-900 mb-4">Información del Paciente</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p class="text-sm text-blue-700">Nombre del paciente:</p>
                <p class="text-blue-900 font-medium">{{ nombrePaciente }}</p>
              </div>
              <div>
                <p class="text-sm text-blue-700">ID del paciente:</p>
                <p class="text-blue-900 font-medium">#{{ pacienteId.toString().padStart(6, '0') }}</p>
              </div>
            </div>
          </div>

          <!-- Resumen de la solicitud -->
          <div *ngIf="citaForm.valid" class="bg-gray-50 rounded-xl p-6 mb-6">
            <h3 class="text-lg font-semibold text-gray-900 mb-4">Resumen de la Solicitud</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-gray-600">Fecha:</span>
                  <span class="font-medium">{{ formatearFecha(citaForm.get('fecha')?.value) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Hora:</span>
                  <span class="font-medium">{{ citaForm.get('horaInicio')?.value }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Tipo:</span>
                  <span class="font-medium">{{ citaForm.get('tipo')?.value }}</span>
                </div>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-gray-600">Especialidad:</span>
                  <span class="font-medium">{{ getEspecialidadNombre() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Médico:</span>
                  <span class="font-medium">{{ getMedicoNombre() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-gray-600">Centro:</span>
                  <span class="font-medium">{{ getCentroNombre() }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Términos y condiciones -->
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <label class="flex items-start space-x-3">
              <input 
                type="checkbox" 
                formControlName="aceptaTerminos"
                class="mt-1 rounded border-gray-300 text-blue-600 focus:ring-blue-500">
              <span class="text-sm text-gray-600">
                Acepto los términos y condiciones. Entiendo que esta es una solicitud de cita que debe ser confirmada por el centro médico. Me comprometo a llegar puntualmente a la cita y a notificar con anticipación cualquier cancelación.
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
              [disabled]="!citaForm.valid || enviando"
              [ngClass]="citaForm.valid && !enviando ? 'bg-green-600 hover:bg-green-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
              class="px-8 py-2 rounded-lg transition-colors flex items-center space-x-2">
              <svg *ngIf="enviando" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              <svg *ngIf="!enviando" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
              </svg>
              <span>{{ enviando ? 'Enviando solicitud...' : 'Enviar Solicitud' }}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styleUrls: []
})
export class SolicitarCitaComponent implements OnInit {
  citaForm: FormGroup;
  enviando = false;
  fechaMinima = '';
  pacienteId = 1;
  nombrePaciente = 'Paciente';
  medicosFiltrados: any[] = [];
  
  private apiUrl = 'http://localhost:8082/api/citas';
  
  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient
  ) {
    this.citaForm = this.fb.group({
      especialidadId: ['', Validators.required],
      medicoId: ['', [Validators.required, Validators.min(1)]],
      centroId: ['', Validators.required],
      fecha: ['', Validators.required],
      horaInicio: ['', Validators.required],
      tipo: ['', Validators.required],
      motivoConsulta: ['', [Validators.required, Validators.minLength(10)]],
      aceptaTerminos: [false, Validators.requiredTrue]
    });
  }
  
  ngOnInit(): void {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.fechaMinima = tomorrow.toISOString().split('T')[0];
    
    this.obtenerDatosUsuario();
  }
  
  obtenerDatosUsuario(): void {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      const user = JSON.parse(userData);
      this.nombrePaciente = user.name || 'Paciente';
      this.pacienteId = user.id || 1;
    }
  }
  
  onEspecialidadChange(event: any): void {
    const especialidadId = Number(event.target.value);
    if (especialidadId) {
      // Datos estáticos de médicos por especialidad
      const medicosPorEspecialidad: { [key: number]: any[] } = {
        1: [
          { id: 1, nombre: 'Dr. Juan Pérez', consultorio: 'Consulta 101' },
          { id: 2, nombre: 'Dra. Ana García', consultorio: 'Consulta 102' }
        ],
        2: [
          { id: 3, nombre: 'Dr. Carlos López', consultorio: 'Consulta 201' },
          { id: 4, nombre: 'Dra. María Rodríguez', consultorio: 'Consulta 202' }
        ],
        3: [
          { id: 5, nombre: 'Dr. Luis Martínez', consultorio: 'Consulta 301' },
          { id: 6, nombre: 'Dra. Carmen Fernández', consultorio: 'Consulta 302' }
        ],
        4: [
          { id: 7, nombre: 'Dr. Roberto Díaz', consultorio: 'Consulta 401' }
        ],
        5: [
          { id: 8, nombre: 'Dra. Patricia Vega', consultorio: 'Consulta 501' },
          { id: 9, nombre: 'Dr. Miguel Torres', consultorio: 'Consulta 502' }
        ],
        6: [
          { id: 10, nombre: 'Dra. Silvia Morales', consultorio: 'Consulta 601' }
        ]
      };
      
      this.medicosFiltrados = medicosPorEspecialidad[especialidadId] || [];
      
      // Resetear médico seleccionado
      this.citaForm.patchValue({ medicoId: '' });
    } else {
      this.medicosFiltrados = [];
    }
  }
  
  getEspecialidadNombre(): string {
    const especialidades: { [key: string]: string } = {
      '1': 'Medicina General',
      '2': 'Cardiología',
      '3': 'Dermatología',
      '4': 'Neurología',
      '5': 'Pediatría',
      '6': 'Ginecología'
    };
    const id = this.citaForm.get('especialidadId')?.value;
    return especialidades[id] || '';
  }
  
  getMedicoNombre(): string {
    const medicoId = this.citaForm.get('medicoId')?.value;
    const medico = this.medicosFiltrados.find(m => m.id == medicoId);
    return medico ? medico.nombre : '';
  }
  
  getCentroNombre(): string {
    const centros: { [key: string]: string } = {
      '1': 'Centro Principal',
      '2': 'Sucursal Norte',
      '3': 'Sucursal Sur'
    };
    const id = this.citaForm.get('centroId')?.value;
    return centros[id] || '';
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
  
  calcularHoraFin(horaInicio: string): string {
    const [hora, minutos] = horaInicio.split(':').map(Number);
    const fecha = new Date();
    fecha.setHours(hora, minutos + 30, 0, 0);
    return fecha.toTimeString().substring(0, 5);
  }
  
  volver(): void {
    this.router.navigate(['/patient-dashboard']);
  }
  
  onSubmit(): void {
    if (this.citaForm.valid) {
      this.enviando = true;
      
      const request: CrearCitaRequest = {
        pacienteId: this.pacienteId,
        medicoId: Number(this.citaForm.get('medicoId')?.value),
        centroId: Number(this.citaForm.get('centroId')?.value),
        especialidadId: Number(this.citaForm.get('especialidadId')?.value),
        fecha: this.citaForm.get('fecha')?.value,
        horaInicio: this.citaForm.get('horaInicio')?.value,
        horaFin: this.calcularHoraFin(this.citaForm.get('horaInicio')?.value),
        tipo: this.citaForm.get('tipo')?.value,
        motivoConsulta: this.citaForm.get('motivoConsulta')?.value
      };

      // Llamada directa al API usando HttpClient
      this.http.post(this.apiUrl, request).subscribe({
        next: () => {
          this.enviando = false;
          alert('¡Cita solicitada exitosamente! Te contactaremos pronto para confirmar.');
          this.router.navigate(['/patient-dashboard']);
        },
        error: (error: any) => {
          console.error('Error creando cita:', error);
          this.enviando = false;
          alert('Error al solicitar la cita. Por favor inténtalo nuevamente.');
        }
      });
    }
  }
}