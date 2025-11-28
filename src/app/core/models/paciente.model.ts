export interface Paciente {
  id: string;
  cedula: string;
  nombre: string;
  apellido: string;
  fechaNacimiento: Date;
  genero: 'M' | 'F' | 'OTRO';
  telefono: string;
  email?: string;
  direccion: Direccion;
  contactoEmergencia: ContactoEmergencia;
  seguroMedico?: SeguroMedico;
  alergias: string[];
  medicamentosActuales: string[];
  condicionesMedicas: string[];
  fechaRegistro: Date;
  ultimaVisita?: Date;
  estado: 'ACTIVO' | 'INACTIVO';
  notas?: string;
}

export interface Direccion {
  calle: string;
  ciudad: string;
  departamento: string;
  codigoPostal?: string;
  pais: string;
}

export interface ContactoEmergencia {
  nombre: string;
  relacion: string;
  telefono: string;
  email?: string;
}

export interface SeguroMedico {
  proveedor: string;
  numeroPoliza: string;
  fechaVencimiento: Date;
  cobertura: string;
  estado: 'ACTIVO' | 'VENCIDO' | 'SUSPENDIDO';
}

export interface CitaPaciente {
  id: number;
  doctor: string;
  fecha: string;
  hora: string;
  tipo: string;
  motivo: string;
  estado: 'programada' | 'confirmada' | 'en_curso' | 'completada' | 'cancelada';
  especialidad?: string;
  ubicacion?: string;
  telefono?: string;
  preparacion?: string;
}