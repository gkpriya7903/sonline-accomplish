import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate } from 'react-router';
import { springs, variants } from '@/lib/animations';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, EnvelopeSimple, Lock, SpinnerGap, X } from '@phosphor-icons/react';

export function LoginPage() {
    const navigate = useNavigate();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleLogin = (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        // Simulate login delay
        setTimeout(() => {
            setIsLoading(false);
            navigate('/home');
        }, 1500);
    };

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-background flex flex-col items-center justify-center p-6">
            {/* Background Decorative Gradient */}
            <div className="absolute inset-0 bg-gradient-to-br from-primary/5 via-transparent to-primary/5 pointer-events-none" />

            <motion.div
                initial="initial"
                animate="animate"
                variants={variants.fadeUp}
                transition={springs.gentle}
                className="relative z-10 w-full max-w-md"
            >
                <button
                    onClick={() => navigate('/')}
                    className="absolute -top-16 left-0 flex items-center gap-2 text-sm text-muted-foreground hover:text-foreground transition-colors group"
                >
                    <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
                    Back to landing
                </button>

                <div className="relative bg-card/50 backdrop-blur-2xl border border-border rounded-3xl p-10 shadow-3xl shadow-primary/5">
                    {/* X Close Button */}
                    <button
                        onClick={() => navigate('/')}
                        className="absolute top-4 right-4 p-1.5 rounded-full text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
                        title="Back to landing"
                    >
                        <X className="w-4 h-4" />
                    </button>
                    <div className="flex flex-col items-center gap-6 mb-10 text-center">
                        <img src="/icon.png" alt="Sonline Logo" className="w-28 h-auto drop-shadow-md" />
                        <div>
                            <h1 className="font-apparat text-3xl font-medium text-foreground mb-2">Welcome Back</h1>
                            <p className="text-muted-foreground">Sign in to your Sonline account</p>
                        </div>
                    </div>

                    <form onSubmit={handleLogin} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="email">Email Address</Label>
                            <div className="relative">
                                <EnvelopeSimple className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="email"
                                    type="email"
                                    placeholder="name@example.com"
                                    className="pl-10 h-11 rounded-xl bg-background/50"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between">
                                <Label htmlFor="password">Password</Label>
                                <button type="button" className="text-xs text-primary hover:underline">
                                    Forgot password?
                                </button>
                            </div>
                            <div className="relative">
                                <Lock className="absolute left-3 top-3 w-5 h-5 text-muted-foreground" />
                                <Input
                                    id="password"
                                    type="password"
                                    placeholder="••••••••"
                                    className="pl-10 h-11 rounded-xl bg-background/50"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                    required
                                />
                            </div>
                        </div>

                        <Button
                            type="submit"
                            className="w-full h-12 rounded-xl text-md font-medium"
                            disabled={isLoading}
                        >
                            <AnimatePresence mode="wait">
                                {isLoading ? (
                                    <motion.div
                                        key="loading"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                        className="flex items-center gap-2"
                                    >
                                        <SpinnerGap className="w-5 h-5 animate-spin" />
                                        Signing in...
                                    </motion.div>
                                ) : (
                                    <motion.span
                                        key="text"
                                        initial={{ opacity: 0 }}
                                        animate={{ opacity: 1 }}
                                        exit={{ opacity: 0 }}
                                    >
                                        Sign In
                                    </motion.span>
                                )}
                            </AnimatePresence>
                        </Button>
                    </form>

                    <div className="mt-8 text-center text-sm">
                        <span className="text-muted-foreground">Don't have an account? </span>
                        <button className="text-primary font-medium hover:underline">
                            Create an account
                        </button>
                    </div>
                </div>
            </motion.div>

            <footer className="mt-auto py-8 w-full text-center text-xs text-muted-foreground/40 font-sans z-10">
                Secure authentication powered by Sonline Shield
            </footer>
        </div>
    );
}
