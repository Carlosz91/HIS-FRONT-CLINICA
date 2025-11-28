import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { RouterModule, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

export interface UserData {
  id: number;
  email: string;
  name: string;
  role: string;
}

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule, ReactiveFormsModule, RouterModule],
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.css']
})
export class LoginComponent {
  // Propiedades existentes
  email = '';
  password = '';
  role = 'admin';
  loading = false;
  errorMessage = '';
  
  // Nueva propiedad para JWT (iniciar en true para que funcione por defecto)
  useJwtAuth = true;
  loginForm: FormGroup;

  // Opciones de roles disponibles
  roles = [
    { value: 'admin', label: 'Administrador', icon: '👨‍💼' },
    { value: 'doctor', label: 'Médico', icon: '👩‍⚕️' },
    { value: 'patient', label: 'Paciente', icon: '🏥' }
  ];

  constructor(
    private router: Router,
    private authService: AuthService,
    private fb: FormBuilder
  ) {
    // Inicializar reactive form para JWT
    this.loginForm = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required]]
    });
  }

  // MÉTODO PRINCIPAL que decide qué sistema usar
  submitLogin() {
    if (this.useJwtAuth) {
      this.loginWithJWT();
    } else {
      this.login();
    }
  }

  // MÉTODO JWT CORREGIDO (usa el rol seleccionado automáticamente)
  loginWithJWT() {
    this.loading = true;
    this.errorMessage = '';

    // Mapear roles del selector al sistema JWT
    const roleMapping = {
      'admin': 'admin@hospital.com',
      'doctor': 'medico@hospital.com', 
      'patient': 'paciente@hospital.com'
    };

    const credentials = {
      email: roleMapping[this.role as keyof typeof roleMapping],
      password: this.role === 'admin' ? 'admin123' : 
                this.role === 'doctor' ? 'medico123' : 'paciente123'
    };

    this.authService.loginMock(credentials).subscribe({
      next: (response) => {
        console.log('Login JWT exitoso:', response);
        this.authService.redirectToDashboard();
        this.loading = false;
      },
      error: (error) => {
        this.errorMessage = error.message;
        this.loading = false;
      }
    });
  }

  // TU MÉTODO ORIGINAL (modo demo)
  login() {
    if (!this.email || !this.password || !this.role) {
      this.errorMessage = 'Todos los campos son obligatorios';
      return;
    }

    this.loading = true;
    this.errorMessage = '';
    
    setTimeout(() => {
      const userData = this.createUserData();
      localStorage.setItem('currentUser', JSON.stringify(userData));
      this.redirectByRole();
      this.loading = false;
    }, 1500);
  }

  // Toggle entre sistemas de autenticación
  toggleAuthSystem() {
    this.useJwtAuth = !this.useJwtAuth;
    this.errorMessage = '';
    this.loading = false;
  }

  // TUS MÉTODOS ORIGINALES (sin cambios)
  private createUserData(): UserData {
    const baseUserData = {
      email: this.email,
      name: this.extractNameFromEmail(this.email),
      role: this.role
    };

    switch (this.role) {
      case 'admin':
        return { ...baseUserData, id: 1 };
      case 'doctor':
        return { ...baseUserData, id: 201 };
      case 'patient':
        return { ...baseUserData, id: 101 };
      default:
        return { ...baseUserData, id: 1 };
    }
  }

  private extractNameFromEmail(email: string): string {
    const name = email.includes('@') ? email.split('@')[0] : email;
    return name.charAt(0).toUpperCase() + name.slice(1);
  }

  private redirectByRole(): void {
    const routes = {
      'admin': '/dashboard',
      'doctor': '/medico-dashboard', 
      'patient': '/patient-dashboard'
    };

    const targetRoute = routes[this.role as keyof typeof routes] || '/dashboard';
    console.log(`Redirigiendo a ${targetRoute} para rol: ${this.role}`);
    this.router.navigate([targetRoute]);
  }

  getSelectedRoleIcon(): string {
    const selectedRole = this.roles.find(r => r.value === this.role);
    return selectedRole ? selectedRole.icon : '👤';
  }

  getSelectedRoleLabel(): string {
    const selectedRole = this.roles.find(r => r.value === this.role);
    return selectedRole ? selectedRole.label : 'Usuario';
  }

  // Método para obtener la descripción del rol (usado en el HTML)
  getRoleDescription(): string {
    switch(this.role) {
      case 'admin': return 'Gestión completa del sistema';
      case 'doctor': return 'Solo mis citas del día';
      case 'patient': return 'Ver mis citas médicas';
      default: return '';
    }
  }

  // MÉTODO PARA PRE-LLENAR USUARIOS DE PRUEBA JWT (opcional)
  fillTestUser(userType: 'admin' | 'medico' | 'paciente') {
    const testUsers = {
      admin: { email: 'admin@hospital.com', password: 'admin123' },
      medico: { email: 'medico@hospital.com', password: 'medico123' },
      paciente: { email: 'paciente@hospital.com', password: 'paciente123' }
    };

    const user = testUsers[userType];
    
    if (this.useJwtAuth) {
      this.loginForm.patchValue(user);
    } else {
      this.email = user.email;
      this.password = user.password;
      this.role = userType === 'medico' ? 'doctor' : userType === 'paciente' ? 'patient' : 'admin';
    }
  }
}