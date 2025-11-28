import { Component, Input, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  @Input() mobile = false;

  // Trackear submenús abiertos
  openSubmenus: Set<string> = new Set();
  
  // Usuario actual desde JWT
  currentUser: any = null;
  
  // Menús dinámicos por rol
  menuItems: any[] = [];

  constructor(private authService: AuthService) {}

  ngOnInit(): void {
    // Suscribirse al usuario actual del servicio JWT
    this.authService.currentUser$.subscribe(user => {
      this.currentUser = user;
      this.setupMenuByRole();
    });

    // También cargar desde localStorage como fallback (sistema demo)
    this.loadUserDataFallback();
    this.setupMenuByRole();
  }

  loadUserDataFallback(): void {
    // Solo si no hay usuario desde JWT, usar el sistema demo
    if (!this.currentUser) {
      const userData = localStorage.getItem('currentUser');
      if (userData) {
        this.currentUser = JSON.parse(userData);
        console.log('Usuario desde localStorage:', this.currentUser);
      }
    }
  }

  setupMenuByRole(): void {
    if (!this.currentUser) {
      this.menuItems = [];
      return;
    }

    // Mapear roles JWT a roles del sistema demo
    let userRole = this.currentUser.role;
    if (this.currentUser.rol) {
      // Si viene del JWT, mapear roles
      const roleMapping = {
        'ADMIN': 'admin',
        'MEDICO': 'doctor', 
        'PACIENTE': 'patient'
      };
      userRole = roleMapping[this.currentUser.rol as keyof typeof roleMapping] || this.currentUser.rol.toLowerCase();
    }

    switch (userRole) {
      case 'admin':
        this.menuItems = this.getAdminMenu();
        break;
      case 'doctor':
        this.menuItems = this.getDoctorMenu();
        break;
      case 'patient':
        this.menuItems = this.getPatientMenu();
        break;
      default:
        this.menuItems = [];
    }
  }

  // Tus métodos existentes sin cambios...
  getAdminMenu(): any[] {
    return [
      {
        label: 'Dashboard',
        icon: 'dashboard',
        route: '/dashboard',
        active: true
      },
      {
        label: 'Citas',
        icon: 'calendar',
        route: '/citas',
        children: [
          { label: 'Lista de Citas', route: '/citas/lista' },
          { label: 'Nueva Cita', route: '/citas/crear' }
        ]
      },
      {
        label: 'Pacientes',
        icon: 'users',
        route: '/pacientes'
      },
      {
        label: 'Vista Médico',
        icon: 'user-md',
        route: '/medico-dashboard'
      }
    ];
  }

  getDoctorMenu(): any[] {
    return [
      {
        label: 'Mi Agenda',
        icon: 'calendar-check',
        route: '/medico-dashboard',
        active: true
      },
      {
        label: 'Mis Citas',
        icon: 'calendar',
        route: '/citas/lista'
      }
    ];
  }

  getPatientMenu(): any[] {
    return [
      {
        label: 'Mis Citas',
        icon: 'calendar-user',
        route: '/patient-dashboard',
        active: true
      },
      {
        label: 'Mi Perfil',
        icon: 'user',
        route: '/perfil'
      }
    ];
  }

  // Resto de tus métodos sin cambios...
  toggleSubmenu(item: any): void {
    if (this.openSubmenus.has(item.label)) {
      this.openSubmenus.delete(item.label);
    } else {
      this.openSubmenus.add(item.label);
    }
  }

  isSubmenuOpen(item: any): boolean {
    return this.openSubmenus.has(item.label);
  }

  getIcon(iconName: string): string {
    const icons: { [key: string]: string } = {
      'dashboard': '📊',
      'users': '👥',
      'calendar': '📅',
      'calendar-check': '✅',
      'calendar-user': '📋',
      'user': '👤',
      'user-md': '👨‍⚕️',
      'chart': '📈'
    };
    return icons[iconName] || '📌';
  }

  getUserName(): string {
    // Adaptar para ambos sistemas
    return this.currentUser?.name || 
           `${this.currentUser?.nombre} ${this.currentUser?.apellido}` || 
           'Usuario';
  }

  getUserRole(): string {
    let role = this.currentUser?.role || this.currentUser?.rol;
    
    const roleLabels = {
      'admin': 'Administrador',
      'ADMIN': 'Administrador',
      'doctor': 'Médico',
      'MEDICO': 'Médico',
      'patient': 'Paciente',
      'PACIENTE': 'Paciente'
    };
    
    return roleLabels[role as keyof typeof roleLabels] || 'Usuario';
  }

  hasAccess(route: string): boolean {
    if (!this.currentUser) return false;
    
    let userRole = this.currentUser.role || this.currentUser.rol;
    
    if (userRole === 'admin' || userRole === 'ADMIN') {
      return true;
    }
    
    const accessRules = {
      'doctor': ['/medico-dashboard', '/citas/lista'],
      'MEDICO': ['/medico-dashboard', '/citas/lista'],
      'patient': ['/patient-dashboard', '/perfil'],
      'PACIENTE': ['/patient-dashboard', '/perfil']
    };
    
    const allowedRoutes = accessRules[userRole as keyof typeof accessRules] || [];
    return allowedRoutes.some(allowedRoute => route.startsWith(allowedRoute));
  }
}