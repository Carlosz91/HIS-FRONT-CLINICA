import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { CitasService, Cita } from '../../core/services/citas.service';

@Component({
  selector: 'app-lista-citas',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './lista-citas.component.html',
  styleUrls: ['./lista-citas.component.css']
})
export class ListaCitasComponent implements OnInit {
  
  citas: Cita[] = [];
  loading = true;
  error = '';
  selectedEstado = 'PROGRAMADA';

  estados = [
    { value: 'PROGRAMADA', label: 'Programada' },
    { value: 'CONFIRMADA', label: 'Confirmada' },
    { value: 'EN_CURSO', label: 'En Curso' },
    { value: 'COMPLETADA', label: 'Completada' },
    { value: 'CANCELADA', label: 'Cancelada' }
  ];

  constructor(private citasService: CitasService) { }

  ngOnInit(): void {
    this.cargarCitas();
  }

  cargarCitas() {
    this.loading = true;
    this.error = '';
    
    this.citasService.obtenerCitasPorEstado(this.selectedEstado).subscribe({
      next: (citas: any) => {
        this.citas = citas;
        this.loading = false;
      },
      error: (error: any) => {
        this.error = 'Error al cargar las citas. Verifica que el backend esté funcionando.';
        this.loading = false;
        console.error('Error:', error);
      }
    });
  }

  filtrarPorEstado() {
    this.cargarCitas();
  }

  confirmarCita(id: number) {
    this.citasService.confirmarCita(id).subscribe({
      next: () => {
        this.cargarCitas();
      },
      error: (error: any) => {
        console.error('Error al confirmar cita:', error);
      }
    });
  }

  cancelarCita(id: number) {
    const motivo = prompt('Motivo de cancelación:');
    if (motivo) {
      this.citasService.cancelarCita(id, motivo).subscribe({
        next: () => {
          this.cargarCitas();
        },
        error: (error: any) => {
          console.error('Error al cancelar cita:', error);
        }
      });
    }
  }

  iniciarCita(id: number) {
    this.citasService.iniciarCita(id).subscribe({
      next: () => {
        this.cargarCitas();
      },
      error: (error: any) => {
        console.error('Error al iniciar cita:', error);
      }
    });
  }

  completarCita(id: number) {
    const observaciones = prompt('Observaciones (opcional):');
    this.citasService.completarCita(id, observaciones || undefined).subscribe({
      next: () => {
        this.cargarCitas();
      },
      error: (error: any) => {
        console.error('Error al completar cita:', error);
      }
    });
  }

  getStatusClass(estado: string): string {
    switch(estado) {
      case 'PROGRAMADA': return 'status-programada';
      case 'CONFIRMADA': return 'status-confirmada';
      case 'EN_CURSO': return 'status-en-curso';
      case 'COMPLETADA': return 'status-completada';
      case 'CANCELADA': return 'status-cancelada';
      default: return 'status-programada';
    }
  }

  getActionButtons(estado: string): string[] {
    switch(estado) {
      case 'PROGRAMADA':
        return ['confirmar', 'cancelar'];
      case 'CONFIRMADA':
        return ['iniciar', 'cancelar'];
      case 'EN_CURSO':
        return ['completar'];
      default:
        return [];
    }
  }
}