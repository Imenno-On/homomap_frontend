import { useState } from 'react';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Label } from './ui/label';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from './ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from './ui/tabs';
import { Grid3x3, Video, AlertCircle } from 'lucide-react';
import { useLogin, useRegister, useMe } from '../api/hooks';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

interface LoginPageProps {
  onLogin: (email: string, password: string, name: string) => void;
  onNavigateHome?: () => void;
}

export function LoginPage({ onLogin, onNavigateHome }: LoginPageProps) {
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [registerEmail, setRegisterEmail] = useState('');
  const [registerPassword, setRegisterPassword] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loginMutation = useLogin();
  const registerMutation = useRegister();
  const { data: user } = useMe();

  // Если пользователь уже авторизован, вызываем onLogin
  if (user && !loginMutation.isSuccess && !registerMutation.isSuccess) {
    onLogin(user.email, '', user.email);
  }

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    try {
      await loginMutation.mutateAsync({
        username: loginEmail,
        password: loginPassword,
      });
      // onLogin будет вызван через useMe hook
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка входа. Проверьте email и пароль.');
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (registerPassword.length < 6) {
      setError('Пароль должен содержать минимум 6 символов');
      return;
    }
    try {
      await registerMutation.mutateAsync({
        email: registerEmail,
        password: registerPassword,
      });
      // После регистрации автоматически логинимся
      await loginMutation.mutateAsync({
        username: registerEmail,
        password: registerPassword,
      });
      // onLogin будет вызван через useMe hook
    } catch (err: any) {
      setError(err.response?.data?.detail || 'Ошибка регистрации. Возможно, такой email уже зарегистрирован.');
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      {onNavigateHome && (
        <button
          onClick={onNavigateHome}
          className="absolute top-4 left-4 text-white hover:text-blue-400 transition-colors flex items-center gap-2"
        >
          <Grid3x3 className="w-5 h-5" />
          <span>На главную</span>
        </button>
      )}
      <div className="w-full max-w-6xl grid lg:grid-cols-2 gap-8 items-center">
        {/* Left side - Branding */}
        <div className="text-white space-y-6 hidden lg:block">
          <div className="flex items-center gap-3 mb-8">
            <div className="bg-blue-500 p-3 rounded-xl">
              <Grid3x3 className="w-8 h-8" />
            </div>
            <span className="text-2xl">HomoMapper</span>
          </div>
          <h1 className="text-5xl">
            Картирование помещений
            <br />
            <span className="text-blue-400">нового поколения</span>
          </h1>
          <p className="text-xl text-slate-300">
            Получайте точные планы помещений с помощью обычной камеры
          </p>
          <div className="grid grid-cols-2 gap-4 pt-8">
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-lg border border-white/10">
              <Video className="w-8 h-8 text-blue-400 mb-2" />
              <div className="text-sm text-slate-300">Просто загрузите видео</div>
            </div>
            <div className="bg-white/5 backdrop-blur-sm p-4 rounded-lg border border-white/10">
              <Grid3x3 className="w-8 h-8 text-blue-400 mb-2" />
              <div className="text-sm text-slate-300">Получите точную карту</div>
            </div>
          </div>
        </div>

        {/* Right side - Auth forms */}
        <div className="w-full">
          <Tabs defaultValue="login" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="login">Вход</TabsTrigger>
              <TabsTrigger value="register">Регистрация</TabsTrigger>
            </TabsList>

            <TabsContent value="login">
              <Card>
                <CardHeader>
                  <CardTitle>Войти в систему</CardTitle>
                  <CardDescription>
                    Введите свои данные для доступа к платформе
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Ошибка</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleLogin} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="login-email">Email</Label>
                      <Input
                        id="login-email"
                        type="email"
                        placeholder="example@email.com"
                        value={loginEmail}
                        onChange={(e) => setLoginEmail(e.target.value)}
                        required
                        disabled={loginMutation.isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="login-password">Пароль</Label>
                      <Input
                        id="login-password"
                        type="password"
                        placeholder="••••••••"
                        value={loginPassword}
                        onChange={(e) => setLoginPassword(e.target.value)}
                        required
                        disabled={loginMutation.isLoading}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={loginMutation.isLoading}>
                      {loginMutation.isLoading ? 'Вход...' : 'Войти'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="register">
              <Card>
                <CardHeader>
                  <CardTitle>Создать аккаунт</CardTitle>
                  <CardDescription>
                    Зарегистрируйтесь для начала работы
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  {error && (
                    <Alert variant="destructive" className="mb-4">
                      <AlertCircle className="h-4 w-4" />
                      <AlertTitle>Ошибка</AlertTitle>
                      <AlertDescription>{error}</AlertDescription>
                    </Alert>
                  )}
                  <form onSubmit={handleRegister} className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="register-email">Email</Label>
                      <Input
                        id="register-email"
                        type="email"
                        placeholder="example@email.com"
                        value={registerEmail}
                        onChange={(e) => setRegisterEmail(e.target.value)}
                        required
                        disabled={registerMutation.isLoading || loginMutation.isLoading}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="register-password">Пароль (минимум 6 символов)</Label>
                      <Input
                        id="register-password"
                        type="password"
                        placeholder="••••••••"
                        value={registerPassword}
                        onChange={(e) => setRegisterPassword(e.target.value)}
                        required
                        minLength={6}
                        disabled={registerMutation.isLoading || loginMutation.isLoading}
                      />
                    </div>
                    <Button type="submit" className="w-full" disabled={registerMutation.isLoading || loginMutation.isLoading}>
                      {registerMutation.isLoading || loginMutation.isLoading ? 'Регистрация...' : 'Зарегистрироваться'}
                    </Button>
                  </form>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
