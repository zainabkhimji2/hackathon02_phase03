// frontend/lib/notifications.ts

/**
 * Browser Notification System
 * Handles requesting permission and showing browser notifications
 */

export interface NotificationOptions {
  title: string;
  body: string;
  icon?: string;
  tag?: string;
  requireInteraction?: boolean;
}

class NotificationService {
  private static instance: NotificationService;
  private permission: NotificationPermission = 'default';

  private constructor() {
    this.permission = this.checkPermission();
  }

  public static getInstance(): NotificationService {
    if (!NotificationService.instance) {
      NotificationService.instance = new NotificationService();
    }
    return NotificationService.instance;
  }

  private checkPermission(): NotificationPermission {
    if (typeof Notification !== 'undefined') {
      return Notification.permission;
    }
    return 'denied'; // If Notification API is not supported
  }

  public async requestPermission(): Promise<NotificationPermission> {
    if (typeof Notification !== 'undefined') {
      this.permission = await Notification.requestPermission();
      return this.permission;
    }
    return 'denied';
  }

  public async showNotification(options: NotificationOptions): Promise<boolean> {
    // Check if notifications are supported
    if (typeof Notification === 'undefined') {
      console.warn('Browser notifications not supported');
      return false;
    }

    // Check if we have permission
    if (this.permission === 'denied') {
      console.warn('Notifications are blocked by the user');
      return false;
    }

    // If we don't have permission yet, request it
    if (this.permission === 'default') {
      this.permission = await this.requestPermission();
    }

    // If we still don't have permission, return false
    if (this.permission !== 'granted') {
      console.warn('Notifications permission not granted');
      return false;
    }

    try {
      // Create and show the notification
      new Notification(options.title, {
        body: options.body,
        icon: options.icon,
        tag: options.tag,
        requireInteraction: options.requireInteraction
      });
      return true;
    } catch (error) {
      console.error('Error showing notification:', error);
      return false;
    }
  }

  public async showTaskReminder(taskTitle: string, dueTime?: string): Promise<boolean> {
    let body = 'A task is due soon!';
    if (dueTime) {
      body = `Task "${taskTitle}" is due at ${dueTime}`;
    } else {
      body = `Task "${taskTitle}" is due soon!`;
    }

    return this.showNotification({
      title: 'Task Reminder',
      body: body,
      icon: '/favicon.ico', // Use the app's favicon as the default icon
      tag: `task-reminder-${Date.now()}` // Unique tag to prevent duplicates
    });
  }

  public async showTaskCompleted(taskTitle: string): Promise<boolean> {
    return this.showNotification({
      title: 'Task Completed!',
      body: `Great job! You completed "${taskTitle}"`,
      icon: '/favicon.ico'
    });
  }

  public async showTaskCreated(taskTitle: string): Promise<boolean> {
    return this.showNotification({
      title: 'Task Created',
      body: `New task "${taskTitle}" has been added to your list`,
      icon: '/favicon.ico'
    });
  }

  public getPermissionStatus(): NotificationPermission {
    return this.permission;
  }

  public isSupported(): boolean {
    return typeof Notification !== 'undefined';
  }
}

// Create a singleton instance
const notificationService = NotificationService.getInstance();

export default notificationService;