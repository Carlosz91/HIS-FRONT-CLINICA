import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of } from 'rxjs';
import { Paciente, CitaPaciente } from '../models/paciente.model';

@Injectable({
  providedIn: 'root'
})
export class PacientesService {
  private readonly API_URL = 'http://localhost:8080/api/pacientes';

  constructor(private http: HttpClient) {}

  getPacientes(): Observable<Paciente[]> {
    // Por ahora retorna datos mock
    return of([]);
  }

  getPacienteById(id: string): Observable<Paciente> {
    // Mock data
    return of({} as Paciente);
  }

  getHistorialCitas(pacienteId: string): Observable<CitaPaciente[]> {
    // Mock data
    return of([]);
  }
}