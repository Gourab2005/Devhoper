import React, { useState } from 'react';
import { Mail, Lock, User, ArrowRight } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Checkbox } from "@/components/ui/checkbox"
import { Label } from "@/components/ui/label"

interface AuthModalProps {
  type: 'signin' | 'signup';
  isOpen: boolean;
  onClose: () => void;
}

export default function AuthModal({ type, isOpen, onClose }: AuthModalProps) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });

  const isSignUp = type === 'signup';

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // API call will be added later
    console.log('Form submitted:', formData);
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md bg-gradient-to-br from-gray-900 to-black border-gray-800 p-0 overflow-hidden shadow-2xl">
        {/* Content */}
        <div className="p-8">
          {/* Header */}
          <DialogHeader className="mb-8 text-left">
            <DialogTitle className="text-3xl font-bold text-white mb-2">
              {isSignUp ? 'Create Account' : 'Sign In'}
            </DialogTitle>
            <DialogDescription className="text-gray-400">
              {isSignUp
                ? 'Start mastering development today'
                : 'Welcome back to Devhoper'}
            </DialogDescription>
          </DialogHeader>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name Field (Sign Up Only) */}
            {isSignUp && (
              <div className="grid gap-2">
                <Label htmlFor="name" className="text-gray-300">Full Name</Label>
                <div className="relative">
                  <User size={20} className="absolute left-3 top-3 text-gray-600 z-10" />
                  <Input
                    id="name"
                    type="text"
                    name="name"
                    placeholder="John Doe"
                    value={formData.name}
                    onChange={handleChange}
                    className="pl-10 h-11 bg-gray-900 border-gray-700 focus:border-gray-500 text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
            )}

            {/* Email Field */}
            <div className="grid gap-2">
              <Label htmlFor="email" className="text-gray-300">Email Address</Label>
              <div className="relative">
                <Mail size={20} className="absolute left-3 top-3 text-gray-600 z-10" />
                <Input
                  id="email"
                  type="email"
                  name="email"
                  placeholder="you@example.com"
                  value={formData.email}
                  onChange={handleChange}
                  className="pl-10 h-11 bg-gray-900 border-gray-700 focus:border-gray-500 text-white placeholder:text-gray-500"
                />
              </div>
            </div>

            {/* Password Field */}
            <div className="grid gap-2">
              <Label htmlFor="password" className="text-gray-300">Password</Label>
              <div className="relative">
                <Lock size={20} className="absolute left-3 top-3 text-gray-600 z-10" />
                <Input
                  id="password"
                  type="password"
                  name="password"
                  placeholder="••••••••"
                  value={formData.password}
                  onChange={handleChange}
                  className="pl-10 h-11 bg-gray-900 border-gray-700 focus:border-gray-500 text-white placeholder:text-gray-500"
                />
              </div>
            </div>

            {/* Confirm Password Field (Sign Up Only) */}
            {isSignUp && (
              <div className="grid gap-2">
                <Label htmlFor="confirmPassword" className="text-gray-300">Confirm Password</Label>
                <div className="relative">
                  <Lock size={20} className="absolute left-3 top-3 text-gray-600 z-10" />
                  <Input
                    id="confirmPassword"
                    type="password"
                    name="confirmPassword"
                    placeholder="••••••••"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    className="pl-10 h-11 bg-gray-900 border-gray-700 focus:border-gray-500 text-white placeholder:text-gray-500"
                  />
                </div>
              </div>
            )}

            {/* Remember Me / Forgot Password (Sign In Only) */}
            {!isSignUp && (
              <div className="flex items-center justify-between text-sm">
                <div className="flex items-center space-x-2">
                  <Checkbox id="remember" className="border-gray-700 data-[state=checked]:bg-gray-400 data-[state=checked]:text-black" />
                  <Label htmlFor="remember" className="text-gray-400 cursor-pointer">Remember me</Label>
                </div>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  Forgot password?
                </a>
              </div>
            )}

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full h-11 bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white font-semibold shadow-lg transition-all"
            >
              {isSignUp ? 'Create Account' : 'Sign In'}
              <ArrowRight className="ml-2" size={18} />
            </Button>
          </form>

          {/* Divider */}
          <div className="my-6 relative">
            <div className="absolute inset-0 flex items-center">
              <div className="w-full border-t border-gray-800" />
            </div>
            <div className="relative flex justify-center text-sm">
              <span className="px-2 bg-black text-gray-500">or</span>
            </div>
          </div>

          {/* OAuth (Placeholder) */}
          <Button
            variant="outline"
            className="w-full h-11 border-gray-700 hover:border-gray-600 hover:bg-gray-900/50 text-white font-medium"
          >
            Continue with GitHub
          </Button>

          {/* Toggle Link */}
          <div className="mt-6 text-center text-sm text-gray-400">
            {isSignUp ? (
              <>
                Already have an account?{' '}
                <button
                  onClick={onClose}
                  className="text-white hover:text-gray-300 font-medium transition-colors"
                >
                  Sign in
                </button>
              </>
            ) : (
              <>
                Don't have an account?{' '}
                <button
                  onClick={onClose}
                  className="text-white hover:text-gray-300 font-medium transition-colors"
                >
                  Sign up
                </button>
              </>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
