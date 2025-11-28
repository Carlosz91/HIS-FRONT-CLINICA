export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: Usuario;
  expiresIn?: number;
}

export interface Usuario {
  id: string;
  email: string;
  nombre: string;
  apellido: string;
  rol: 'ADMIN' | 'MEDICO' | 'PACIENTE';
  activo: boolean;
  avatar?: string;
}