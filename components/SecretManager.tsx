
import React, { useState } from 'react';

interface SecretManagerProps {
  onStore: (key: string, value: string) => void;
}

const SecretManager: React.FC<SecretManagerProps> = ({ onStore }) => {
  const [key, setKey] = useState('');
  const [value, setValue] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim() && value.trim()) {
      onStore(key.trim(), value.trim());
      setKey('');
      setValue('');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-3">
      <div>
        <label htmlFor="secret-key" className="block text-sm font-medium text-gray-400 mb-1">
          Secret Key
        </label>
        <input
          id="secret-key"
          type="text"
          value={key}
          onChange={(e) => setKey(e.target.value)}
          placeholder="e.g., GITHUB_TOKEN"
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed text-gray-200"
        />
      </div>
      <div>
        <label htmlFor="secret-value" className="block text-sm font-medium text-gray-400 mb-1">
          Secret Value
        </label>
        <input
          id="secret-value"
          type="password"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          placeholder="Enter secret value"
          className="w-full px-3 py-2 bg-gray-800 border border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:cursor-not-allowed text-gray-200"
        />
      </div>
      <button
        type="submit"
        disabled={!key.trim() || !value.trim()}
        className="w-full px-4 py-2 font-semibold text-white bg-gray-700 rounded-md hover:bg-gray-600 disabled:bg-gray-800 disabled:text-gray-500 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-gray-900 transition-colors"
      >
        Store Secret
      </button>
    </form>
  );
};

export default SecretManager;
