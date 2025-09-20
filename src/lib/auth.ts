export interface User {
  id: string;
  email: string;
  name: string;
  createdAt: Date;
}

export interface AuthState {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
}

class AuthService {
  private storageKey = 'brainwaveai_auth';

  getStoredAuth(): AuthState {
    try {
      const stored = localStorage.getItem(this.storageKey);
      if (stored) {
        const parsed = JSON.parse(stored);
        return {
          user: {
            ...parsed.user,
            createdAt: new Date(parsed.user.createdAt)
          },
          isAuthenticated: true,
          isLoading: false
        };
      }
    } catch (error) {
      console.error('Error reading auth from storage:', error);
    }
    
    return {
      user: null,
      isAuthenticated: false,
      isLoading: false
    };
  }

  async login(email: string, password: string): Promise<{ success: boolean; error?: string; user?: User }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple validation for demo purposes
    if (!email || !password) {
      return { success: false, error: 'Email and password are required' };
    }
    
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    // Create demo user
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name: email.split('@')[0],
      createdAt: new Date()
    };

    // Store in localStorage
    localStorage.setItem(this.storageKey, JSON.stringify({ user }));
    
    return { success: true, user };
  }

  async register(email: string, password: string, name: string): Promise<{ success: boolean; error?: string; user?: User }> {
    // Simulate API call delay
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // Simple validation
    if (!email || !password || !name) {
      return { success: false, error: 'All fields are required' };
    }
    
    if (password.length < 6) {
      return { success: false, error: 'Password must be at least 6 characters' };
    }

    // Create user
    const user: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      createdAt: new Date()
    };

    // Store in localStorage
    localStorage.setItem(this.storageKey, JSON.stringify({ user }));
    
    return { success: true, user };
  }

  logout(): void {
    localStorage.removeItem(this.storageKey);
  }

  isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }
}

export const authService = new AuthService();