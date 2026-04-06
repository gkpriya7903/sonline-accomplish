import { motion } from 'framer-motion';
import { useNavigate } from 'react-router';
import { springs, variants } from '@/lib/animations';
import { Button } from '@/components/ui/button';
import { ArrowRight } from '@phosphor-icons/react';

export function LandingPage() {
    const navigate = useNavigate();

    return (
        <div className="relative min-h-screen w-full overflow-hidden bg-background flex flex-col items-center justify-center p-6 text-center">
            {/* Background Decorative Elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none z-0">
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.1, scale: 1 }}
                    transition={{ duration: 2, ease: "easeOut" }}
                    className="absolute -top-1/4 -right-1/4 w-[800px] h-[800px] rounded-full bg-primary blur-[120px]"
                />
                <motion.div
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 0.05, scale: 1 }}
                    transition={{ duration: 2, delay: 0.5, ease: "easeOut" }}
                    className="absolute -bottom-1/4 -left-1/4 w-[600px] h-[600px] rounded-full bg-primary blur-[100px]"
                />
            </div>

            <div className="z-10 flex flex-col items-center gap-12 max-w-4xl">
                {/* Logo Section */}
                <motion.div
                    initial="initial"
                    animate="animate"
                    variants={variants.fadeUp}
                    transition={springs.gentle}
                    className="flex flex-col items-center gap-4"
                >
                    <img
                        src="/icon.png"
                        alt="Sonline Logo"
                        className="w-32 h-auto"
                    />
                    <h1 className="font-apparat text-[64px] font-light tracking-tight text-foreground leading-tight">
                        Accomplish more with <span className="text-primary font-medium">Sonline</span>
                    </h1>
                    <p className="font-sans text-xl text-muted-foreground max-w-2xl mx-auto">
                        The next-generation AI assistant that helps you automate your daily workflows,
                        manage your tasks, and focus on what truly matters.
                    </p>
                </motion.div>

                {/* CTA Section */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springs.gentle, delay: 0.2 }}
                    className="flex items-center gap-4"
                >
                    <Button
                        size="lg"
                        className="h-14 px-8 text-lg rounded-full group"
                        onClick={() => navigate('/login')}
                    >
                        Get Started
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                    </Button>
                    <Button
                        variant="ghost"
                        size="lg"
                        className="h-14 px-8 text-lg rounded-full"
                        onClick={() => navigate('/')}
                    >
                        Try Free
                    </Button>
                </motion.div>

                {/* Floating Feature Peek */}
                <motion.div
                    initial={{ opacity: 0, y: 40 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ ...springs.gentle, delay: 0.4 }}
                    className="w-full mt-8 bg-card/40 backdrop-blur-xl border border-border rounded-2xl p-8 shadow-2xl overflow-hidden relative"
                >
                    <div className="absolute top-0 left-0 w-full h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                        <div className="flex flex-col gap-2">
                            <h3 className="font-apparat text-lg font-medium text-foreground">Intelligent</h3>
                            <p className="text-sm text-muted-foreground">Advanced AI understanding of your complex task requirements.</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="font-apparat text-lg font-medium text-foreground">Automated</h3>
                            <p className="text-sm text-muted-foreground">Seamlessly connects to your favorite tools and platforms.</p>
                        </div>
                        <div className="flex flex-col gap-2">
                            <h3 className="font-apparat text-lg font-medium text-foreground">Secure</h3>
                            <p className="text-sm text-muted-foreground">Your data is always encrypted and protected by enterprise-grade security.</p>
                        </div>
                    </div>
                </motion.div>
            </div>

            <footer className="mt-auto py-8 w-full text-center text-sm text-muted-foreground/60 font-sans z-10">
                © 2026 Sonline LLC. All rights reserved.
            </footer>
        </div>
    );
}
