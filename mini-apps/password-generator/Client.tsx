'use client';

import { useState, useCallback } from 'react';
import { useLanguage } from '@/contexts/LanguageContext';

interface PasswordConfig {
  length: number;
  uppercase: boolean;
  lowercase: boolean;
  numbers: boolean;
  symbols: boolean;
}

function generatePassword(config: PasswordConfig): string {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const lowercase = 'abcdefghijklmnopqrstuvwxyz';
  const numbers = '0123456789';
  const symbols = '!@#$%^&*()_+-=[]{}|;:,.<>?';

  let chars = '';
  if (config.uppercase) chars += uppercase;
  if (config.lowercase) chars += lowercase;
  if (config.numbers) chars += numbers;
  if (config.symbols) chars += symbols;

  if (!chars) return '';

  let password = '';
  for (let i = 0; i < config.length; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return password;
}

interface GeneratedPassword {
  id: string;
  value: string;
  strength: 'weak' | 'fair' | 'good' | 'strong';
}

function calculateStrength(password: string): 'weak' | 'fair' | 'good' | 'strong' {
  let score = 0;
  if (password.length >= 8) score++;
  if (password.length >= 12) score++;
  if (password.length >= 16) score++;
  if (/[a-z]/.test(password)) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;

  if (score <= 2) return 'weak';
  if (score <= 4) return 'fair';
  if (score <= 5) return 'good';
  return 'strong';
}

export default function PasswordGenerator() {
  const { t } = useLanguage();
  const [config, setConfig] = useState<PasswordConfig>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
  });

  const [passwords, setPasswords] = useState<GeneratedPassword[]>([]);
  const [copied, setCopied] = useState<string | null>(null);

  const handleGenerate = useCallback(() => {
    if (!config.uppercase && !config.lowercase && !config.numbers && !config.symbols) {
      return;
    }

    const password = generatePassword(config);
    const strength = calculateStrength(password);
    setPasswords([{
      id: Date.now().toString(),
      value: password,
      strength,
    }]);
    setCopied(null);
  }, [config]);

  const handleCopy = useCallback(async (password: GeneratedPassword) => {
    await navigator.clipboard.writeText(password.value);
    setCopied(password.id);
    setTimeout(() => setCopied(null), 1500);
  }, []);

  const getStrengthColor = (strength: string): string => {
    switch (strength) {
      case 'weak': return 'text-red-400';
      case 'fair': return 'text-yellow-400';
      case 'good': return 'text-blue-400';
      case 'strong': return 'text-green-400';
      default: return 'text-gray-400';
    }
  };

  const getStrengthBgColor = (strength: string): string => {
    switch (strength) {
      case 'weak': return 'bg-red-900/20 border-red-700';
      case 'fair': return 'bg-yellow-900/20 border-yellow-700';
      case 'good': return 'bg-blue-900/20 border-blue-700';
      case 'strong': return 'bg-green-900/20 border-green-700';
      default: return 'bg-gray-900/20 border-gray-700';
    }
  };

  return (
    <div>
      <div className="text-center mb-8">
        <div className="text-4xl mb-4">🔐</div>
        <h1 className="text-2xl text-white mb-2">{t('miniApp_passwordGenerator_name')}</h1>
        <p className="text-gray-400">
          {t('miniApp_passwordGenerator_desc')}
        </p>
      </div>

      {/* Controls */}
      <div className="border border-gray-700 p-4 mb-6">
        {/* Length */}
        <div className="mb-4">
          <div className="flex justify-between items-center mb-2">
            <label className="text-gray-500 text-xs">{t('miniApp_passwordGenerator_passwordLength')}</label>
            <span className="text-cyan-400 font-mono">{config.length}</span>
          </div>
          <input
            type="range"
            min="4"
            max="64"
            value={config.length}
            onChange={(e) => setConfig({ ...config, length: Number(e.target.value) })}
            className="w-full bg-gray-900 border border-gray-700 focus:border-cyan-400"
          />
        </div>

        {/* Character Set Options */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
          {[
            { key: 'uppercase', label: `${t('miniApp_passwordGenerator_uppercase')} (A-Z)` },
            { key: 'lowercase', label: `${t('miniApp_passwordGenerator_lowercase')} (a-z)` },
            { key: 'numbers', label: `${t('miniApp_passwordGenerator_numbers')} (0-9)` },
            { key: 'symbols', label: `${t('miniApp_passwordGenerator_symbols')} (!@#$)` },
          ].map(({ key, label }) => (
            <label key={key} className="flex items-center cursor-pointer">
              <input
                type="checkbox"
                checked={config[key as keyof PasswordConfig] as boolean}
                onChange={(e) => setConfig({
                  ...config,
                  [key]: e.target.checked
                })}
                className="w-4 h-4 bg-gray-900 border border-gray-700 rounded accent-cyan-400"
              />
              <span className="ml-2 text-gray-400 text-sm">{label}</span>
            </label>
          ))}
        </div>

        {/* Generate Button */}
        <button
          onClick={handleGenerate}
          disabled={!config.uppercase && !config.lowercase && !config.numbers && !config.symbols}
          className="w-full bg-cyan-400 text-black px-4 py-2 hover:bg-cyan-300 transition-colors font-medium disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {t('miniApp_passwordGenerator_generatePassword')}
        </button>
      </div>

      {/* Generated Password */}
      {passwords.length > 0 && (
        <div className={`border p-4 mb-6 ${getStrengthBgColor(passwords[0].strength)}`}>
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="text-gray-500 text-xs mb-2">{t('miniApp_passwordGenerator_generatedPassword')}</p>
              <code className="text-white font-mono text-lg break-all">{passwords[0].value}</code>
            </div>
            <button
              onClick={() => handleCopy(passwords[0])}
              className="text-gray-500 hover:text-cyan-400 transition-colors"
            >
              {copied === passwords[0].id ? (
                <span className="text-cyan-400 text-sm">{t('miniApp_common_copied')}</span>
              ) : (
                <span className="text-sm">{t('miniApp_common_copy')}</span>
              )}
            </button>
          </div>

          <div className="flex items-center justify-between pt-4 border-t border-gray-700/50">
            <span className="text-gray-400 text-xs">{t('miniApp_passwordGenerator_strength')}:</span>
            <span className={`text-xs font-medium uppercase ${getStrengthColor(passwords[0].strength)}`}>
              {t(`miniApp_passwordGenerator_strength_${passwords[0].strength}` as any)}
            </span>
          </div>
        </div>
      )}

      {/* Empty State */}
      {passwords.length === 0 && (
        <div className="border border-gray-700 p-8 text-center">
          <p className="text-gray-500">{t('miniApp_passwordGenerator_emptyState')}</p>
        </div>
      )}

      {/* Info */}
      <div className="mt-6 text-gray-500 text-xs">
        <p>{t('miniApp_passwordGenerator_privacyNote')}</p>
      </div>
    </div>
  );
}
