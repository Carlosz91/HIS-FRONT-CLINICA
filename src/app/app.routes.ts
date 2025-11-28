import { Routes } from '@angular/router';

export const routes: Routes = [
  // Ruta directa de login
  {
    path: 'login',
    loadComponent: () => import('./auth/login/login.component').then(c => c.LoginComponent)
  },
  
  // Ruta de autenticación
  {
    path: 'auth',
    children: [
      {
        path: 'login',
        loadComponent: () => import('./auth/login/login.component').then(c => c.LoginComponent)
      },
      {
        path: '',
        redirectTo: 'login',
        pathMatch: 'full'
      }
    ]
  },
  
  // Layout principal con rutas protegidas
  {
    path: '',
    loadComponent: () => import('./shared/layout/layout.component').then(c => c.LayoutComponent),
    children: [
      // Dashboard Administrador
      {
        path: 'dashboard',
        loadComponent: () => import('./dashboard/dashboard/dashboard.component').then(c => c.DashboardComponent)
      },
      
      // Dashboard Médico
      {
        path: 'medico-dashboard',
        loadComponent: () => import('./dashboard/medico-dashboard/medico-dashboard.component').then(c => c.MedicoDashboardComponent)
      },
      
      // Dashboard Paciente
      {
        path: 'patient-dashboard',
        loadComponent: () => import('./pacientes/pacientes.component').then(c => c.PacientesComponent)
      },
      
      // Gestión de Pacientes (para admin)
      {
        path: 'pacientes',
        loadComponent: () => import('./pacientes/pacientes.component').then(c => c.PacientesComponent)
      },
      
      // NUEVA RUTA: Calendario
      {
        path: 'calendario',
        loadComponent: () => import('./calendario/calendario.component').then(c => c.CalendarioComponent)
      },
      
      // ================================================================
      // NUEVAS RUTAS: Gestión de Citas de Pacientes
      // ================================================================
      
      // Solicitar nueva cita (desde vista de paciente)
      {
        path: 'solicitar-cita',
        loadComponent: () => import('./citas/solicitar-cita.component').then(c => c.SolicitarCitaComponent)
      },
      
      // Reprogramar cita existente
      {
        path: 'reprogramar-cita/:id',
        loadComponent: () => import('./citas/reprogramar-cita.component').then(c => c.ReprogramarCitaComponent)
      },
      
      // Ver detalles de una cita específica
      {
        path: 'cita-detalles/:id',
        loadComponent: () => import('./citas/cita-detalles.component').then(c => c.CitaDetallesComponent)
      },
      
      // ================================================================
      // RUTAS EXISTENTES: Gestión de Citas (Admin/Médico)
      // ================================================================
      
      // Gestión de Citas
      {
        path: 'citas',
        children: [
          {
            path: 'lista',
            loadComponent: () => import('./citas/lista-citas/lista-citas.component').then(c => c.ListaCitasComponent)
          },
          {
            path: 'crear',
            loadComponent: () => import('./citas/crear-cita/crear-cita.component').then(c => c.CrearCitaComponent)
          },
          {
            path: '',
            redirectTo: 'lista',
            pathMatch: 'full'
          }
        ]
      },
      
      // Redirección por defecto
      {
        path: '',
        redirectTo: 'dashboard',
        pathMatch: 'full'
      }
    ]
  },
  
  // Wildcard
  {
  path: '**',
    redirectTo: 'login'
  }
];