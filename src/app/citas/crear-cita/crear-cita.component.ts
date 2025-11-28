// crear-cita.component.ts - VERSIÓN FINAL SIMPLIFICADA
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
  selector: 'app-crear-cita',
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
              <h1 class="text-3xl font-bold text-gray-900">Crear Nueva Cita</h1>
              <p class="text-gray-600 mt-1">Panel administrativo - Crear cita para paciente</p>
            </div>
          </div>
        </div>

        <form [formGroup]="citaForm" (ngSubmit)="onSubmit()">
          
          <div class="bg-white rounded-xl shadow-sm border border-gray-200 p-6 mb-6">
            <h2 class="text-xl font-semibold text-gray-900 mb-6">Información de la Cita</h2>
            
            <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              <!-- Paciente -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Paciente *</label>
                <div class="relative">
                  <select 
                    formControlName="pacienteId"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8"
                    [class.border-red-500]="citaForm.get('pacienteId')?.invalid && citaForm.get('pacienteId')?.touched">
                    <option value="">Seleccione un paciente</option>
                    <option *ngFor="let paciente of pacientes" [value]="paciente.id">
                      {{paciente.nombre}} {{paciente.apellido}} - C.I: {{paciente.cedula}}
                    </option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('pacienteId')?.invalid && citaForm.get('pacienteId')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  El paciente es requerido
                </div>
              </div>

              <!-- Especialidad -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Especialidad *</label>
                <div class="relative">
                  <select 
                    formControlName="especialidadId"
                    (change)="onEspecialidadChange($event)"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8"
                    [class.border-red-500]="citaForm.get('especialidadId')?.invalid && citaForm.get('especialidadId')?.touched">
                    <option value="">Seleccione una especialidad</option>
                    <option *ngFor="let especialidad of especialidades" [value]="especialidad.id">
                      {{especialidad.nombre}}
                    </option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('especialidadId')?.invalid && citaForm.get('especialidadId')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  La especialidad es requerida
                </div>
              </div>

              <!-- Médico -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Médico *</label>
                <div class="relative">
                  <select 
                    formControlName="medicoId"
                    [disabled]="!citaForm.get('especialidadId')?.value"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8 disabled:bg-gray-100"
                    [class.border-red-500]="citaForm.get('medicoId')?.invalid && citaForm.get('medicoId')?.touched">
                    <option value="">
                      {{!citaForm.get('especialidadId')?.value ? 'Primero seleccione una especialidad' : 'Seleccione un médico'}}
                    </option>
                    <option *ngFor="let medico of medicosFiltrados" [value]="medico.id">
                      Dr. {{medico.nombre}} - {{medico.consultorio}}
                    </option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('medicoId')?.invalid && citaForm.get('medicoId')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  El médico es requerido
                </div>
                <p *ngIf="!citaForm.get('especialidadId')?.value" class="text-xs text-gray-500 mt-1">
                  Selecciona primero una especialidad para ver los médicos disponibles
                </p>
              </div>

              <!-- Centro Médico -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Centro Médico *</label>
                <div class="relative">
                  <select 
                    formControlName="centroId"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8"
                    [class.border-red-500]="citaForm.get('centroId')?.invalid && citaForm.get('centroId')?.touched">
                    <option value="">Seleccione un centro</option>
                    <option *ngFor="let centro of centros" [value]="centro.id">
                      {{centro.nombre}}
                    </option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('centroId')?.invalid && citaForm.get('centroId')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  El centro médico es requerido
                </div>
              </div>

              <!-- Fecha -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Fecha *</label>
                <input 
                  type="date" 
                  formControlName="fecha"
                  [min]="fechaMinima"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  [class.border-red-500]="citaForm.get('fecha')?.invalid && citaForm.get('fecha')?.touched">
                <div *ngIf="citaForm.get('fecha')?.invalid && citaForm.get('fecha')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  La fecha es requerida
                </div>
              </div>

              <!-- Hora -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Hora *</label>
                <div class="relative">
                  <select 
                    formControlName="horaInicio"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8"
                    [class.border-red-500]="citaForm.get('horaInicio')?.invalid && citaForm.get('horaInicio')?.touched">
                    <option value="">Seleccione una hora</option>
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
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('horaInicio')?.invalid && citaForm.get('horaInicio')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  La hora es requerida
                </div>
              </div>

              <!-- Tipo -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Tipo de Cita *</label>
                <div class="relative">
                  <select 
                    formControlName="tipo"
                    class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 appearance-none pr-8"
                    [class.border-red-500]="citaForm.get('tipo')?.invalid && citaForm.get('tipo')?.touched">
                    <option value="">Seleccione tipo de cita</option>
                    <option value="CONSULTA">Consulta</option>
                    <option value="CONTROL">Control</option>
                    <option value="URGENCIA">Urgencia</option>
                    <option value="SEGUIMIENTO">Seguimiento</option>
                    <option value="PROCEDIMIENTO">Procedimiento</option>
                    <option value="CIRUGIA">Cirugía</option>
                    <option value="LABORATORIO">Laboratorio</option>
                    <option value="IMAGEN">Imagen</option>
                  </select>
                  <div class="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
                    <svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7"/>
                    </svg>
                  </div>
                </div>
                <div *ngIf="citaForm.get('tipo')?.invalid && citaForm.get('tipo')?.touched" 
                     class="text-red-500 text-sm mt-1">
                  El tipo de cita es requerido
                </div>
              </div>

              <!-- Consultorio (opcional) -->
              <div>
                <label class="block text-sm font-medium text-gray-700 mb-2">Consultorio (opcional)</label>
                <input 
                  type="number" 
                  formControlName="consultorioId"
                  placeholder="Número de consultorio"
                  class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
              </div>
            </div>

            <!-- Motivo de la consulta -->
            <div class="mt-6">
              <label class="block text-sm font-medium text-gray-700 mb-2">Motivo de la consulta *</label>
              <textarea 
                formControlName="motivoConsulta"
                rows="4"
                placeholder="Describe el motivo de la consulta..."
                class="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
                [class.border-red-500]="citaForm.get('motivoConsulta')?.invalid && citaForm.get('motivoConsulta')?.touched"></textarea>
              <div *ngIf="citaForm.get('motivoConsulta')?.invalid && citaForm.get('motivoConsulta')?.touched" 
                   class="text-red-500 text-sm mt-1">
                El motivo de la consulta es requerido (mínimo 5 caracteres)
              </div>
            </div>
          </div>

          <!-- Resumen -->
          <div *ngIf="mostrarResumen()" class="bg-green-50 border border-green-200 rounded-xl p-6 mb-6">
            <h3 class="text-lg font-semibold text-green-900 mb-4">Resumen de la Cita</h3>
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-green-700">Paciente:</span>
                  <span class="font-medium text-green-900">{{ obtenerNombrePaciente() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-green-700">Médico:</span>
                  <span class="font-medium text-green-900">{{ obtenerNombreMedico() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-green-700">Fecha:</span>
                  <span class="font-medium text-green-900">{{ formatearFecha(citaForm.get('fecha')?.value) }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-green-700">Hora:</span>
                  <span class="font-medium text-green-900">{{ citaForm.get('horaInicio')?.value }} - {{ calcularHoraFin(citaForm.get('horaInicio')?.value) }}</span>
                </div>
              </div>
              <div class="space-y-2">
                <div class="flex justify-between">
                  <span class="text-green-700">Centro:</span>
                  <span class="font-medium text-green-900">{{ obtenerNombreCentro() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-green-700">Especialidad:</span>
                  <span class="font-medium text-green-900">{{ obtenerNombreEspecialidad() }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-green-700">Tipo:</span>
                  <span class="font-medium text-green-900">{{ citaForm.get('tipo')?.value }}</span>
                </div>
                <div *ngIf="citaForm.get('consultorioId')?.value" class="flex justify-between">
                  <span class="text-green-700">Consultorio:</span>
                  <span class="font-medium text-green-900">{{ citaForm.get('consultorioId')?.value }}</span>
                </div>
              </div>
            </div>
          </div>

          <!-- Mensaje -->
          <div *ngIf="mensaje" class="mb-6">
            <div [ngClass]="mensaje.includes('Error') ? 'bg-red-50 border-red-200 text-red-800' : 'bg-green-50 border-green-200 text-green-800'" 
                 class="border rounded-lg p-4">
              <div class="flex items-center">
                <svg *ngIf="!mensaje.includes('Error')" class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"/>
                </svg>
                <svg *ngIf="mensaje.includes('Error')" class="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.96-.833-2.73 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"/>
                </svg>
                <span>{{ mensaje }}</span>
              </div>
            </div>
          </div>

          <!-- Botones -->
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
              [ngClass]="citaForm.valid && !enviando ? 'bg-blue-600 hover:bg-blue-700 text-white' : 'bg-gray-300 text-gray-500 cursor-not-allowed'"
              class="px-8 py-2 rounded-lg transition-colors flex items-center space-x-2">
              <svg *ngIf="enviando" class="w-5 h-5 animate-spin" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
              </svg>
              <svg *ngIf="!enviando" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
              </svg>
              <span>{{ enviando ? 'Creando cita...' : 'Crear Cita' }}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  `,
  styleUrls: []
})
export class CrearCitaComponent implements OnInit {
  citaForm: FormGroup;
  enviando = false;
  fechaMinima = '';
  mensaje = '';
  medicosFiltrados: any[] = [];

  private apiUrl = 'http://localhost:8080/api/citas';

  // Datos estáticos (reemplaza con llamadas al servicio cuando tengas los endpoints)
  pacientes = [
    { id: 1, nombre: 'Juan', apellido: 'Pérez', cedula: '12345678' },
    { id: 2, nombre: 'María', apellido: 'González', cedula: '87654321' },
    { id: 3, nombre: 'Carlos', apellido: 'López', cedula: '11223344' },
    { id: 4, nombre: 'Ana', apellido: 'Martínez', cedula: '44332211' },
    { id: 5, nombre: 'Luis', apellido: 'Rodríguez', cedula: '99887766' }
  ];

  especialidades = [
    { id: 1, nombre: 'Medicina General' },
    { id: 2, nombre: 'Cardiología' },
    { id: 3, nombre: 'Dermatología' },
    { id: 4, nombre: 'Neurología' },
    { id: 5, nombre: 'Pediatría' },
    { id: 6, nombre: 'Ginecología' }
  ];

  centros = [
    { id: 1, nombre: 'Centro Principal' },
    { id: 2, nombre: 'Sucursal Norte' },
    { id: 3, nombre: 'Sucursal Sur' }
  ];

  // Médicos por especialidad
  private medicosPorEspecialidad: { [key: number]: any[] } = {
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

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private http: HttpClient
  ) {
    this.citaForm = this.fb.group({
      pacienteId: ['', [Validators.required]],
      medicoId: ['', [Validators.required]],
      centroId: ['', [Validators.required]],
      especialidadId: ['', [Validators.required]],
      consultorioId: [''],
      fecha: ['', Validators.required],
      horaInicio: ['', Validators.required],
      tipo: ['', Validators.required],
      motivoConsulta: ['', [Validators.required, Validators.minLength(5)]]
    });
  }

  ngOnInit(): void {
    this.setFechaMinima();
  }

  private setFechaMinima(): void {
    const today = new Date();
    this.fechaMinima = today.toISOString().split('T')[0];
    
    // Establecer fecha por defecto (mañana)
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    this.citaForm.patchValue({
      fecha: tomorrow.toISOString().split('T')[0]
    });
  }

  onEspecialidadChange(event: any): void {
    const especialidadId = Number(event.target.value);
    
    // Reset médico selection
    this.citaForm.patchValue({ medicoId: '' });
    
    if (especialidadId) {
      this.medicosFiltrados = this.medicosPorEspecialidad[especialidadId] || [];
    } else {
      this.medicosFiltrados = [];
    }
  }

  mostrarResumen(): boolean {
    return this.citaForm.get('pacienteId')?.value && 
           this.citaForm.get('medicoId')?.value && 
           this.citaForm.get('especialidadId')?.value &&
           this.citaForm.get('centroId')?.value &&
           this.citaForm.get('fecha')?.value &&
           this.citaForm.get('horaInicio')?.value &&
           this.citaForm.get('tipo')?.value;
  }

  obtenerNombrePaciente(): string {
    const pacienteId = Number(this.citaForm.get('pacienteId')?.value);
    const paciente = this.pacientes.find(p => p.id === pacienteId);
    return paciente ? `${paciente.nombre} ${paciente.apellido}` : '';
  }

  obtenerNombreMedico(): string {
    const medicoId = Number(this.citaForm.get('medicoId')?.value);
    const medico = this.medicosFiltrados.find(m => m.id === medicoId);
    return medico ? medico.nombre : '';
  }

  obtenerNombreEspecialidad(): string {
    const especialidadId = Number(this.citaForm.get('especialidadId')?.value);
    const especialidad = this.especialidades.find(e => e.id === especialidadId);
    return especialidad ? especialidad.nombre : '';
  }

  obtenerNombreCentro(): string {
    const centroId = Number(this.citaForm.get('centroId')?.value);
    const centro = this.centros.find(c => c.id === centroId);
    return centro ? centro.nombre : '';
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
    if (!horaInicio) return '';
    const [hora, minutos] = horaInicio.split(':').map(Number);
    const fecha = new Date();
    fecha.setHours(hora, minutos + 30, 0, 0);
    return fecha.toTimeString().substring(0, 5);
  }

  volver(): void {
    this.router.navigate(['/citas/lista']);
  }

  onSubmit(): void {
    if (this.citaForm.valid) {
      this.enviando = true;
      this.mensaje = '';

      const request: CrearCitaRequest = {
        pacienteId: Number(this.citaForm.get('pacienteId')?.value),
        medicoId: Number(this.citaForm.get('medicoId')?.value),
        centroId: Number(this.citaForm.get('centroId')?.value),
        especialidadId: Number(this.citaForm.get('especialidadId')?.value),
        consultorioId: this.citaForm.get('consultorioId')?.value ? Number(this.citaForm.get('consultorioId')?.value) : undefined,
        fecha: this.citaForm.get('fecha')?.value,
        horaInicio: this.citaForm.get('horaInicio')?.value,
        horaFin: this.calcularHoraFin(this.citaForm.get('horaInicio')?.value),
        tipo: this.citaForm.get('tipo')?.value,
        motivoConsulta: this.citaForm.get('motivoConsulta')?.value
      };

      console.log('Enviando cita:', request);

      // Llamada directa al API usando HttpClient (igual que SolicitarCitaComponent)
      this.http.post(this.apiUrl, request).subscribe({
        next: (cita) => {
          this.enviando = false;
          this.mensaje = `Cita creada exitosamente para ${this.obtenerNombrePaciente()}`;
          console.log('Cita creada:', cita);
          setTimeout(() => this.router.navigate(['/citas/lista']), 2000);
        },
        error: (error: any) => {
          console.error('Error creando cita:', error);
          this.enviando = false;
          this.mensaje = 'Error al crear cita. Verifique los datos e intente nuevamente.';
        }
      });
    } else {
      // Marcar todos los campos como tocados para mostrar errores
      Object.keys(this.citaForm.controls).forEach(key => {
        this.citaForm.get(key)?.markAsTouched();
      });
      this.mensaje = 'Por favor complete todos los campos requeridos.';
    }
  }
}