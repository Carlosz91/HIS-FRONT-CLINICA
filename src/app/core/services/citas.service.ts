import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Cita {
  pacienteNombre: string;
  id: number;
  pacienteId: number;
  nombrePaciente: string;
  medicoId: number;
  nombreMedico: string;
  especialidad: string;
  centro: string;
  consultorio: string;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  tipo: string;
  estado: string;
  motivoConsulta: string;
  observaciones: string;
}

export interface CrearCitaRequest {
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

// NUEVAS INTERFACES PARA PACIENTES
export interface Especialidad {
  id: number;
  nombre: string;
  descripcion: string;
}

export interface Medico {
  id: number;
  nombre: string;
  especialidadId: number;
  especialidad: string;
  consultorio: string;
  telefono: string;
}

export interface SolicitudCitaRequest {
  pacienteId: number;
  medicoId: number;
  especialidadId: number;
  fecha: string;
  horaInicio: string;
  horaFin: string;
  motivoConsulta: string;
}

export interface ReprogramarCitaRequest {
  citaId: number;
  nuevaFecha: string;
  nuevaHora: string;
  motivoCambio?: string;
}

@Injectable({
  providedIn: 'root'
})
export class CitasService {
  private apiUrl = 'http://localhost:8082/api/citas';
  private especialidadesUrl = 'http://localhost:8082/api/especialidades';
  private medicosUrl = 'http://localhost:8082/api/medicos';

  constructor(private http: HttpClient) { }

  // ================================
  // MÉTODOS EXISTENTES
  // ================================

  // Obtener todas las citas por estado
  obtenerCitasPorEstado(estado: string): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/estado/${estado}`);
  }

  // Obtener citas por paciente
  obtenerCitasPorPaciente(pacienteId: number): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/paciente/${pacienteId}`);
  }

  // Obtener citas por médico y fecha
  obtenerCitasPorMedico(medicoId: number, fecha: string): Observable<Cita[]> {
    return this.http.get<Cita[]>(`${this.apiUrl}/medico/${medicoId}?fecha=${fecha}`);
  }

  // Crear nueva cita (admin)
  crearCita(cita: CrearCitaRequest): Observable<Cita> {
    return this.http.post<Cita>(this.apiUrl, cita);
  }

  // Obtener cita por ID
  obtenerCitaPorId(id: number): Observable<Cita> {
    return this.http.get<Cita>(`${this.apiUrl}/${id}`);
  }

  // Confirmar cita
  confirmarCita(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/confirmar`, {});
  }

  // Iniciar cita
  iniciarCita(id: number): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/iniciar`, {});
  }

  // Completar cita
  completarCita(id: number, observaciones?: string): Observable<void> {
    const params = observaciones ? `?observaciones=${observaciones}` : '';
    return this.http.put<void>(`${this.apiUrl}/${id}/completar${params}`, {});
  }

  // Cancelar cita
  cancelarCita(id: number, motivo: string): Observable<void> {
    return this.http.put<void>(`${this.apiUrl}/${id}/cancelar?motivo=${motivo}`, {});
  }

  // ================================
  // NUEVOS MÉTODOS PARA PACIENTES
  // ================================

  // Obtener todas las especialidades disponibles
  obtenerEspecialidades(): Observable<Especialidad[]> {
    return this.http.get<Especialidad[]>(this.especialidadesUrl);
  }

  // Obtener médicos por especialidad
  obtenerMedicosPorEspecialidad(especialidadId: number): Observable<Medico[]> {
    return this.http.get<Medico[]>(`${this.medicosUrl}/especialidad/${especialidadId}`);
  }

  // Obtener horarios disponibles para un médico en una fecha
  obtenerHorariosDisponibles(medicoId: number, fecha: string): Observable<string[]> {
    return this.http.get<string[]>(`${this.apiUrl}/horarios-disponibles?medicoId=${medicoId}&fecha=${fecha}`);
  }

  // Solicitar nueva cita (desde paciente)
  solicitarCita(solicitud: SolicitudCitaRequest): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/solicitar`, solicitud);
  }

  // Reprogramar cita existente
  reprogramarCita(datos: ReprogramarCitaRequest): Observable<any> {
    return this.http.put<any>(`${this.apiUrl}/${datos.citaId}/reprogramar`, {
      nuevaFecha: datos.nuevaFecha,
      nuevaHora: datos.nuevaHora,
      motivoCambio: datos.motivoCambio
    });
  }

  // Obtener estadísticas del paciente
  obtenerEstadisticasPaciente(pacienteId: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/paciente/${pacienteId}/estadisticas`);
  }

  // Obtener próxima cita del paciente
  obtenerProximaCita(pacienteId: number): Observable<Cita | null> {
    return this.http.get<Cita | null>(`${this.apiUrl}/paciente/${pacienteId}/proxima`);
  }
}