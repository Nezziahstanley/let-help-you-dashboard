import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth-context';
import { Button } from '../components/ui/button';
import { Input } from '../components/ui/input';
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '../components/ui/card';
import { Label } from '../components/ui/label';
import { Vote, ShieldCheck, Lock, User as UserIcon, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { motion } from 'framer-motion';

export const Login: React.FC = () => {
  const [matricNumber, setMatricNumber] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!matricNumber || !password) {
      toast.error('Please enter both Matric Number and Password');
      return;
    }

    setIsLoading(true);
    try {
      const success = await login(matricNumber, password);
      if (success) {
        toast.success('Login successful!');
        if (matricNumber.startsWith('ADMIN')) {
          navigate('/admin');
        } else {
          navigate('/student');
        }
      } else {
        toast.error('Invalid credentials. Try ADMIN001 / admin or STU001 / student');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden">
        <div className="absolute -top-24 -left-24 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="w-full max-w-md z-10"
      >
        <div className="flex flex-col items-center mb-8">
          <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20 mb-4">
            <Vote size={32} />
          </div>
          <h1 className="text-3xl font-bold text-slate-900 tracking-tight">UniVote</h1>
          <p className="text-slate-500 mt-2 text-center">Secure Electronic Voting System for University Elections</p>
        </div>

        <Card className="border-slate-200 shadow-xl shadow-slate-200/50 overflow-hidden">
          <CardHeader className="space-y-1 bg-white border-b border-slate-100">
            <CardTitle className="text-xl">Welcome back</CardTitle>
            <CardDescription>
              Enter your credentials to access your voting portal
            </CardDescription>
          </CardHeader>
          <form onSubmit={handleSubmit}>
            <CardContent className="space-y-4 pt-6">
              <div className="space-y-2">
                <Label htmlFor="matricNumber">Matric / Admin ID</Label>
                <div className="relative">
                  <UserIcon className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="matricNumber" 
                    placeholder="e.g. STU001 or ADMIN001" 
                    className="pl-10"
                    value={matricNumber}
                    onChange={(e) => setMatricNumber(e.target.value)}
                  />
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label htmlFor="password">Password</Label>
                </div>
                <div className="relative">
                  <Lock className="absolute left-3 top-3 h-4 w-4 text-slate-400" />
                  <Input 
                    id="password" 
                    type="password" 
                    placeholder="••••••••"
                    className="pl-10"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
            <CardFooter className="flex flex-col gap-4 border-t border-slate-100 pt-6">
              <Button className="w-full h-11" type="submit" disabled={isLoading}>
                {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <ShieldCheck className="mr-2 h-4 w-4" />}
                Sign In to Vote
              </Button>
              <div className="text-center text-sm text-slate-500">
                <p>Demo Admin: ADMIN001 / admin</p>
                <p>Demo Student: STU001 / student</p>
              </div>
            </CardFooter>
          </form>
        </Card>

        <p className="text-center text-xs text-slate-400 mt-8">
          &copy; {new Date().getFullYear()} University Student Union Government. All rights reserved.
        </p>
      </motion.div>
    </div>
  );
};