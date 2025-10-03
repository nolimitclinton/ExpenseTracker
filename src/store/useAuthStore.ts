import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

type User = {
  name: string;
  email: string;
  avatarUri?: string; 
};

type AuthState = {
  user: User | null;
  isSignedIn: boolean;
  hasHydrated: boolean;
};

type AuthActions = {
  signIn: (user: User) => void;
  signUp: (user: User) => void;      
  signOut: () => void;
  setAvatar: (uri: string) => void;
  setHydrated: (v: boolean) => void;
};

export const useAuthStore = create<AuthState & AuthActions>()(
  persist(
    (set, get) => ({
      user: null,
      isSignedIn: false,
      hasHydrated: false,

      signIn: (user) => set({ user, isSignedIn: true }),
      signUp: (user) => set({ user, isSignedIn: true }),
      signOut: () => set({ user: null, isSignedIn: false }),
      setAvatar: (uri) => {
        const u = get().user;
        if (!u) return;
        set({ user: { ...u, avatarUri: uri } });
      },
      setHydrated: (v) => set({ hasHydrated: v }),
    }),
    {
      name: 'expense-auth-v1',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        state?.setHydrated(true);
      },
    }
  )
);