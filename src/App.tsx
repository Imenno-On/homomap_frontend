import { useState, useEffect } from 'react';
import { LoginPage } from './components/LoginPage';
import { HomePage } from './components/HomePage';
import { UploadPage } from './components/UploadPage';
import { ResultPage } from './components/ResultPage';
import { ProfilePage } from './components/ProfilePage';
import { useMe } from './api/hooks';

type Page = 'login' | 'home' | 'upload' | 'result' | 'profile';

interface User {
  email: string;
  name: string;
}

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [user, setUser] = useState<User | null>(null);
  const { data: currentUser } = useMe();

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('access_token');
    if (token && currentUser) {
      setUser({ email: currentUser.email, name: currentUser.email });
    } else {
      setUser(null);
    }
  }, [currentUser]);

  const handleLogin = (email: string, password: string, name: string) => {
    // User will be set automatically via useMe hook after token is saved
    setCurrentPage('home');
  };

  const handleLogout = () => {
    localStorage.removeItem('access_token');
    localStorage.removeItem('user');
    localStorage.removeItem('selectedProjectId');
    setUser(null);
    setCurrentPage('home');
  };

  const navigateToResult = (projectId: number) => {
    localStorage.setItem('selectedProjectId', projectId.toString());
    setCurrentPage('result');
  };

  // Redirect to login if trying to access protected pages without auth
  if (!user && !localStorage.getItem('access_token') && (currentPage === 'upload' || currentPage === 'profile' || currentPage === 'result')) {
    return <LoginPage onLogin={handleLogin} onNavigateHome={() => setCurrentPage('home')} />;
  }

  return (
    <>
      {currentPage === 'login' && (
        <LoginPage 
          onLogin={handleLogin} 
          onNavigateHome={() => setCurrentPage('home')}
        />
      )}
      {currentPage === 'home' && (
        <HomePage
          user={user}
          onNavigate={setCurrentPage}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'upload' && (user || localStorage.getItem('access_token')) && (
        <UploadPage
          user={user || { email: currentUser?.email || '', name: currentUser?.email || '' }}
          onNavigate={setCurrentPage}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'result' && (user || localStorage.getItem('access_token')) && (
        <ResultPage
          user={user || { email: currentUser?.email || '', name: currentUser?.email || '' }}
          requestId={null}
          onNavigate={setCurrentPage}
          onLogout={handleLogout}
        />
      )}
      {currentPage === 'profile' && (user || localStorage.getItem('access_token')) && (
        <ProfilePage
          user={user || { email: currentUser?.email || '', name: currentUser?.email || '' }}
          onNavigate={setCurrentPage}
          onNavigateToResult={navigateToResult}
          onLogout={handleLogout}
        />
      )}
    </>
  );
}
