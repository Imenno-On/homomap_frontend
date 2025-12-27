import { Button } from './ui/button';
import { Grid3x3, User, LogOut, Upload, Home, History } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from './ui/dropdown-menu';

interface User {
  email: string;
  name: string;
}

interface HeaderProps {
  user: User | null;
  currentPage: string;
  onNavigate: (page: any) => void;
  onLogout: () => void;
}

export function Header({ user, currentPage, onNavigate, onLogout }: HeaderProps) {
  return (
    <header className="border-b bg-white/50 backdrop-blur-sm sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4 flex items-center justify-between">
        <div className="flex items-center gap-8">
          <button
            onClick={() => onNavigate('home')}
            className="flex items-center gap-2 hover:opacity-80 transition-opacity"
          >
            <div className="bg-blue-500 p-2 rounded-lg">
              <Grid3x3 className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl">HomoMapper</span>
          </button>

          <nav className="hidden md:flex items-center gap-1">
            <Button
              variant={currentPage === 'home' ? 'default' : 'ghost'}
              onClick={() => onNavigate('home')}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Главная
            </Button>
            {user && (
              <>
                <Button
                  variant={currentPage === 'upload' ? 'default' : 'ghost'}
                  onClick={() => onNavigate('upload')}
                  className="gap-2"
                >
                  <Upload className="w-4 h-4" />
                  Загрузить видео
                </Button>
                <Button
                  variant={currentPage === 'profile' ? 'default' : 'ghost'}
                  onClick={() => onNavigate('profile')}
                  className="gap-2"
                >
                  <History className="w-4 h-4" />
                  История
                </Button>
              </>
            )}
          </nav>
        </div>

        {user ? (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="outline" className="gap-2">
                <User className="w-4 h-4" />
                <span className="hidden sm:inline">{user.name}</span>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={() => onNavigate('profile')}>
                <User className="w-4 h-4 mr-2" />
                Личный кабинет
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onClick={onLogout} className="text-red-600">
                <LogOut className="w-4 h-4 mr-2" />
                Выйти
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button onClick={() => onNavigate('login')}>
            Войти
          </Button>
        )}
      </div>
    </header>
  );
}
