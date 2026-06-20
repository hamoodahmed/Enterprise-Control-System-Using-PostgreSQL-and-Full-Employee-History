import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useLogin } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useLocation } from "wouter";
import { Building2, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Form, FormControl, FormField, FormItem, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";

const loginSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
  password: z.string().min(1, "Password is required"),
});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function Login() {
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLogin();
  
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async (data: LoginFormValues) => {
    try {
      const response = await loginMutation.mutateAsync({ data });
      login(response.token, response.user);
      setLocation("/");
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Authentication failed",
        description: "Invalid email or password. Please try again.",
      });
    }
  };

  return (
    <div className="min-h-screen w-full flex bg-background">
      {/* Left side - Branding */}
      <div className="hidden lg:flex flex-1 flex-col justify-between bg-sidebar p-12 text-white relative overflow-hidden">
        <div className="absolute inset-0 z-0 opacity-10 pointer-events-none">
          <svg className="absolute w-full h-full" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid-pattern" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M0 40L40 0H20L0 20M40 40V20L20 40" stroke="currentColor" strokeWidth="1" fill="none"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid-pattern)" />
          </svg>
        </div>
        
        <div className="relative z-10 flex items-center gap-3 font-bold text-2xl tracking-tight">
          <div className="w-10 h-10 rounded bg-primary flex items-center justify-center text-primary-foreground shadow-lg">
            E
          </div>
          NexusERP
        </div>
        
        <div className="relative z-10 max-w-md">
          <h1 className="text-4xl font-bold tracking-tight mb-6">Enterprise Control Center</h1>
          <p className="text-sidebar-foreground/80 text-lg leading-relaxed mb-8">
            Manage your entire operation from a single, unified platform. Built for high-performance teams that demand precision.
          </p>
          <div className="flex items-center gap-4 text-sm font-medium text-primary">
            <span>Secure Enterprise Login</span>
            <ArrowRight className="h-4 w-4" />
          </div>
        </div>
        
        <div className="relative z-10 text-sm text-sidebar-foreground/60">
          &copy; {new Date().getFullYear()} Nexus Enterprise Systems. All rights reserved.
        </div>
      </div>

      {/* Right side - Form */}
      <div className="flex-1 flex items-center justify-center p-8">
        <div className="w-full max-w-md space-y-8">
          <div className="text-center lg:text-left">
            <div className="lg:hidden flex items-center justify-center gap-2 font-bold text-2xl tracking-tight text-sidebar mb-8">
              <div className="w-8 h-8 rounded bg-primary flex items-center justify-center text-primary-foreground">
                E
              </div>
              NexusERP
            </div>
            <h2 className="text-3xl font-bold tracking-tight text-foreground">Welcome back</h2>
            <p className="text-muted-foreground mt-2">Sign in to your account to continue</p>
          </div>

          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <div className="space-y-4">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <Label className="text-foreground">Corporate Email</Label>
                      <FormControl>
                        <Input 
                          placeholder="name@company.com" 
                          className="h-12 bg-card"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <div className="flex items-center justify-between">
                        <Label className="text-foreground">Password</Label>
                        <a href="#" className="text-sm font-medium text-primary hover:underline">
                          Forgot password?
                        </a>
                      </div>
                      <FormControl>
                        <Input 
                          type="password" 
                          placeholder="••••••••" 
                          className="h-12 bg-card"
                          {...field} 
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              <Button 
                type="submit" 
                className="w-full h-12 text-base font-semibold shadow-md"
                disabled={loginMutation.isPending}
              >
                {loginMutation.isPending ? (
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                ) : (
                  "Sign In"
                )}
              </Button>
              
              <div className="text-center">
                <p className="text-sm text-muted-foreground">
                  For demonstration use: <span className="font-medium text-foreground">admin@erp.com / admin123</span>
                </p>
              </div>
            </form>
          </Form>
        </div>
      </div>
    </div>
  );
}
