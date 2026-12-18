import React, { useRef, useState } from 'react';
import { Camera, Eye, EyeOff, Loader2, LogOut, Trash2 } from 'lucide-react';
import { User } from '../types/index.ts';
import { UserAvatar } from '../components/UserAvatar.tsx';

interface ProfileSettingsPageProps {
  user: User;
  onUpdateProfile: (payload: { name?: string; email?: string; avatarUrl?: string }) => Promise<User>;
  onChangePassword: (currentPassword: string, newPassword: string) => Promise<void>;
  onLogout: () => Promise<void>;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

async function resizeImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas not supported.'));
          return;
        }
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        resolve(canvas.toDataURL('image/jpeg', 0.85));
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function ProfileSettingsPage({
  user,
  onUpdateProfile,
  onChangePassword,
  onLogout,
}: ProfileSettingsPageProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [name, setName] = useState(user.name);
  const [email, setEmail] = useState(user.email);
  const [profileSaving, setProfileSaving] = useState(false);
  const [avatarSaving, setAvatarSaving] = useState(false);
  const [profileMessage, setProfileMessage] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswords, setShowPasswords] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [passwordMessage, setPasswordMessage] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  async function handleAvatarChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setProfileError(null);
    setProfileMessage(null);

    if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
      setProfileError('Please upload a PNG, JPEG, or WebP image.');
      return;
    }

    setAvatarSaving(true);
    try {
      const dataUrl = await resizeImageToDataUrl(file);
      await onUpdateProfile({ avatarUrl: dataUrl });
      setProfileMessage('Profile photo updated.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to upload photo.');
    } finally {
      setAvatarSaving(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  }

  async function handleRemoveAvatar() {
    setAvatarSaving(true);
    setProfileError(null);
    setProfileMessage(null);
    try {
      await onUpdateProfile({ avatarUrl: '' });
      setProfileMessage('Profile photo removed.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Unable to remove photo.');
    } finally {
      setAvatarSaving(false);
    }
  }

  async function handleProfileSubmit(e: React.FormEvent) {
    e.preventDefault();
    setProfileError(null);
    setProfileMessage(null);

    if (name.trim().length < 2) {
      setProfileError('Name must be at least 2 characters.');
      return;
    }
    if (!EMAIL_REGEX.test(email.trim().toLowerCase())) {
      setProfileError('Please enter a valid email address.');
      return;
    }

    setProfileSaving(true);
    try {
      await onUpdateProfile({ name: name.trim(), email: email.trim().toLowerCase() });
      setProfileMessage('Profile details saved.');
    } catch (err) {
      setProfileError(err instanceof Error ? err.message : 'Failed to update profile.');
    } finally {
      setProfileSaving(false);
    }
  }

  async function handlePasswordSubmit(e: React.FormEvent) {
    e.preventDefault();
    setPasswordError(null);
    setPasswordMessage(null);

    if (!currentPassword) {
      setPasswordError('Please enter your current password.');
      return;
    }
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      setPasswordError('New password must be at least 8 characters and include a letter and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError('New passwords do not match.');
      return;
    }

    setPasswordSaving(true);
    try {
      await onChangePassword(currentPassword, newPassword);
      setCurrentPassword('');
      setNewPassword('');
      setConfirmPassword('');
      setPasswordMessage('Password updated successfully.');
    } catch (err) {
      setPasswordError(err instanceof Error ? err.message : 'Failed to change password.');
    } finally {
      setPasswordSaving(false);
    }
  }

  const memberSince = new Date(user.createdAt).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#30351F]">
          Profile &amp; Settings
        </h1>
        <p className="mt-1 text-sm text-[#806B58]">
          Manage your personal details, profile picture, and password.
        </p>
      </div>

      {/* Profile Overview & Avatar Upload */}
      <div className="glass-card rounded-2xl p-6 sm:p-7">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5 pb-6 border-b border-[#806B58]/15">
          <div className="flex items-center gap-4">
            <UserAvatar user={user} size="lg" />
            <div>
              <h2 className="font-display text-xl font-semibold text-[#30351F]">{user.name}</h2>
              <p className="text-sm text-[#806B58]">{user.email}</p>
              <p className="mt-1 text-xs text-[#806B58]">Member since {memberSince}</p>
            </div>
          </div>

          <div className="flex items-center gap-2.5 flex-wrap">
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              className="hidden"
              id="avatar-upload"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarSaving}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#30351F] text-[#FFF5EA] text-xs font-medium hover:bg-[#242817] disabled:opacity-60 cozy-transition whitespace-nowrap shrink-0"
            >
              {avatarSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <span>Upload Photo</span>
            </button>

            {user.avatarUrl && (
              <button
                type="button"
                onClick={handleRemoveAvatar}
                disabled={avatarSaving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-[#806B58]/25 text-xs font-medium text-[#806B58] hover:text-[#A63A2B] hover:border-[#A63A2B]/30 cozy-transition whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Remove</span>
              </button>
            )}
          </div>
        </div>

        <form onSubmit={handleProfileSubmit} className="mt-6 space-y-4">
          {profileError && (
            <div className="px-4 py-3 rounded-xl bg-[#A63A2B]/10 border border-[#A63A2B]/20 text-sm text-[#8F2424]">
              {profileError}
            </div>
          )}
          {profileMessage && (
            <div className="px-4 py-3 rounded-xl bg-[#B8C9AE]/35 border border-[#5C7050]/25 text-sm text-[#30351F]">
              {profileMessage}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="profile-name" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Full Name
              </label>
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
              />
            </div>

            <div>
              <label htmlFor="profile-email" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Email Address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={profileSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] disabled:opacity-60 cozy-transition whitespace-nowrap shrink-0"
            >
              {profileSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      </div>

      {/* Password Update */}
      <div className="glass-card rounded-2xl p-6 sm:p-7">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#806B58]/15">
          <div>
            <h2 className="font-display text-lg font-semibold text-[#30351F]">Change Password</h2>
            <p className="text-xs text-[#806B58] mt-0.5">
              Use at least 8 characters with letters and numbers.
            </p>
          </div>

          <button
            type="button"
            onClick={() => setShowPasswords((prev) => !prev)}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[#806B58] hover:text-[#30351F]"
          >
            {showPasswords ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showPasswords ? 'Hide' : 'Show'}</span>
          </button>
        </div>

        <form onSubmit={handlePasswordSubmit} className="mt-5 space-y-4">
          {passwordError && (
            <div className="px-4 py-3 rounded-xl bg-[#A63A2B]/10 border border-[#A63A2B]/20 text-sm text-[#8F2424]">
              {passwordError}
            </div>
          )}
          {passwordMessage && (
            <div className="px-4 py-3 rounded-xl bg-[#B8C9AE]/35 border border-[#5C7050]/25 text-sm text-[#30351F]">
              {passwordMessage}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label htmlFor="curr-pass" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Current Password
              </label>
              <input
                id="curr-pass"
                type={showPasswords ? 'text' : 'password'}
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
              />
            </div>

            <div>
              <label htmlFor="new-pass" className="block text-sm font-medium text-[#30351F] mb-1.5">
                New Password
              </label>
              <input
                id="new-pass"
                type={showPasswords ? 'text' : 'password'}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
              />
            </div>

            <div>
              <label htmlFor="conf-pass" className="block text-sm font-medium text-[#30351F] mb-1.5">
                Confirm New Password
              </label>
              <input
                id="conf-pass"
                type={showPasswords ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-[#FFF5EA]/80 border border-[#806B58]/25 text-[#30351F] focus:outline-none focus:ring-2 focus:ring-[#30351F]/25"
              />
            </div>
          </div>

          <div className="flex items-center justify-between gap-4 pt-2 flex-wrap">
            <button
              type="button"
              onClick={onLogout}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl border border-[#A63A2B]/30 text-sm font-medium text-[#A63A2B] hover:bg-[#A63A2B]/8 cozy-transition whitespace-nowrap shrink-0"
            >
              <LogOut className="w-4 h-4" />
              <span>Sign Out</span>
            </button>

            <button
              type="submit"
              disabled={passwordSaving}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#30351F] text-[#FFF5EA] text-sm font-medium hover:bg-[#242817] disabled:opacity-60 cozy-transition whitespace-nowrap shrink-0"
            >
              {passwordSaving && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Update Password</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
