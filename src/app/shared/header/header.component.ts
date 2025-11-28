import { Component, OnInit, Output, EventEmitter } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './header.component.html',
  styleUrls: ['./header.component.css']
})
export class HeaderComponent implements OnInit {
  @Output() toggleSidebar = new EventEmitter<void>();

  currentUser: any = null;
  showUserMenu = false;
  showNotifications = false;
  notifications = [
    { id: 1, message: 'Nueva cita programada', time: '5 min ago', read: false },
    { id: 2, message: 'Recordatorio: Cita a las 14:00', time: '10 min ago', read: false },
    { id: 3, message: 'Paciente Juan Pérez confirmó su cita', time: '1 hora ago', read: true }
  ];

  constructor(private router: Router) {}

  ngOnInit(): void {
    this.loadUserData();
  }

  loadUserData(): void {
    const userData = localStorage.getItem('currentUser');
    if (userData) {
      this.currentUser = JSON.parse(userData);
    }
  }

  toggleMobileSidebar(): void {
    this.toggleSidebar.emit();
  }

  toggleUserMenu(): void {
    this.showUserMenu = !this.showUserMenu;
    this.showNotifications = false; // Cerrar notificaciones si están abiertas
  }

  toggleNotifications(): void {
    this.showNotifications = !this.showNotifications;
    this.showUserMenu = false; // Cerrar user menu si está abierto
  }

  logout(): void {
    localStorage.removeItem('currentUser');
    this.router.navigate(['/login']);
  }

  getUserName(): string {
    return this.currentUser?.name || 'Usuario';
  }

  getUserRole(): string {
    const roleLabels = {
      'admin': 'Administrador',
      'doctor': 'Médico',
      'patient': 'Paciente'
    };
    return roleLabels[this.currentUser?.role as keyof typeof roleLabels] || 'Usuario';
  }

  getUserInitials(): string {
    const name = this.getUserName();
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  }

  getUnreadNotifications(): number {
    return this.notifications.filter(n => !n.read).length;
  }

  markNotificationAsRead(notificationId: number): void {
    const notification = this.notifications.find(n => n.id === notificationId);
    if (notification) {
      notification.read = true;
    }
  }

  clearAllNotifications(): void {
    this.notifications = this.notifications.map(n => ({ ...n, read: true }));
  }

  goToProfile(): void {
    this.showUserMenu = false;
    this.router.navigate(['/perfil']);
  }

  goToSettings(): void {
    this.showUserMenu = false;
    this.router.navigate(['/configuracion']);
  }
}