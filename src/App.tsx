import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { Auth } from './components/Auth';
import { FamilySetup } from './components/FamilySetup';
import { Dashboard } from './components/Dashboard';
import { NavBar } from './components/NavBar';
import { supabase } from './lib/supabase';

function AppContent() {
  const { user, loading } = useAuth();
  const [hasFamily, setHasFamily] = useState<boolean | null>(null);

  useEffect(() => {
    if (user) {
      checkFamilyMembership();
    } else {
      setHasFamily(null);
    }
  }, [user]);

  async function checkFamilyMembership() {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from('family_members')
        .select('id')
        .eq('user_id', user.id)
        .maybeSingle();

      if (error) throw error;
      setHasFamily(!!data);
    } catch (error) {
      console.error('Error checking family membership:', error);
      setHasFamily(false);
    }
  }

  if (loading || (user && hasFamily === null)) {
    return (
      <div className="min-h-screen bg-warm-gradient flex items-center justify-center">
        <div className="text-warm-orange-600">Loading...</div>
      </div>
    );
  }

  if (!user) {
    return (
      <>
        <NavBar />
        <Auth />
      </>
    );
  }

  if (!hasFamily) {
    return (
      <>
        <NavBar />
        <FamilySetup onFamilyCreated={checkFamilyMembership} />
      </>
    );
  }

  return (
    <>
      <NavBar />
      <Dashboard />
    </>
  );
}

function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}

export default App;
