import { useState, useEffect } from 'react';
import { User, Camera, Loader2, Save } from 'lucide-react';
import { Button } from '../ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { useAuth } from '@/context/AuthContext';
import * as profileService from '@/services/profileService';

interface ProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function ProfileModal({ isOpen, onClose }: ProfileModalProps) {
  const { user, updateUser } = useAuth();
  const [formData, setFormData] = useState({
    name: '',
    bio: '',
    linkedin: '',
    github: '',
    website: '',
  });
  const [profilePic, setProfilePic] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || '',
        bio: user.bio || '',
        linkedin: user.linkedin || '',
        github: user.github || '',
        website: user.website || '',
      });
      setPreviewUrl(user.profilePic || null);
    }
  }, [user]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
    setError(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setProfilePic(file);
      setPreviewUrl(URL.createObjectURL(file));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const data = new FormData();
      let hasChanges = false;
      
      // Only append fields that have changed and are not empty
      if (formData.name && formData.name !== user?.name) {
        data.append('name', formData.name);
        hasChanges = true;
      }
      if (formData.bio && formData.bio !== user?.bio) {
        data.append('bio', formData.bio);
        hasChanges = true;
      }
      if (formData.linkedin && formData.linkedin !== user?.linkedin) {
        data.append('linkedin', formData.linkedin);
        hasChanges = true;
      }
      if (formData.github && formData.github !== user?.github) {
        data.append('github', formData.github);
        hasChanges = true;
      }
      if (formData.website && formData.website !== user?.website) {
        data.append('website', formData.website);
        hasChanges = true;
      }
      
      if (profilePic) {
        data.append('profilePic', profilePic);
        hasChanges = true;
      }

      // If no changes were made, just close the modal
      if (!hasChanges) {
        onClose();
        return;
      }

      const updatedUser = await profileService.updateProfile(data);
      updateUser(updatedUser);
      onClose();
    } catch (err: any) {
      setError(err.response?.data?.message || err.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-lg bg-gradient-to-br from-gray-900 to-black border-gray-800 p-0 overflow-hidden shadow-2xl">
        <div className="p-8 max-h-[90vh] overflow-y-auto custom-scrollbar">
          <DialogHeader className="mb-8 text-left flex flex-row justify-between items-start gap-4">
            <div>
              <DialogTitle className="text-3xl font-bold text-white mb-2">Edit Profile</DialogTitle>
              <DialogDescription className="text-gray-400">
                Update your personal information and social links.
              </DialogDescription>
            </div>
            {user?.username && (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  window.history.pushState({}, '', `/u/${user.username}`);
                  window.dispatchEvent(new Event('popstate'));
                  onClose();
                }}
                className="border-gray-800 text-gray-300 hover:text-white hover:bg-gray-800 shrink-0 gap-2 text-xs h-9"
              >
                <User size={14} />
                View Public Profile
              </Button>
            )}
          </DialogHeader>

          {/* Hopercoins Card */}
          <div className="mb-6 p-4 rounded-2xl bg-zinc-950/40 border border-zinc-800/80 flex items-center justify-between shadow-[inset_0_1px_1px_rgba(255,255,255,0.05)] relative overflow-hidden group">
            <div className="absolute inset-0 bg-gradient-to-r from-amber-500/5 via-transparent to-transparent pointer-events-none" />
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-amber-400 to-amber-600 flex items-center justify-center shadow-[0_0_15px_rgba(245,158,11,0.3)] group-hover:shadow-[0_0_25px_rgba(245,158,11,0.5)] transition-all duration-300">
                <span className="text-lg font-black text-black select-none">H</span>
              </div>
              <div className="flex flex-col">
                <span className="text-zinc-200 font-bold text-base leading-none">Hopercoin Balance</span>
                <span className="text-xs text-zinc-500 font-medium mt-1">Earned by solving coding problems</span>
              </div>
            </div>
            <div className="flex items-baseline gap-1 bg-amber-500/10 border border-amber-500/20 rounded-full px-4 py-1.5 shadow-[inset_0_1px_0_rgba(255,255,255,0.05)]">
              <span className="text-xl font-extrabold text-amber-400">{user?.hoperCoin ?? 0}</span>
              <span className="text-[10px] font-bold text-amber-500 uppercase tracking-wider">HC</span>
            </div>
          </div>

          {error && (
            <div className="mb-4 p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-red-500 text-sm">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            {/* Profile Pic Upload */}
            <div className="flex flex-col items-center gap-4">
              <div className="relative group">
                <div className="h-24 w-24 rounded-full overflow-hidden border-2 border-gray-800 bg-gray-900 flex items-center justify-center">
                  {previewUrl ? (
                    <img src={previewUrl} alt="Preview" className="h-full w-full object-cover" />
                  ) : (
                    <User size={40} className="text-gray-600" />
                  )}
                </div>
                <label className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer rounded-full">
                  <Camera size={24} className="text-white" />
                  <input type="file" className="hidden" onChange={handleFileChange} accept="image/*" />
                </label>
              </div>
              <span className="text-xs text-gray-500 font-medium">Click to change avatar</span>
            </div>

            <div className="grid gap-6">
              {/* Basic Info */}
              <div className="grid gap-4">
                <div className="grid gap-2">
                  <Label htmlFor="username" className="text-gray-300">Username</Label>
                  <Input
                    id="username"
                    value={user?.username || ''}
                    readOnly
                    className="bg-gray-950 border-gray-800 text-zinc-500 cursor-not-allowed italic"
                  />
                  <p className="text-[10px] text-zinc-600">Usernames cannot be changed once set.</p>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="email" className="text-gray-300">Email Address</Label>
                  <Input
                    id="email"
                    value={user?.email || ''}
                    readOnly
                    className="bg-gray-950 border-gray-800 text-zinc-500 cursor-not-allowed italic"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="name" className="text-gray-300">Full Name</Label>
                  <Input
                    id="name"
                    name="name"
                    placeholder="Your Name"
                    value={formData.name}
                    onChange={handleChange}
                    className="bg-gray-900 border-gray-700 text-white focus:border-gray-500"
                  />
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="bio" className="text-gray-300">Bio</Label>
                  <Textarea
                    id="bio"
                    name="bio"
                    placeholder="Tell us about yourself"
                    value={formData.bio}
                    onChange={handleChange}
                    className="bg-gray-900 border-gray-700 text-white min-h-[80px] focus:border-gray-500"
                  />
                </div>
              </div>

              {/* Social Links */}
              <div className="grid gap-4 pt-4 border-t border-gray-800">
                <h4 className="text-sm font-semibold text-gray-400 uppercase tracking-wider">Social Links</h4>
                
                <div className="grid gap-2">
                  <Label htmlFor="github" className="text-gray-300">GitHub URL</Label>
                  <div className="relative">
                    <i className="fa-brands fa-github absolute left-3 top-3.5 text-gray-500 z-10" />
                    <Input
                      id="github"
                      name="github"
                      type="url"
                      placeholder="https://github.com/username"
                      value={formData.github}
                      onChange={handleChange}
                      className="pl-10 bg-gray-900 border-gray-700 text-white focus:border-gray-500"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="linkedin" className="text-gray-300">LinkedIn URL</Label>
                  <div className="relative">
                    <i className="fa-brands fa-linkedin absolute left-3 top-3.5 text-gray-500 z-10" />
                    <Input
                      id="linkedin"
                      name="linkedin"
                      type="url"
                      placeholder="https://linkedin.com/in/username"
                      value={formData.linkedin}
                      onChange={handleChange}
                      className="pl-10 bg-gray-900 border-gray-700 text-white focus:border-gray-500"
                    />
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="website" className="text-gray-300">Personal Website</Label>
                  <div className="relative">
                    <i className="fa-solid fa-globe absolute left-3 top-3.5 text-gray-500 z-10" />
                    <Input
                      id="website"
                      name="website"
                      type="url"
                      placeholder="https://yourwebsite.com"
                      value={formData.website}
                      onChange={handleChange}
                      className="pl-10 bg-gray-900 border-gray-700 text-white focus:border-gray-500"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-6 border-t border-gray-800">
              <Button
                type="button"
                variant="outline"
                onClick={onClose}
                className="flex-1 border-gray-700 text-white hover:bg-gray-800"
              >
                Cancel
              </Button>
              <Button
                type="submit"
                disabled={loading}
                className="flex-1 bg-gradient-to-r from-gray-200 to-gray-100 text-black hover:from-gray-100 hover:to-white font-bold shadow-lg"
              >
                {loading ? (
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                ) : (
                  <Save className="mr-2 h-4 w-4" />
                )}
                Update Profile
              </Button>
            </div>
          </form>
        </div>
      </DialogContent>
    </Dialog>
  );
}
