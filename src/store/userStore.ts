import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { User, UserRole } from '@/types';

interface UserState {
  user: User | null;
  isLoggedIn: boolean;
  login: (username: string, password: string) => Promise<boolean>;
  logout: () => void;
  updateUser: (user: Partial<User>) => void;
  hasPermission: (roles: UserRole[]) => boolean;
}

const mockUser: User = {
  id: 'user-001',
  username: 'engineer',
  name: '张工',
  role: 'engineer',
  email: 'zhanggong@estuary.com',
  createdAt: '2024-01-01T00:00:00Z',
};

export const useUserStore = create<UserState>()(
  persist(
    (set, get) => ({
      user: null,
      isLoggedIn: false,
      login: async (username, password) => {
        await new Promise(resolve => setTimeout(resolve, 1000));
        if (username && password) {
          const roles: UserRole[] = ['engineer', 'reviewer', 'chief_scientist', 'admin'];
          const roleIndex = Math.floor(Math.random() * roles.length);
          const user: User = {
            ...mockUser,
            username,
            role: username === 'admin' ? 'admin' : 
                  username === 'reviewer' ? 'reviewer' :
                  username === 'scientist' ? 'chief_scientist' : 'engineer',
            name: username === 'admin' ? '管理员' :
                  username === 'reviewer' ? '李审核' :
                  username === 'scientist' ? '王首席' : '张工',
          };
          set({ user, isLoggedIn: true });
          return true;
        }
        return false;
      },
      logout: () => {
        set({ user: null, isLoggedIn: false });
      },
      updateUser: (userData) => {
        set((state) => ({
          user: state.user ? { ...state.user, ...userData } : null,
        }));
      },
      hasPermission: (roles) => {
        const { user } = get();
        if (!user) return false;
        return roles.includes(user.role);
      },
    }),
    {
      name: 'user-storage',
    }
  )
);
