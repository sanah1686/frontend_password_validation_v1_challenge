import type { CSSProperties, Dispatch, SetStateAction } from 'react';
import { useState } from 'react';

interface CreateUserFormProps {
  setUserWasCreated: Dispatch<SetStateAction<boolean>>;
}

const API_BASE_URL = 'https://api.challenge.hennge.com/password-validation-challenge-api/001';
const AUTH_TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJhdWQiOlsic2FuYWhha2ltLndvcmtAZ21haWwuY29tIl0sImlzcyI6Imhlbm5nZS1hZG1pc3Npb24tY2hhbGxlbmdlIiwic3ViIjoiY2hhbGxlbmdlIn0.xo1KNi2FK6AVmPCHkrbcEEPFNB6RGohexBPFUaptMO0';

interface PasswordValidation {
  isValid: boolean;
  errors: string[];
}

function validatePassword(password: string): PasswordValidation {
  const errors: string[] = [];

  if (password.length < 10) {
    errors.push('Password must be at least 10 characters long');
  }
  if (password.length > 24) {
    errors.push('Password must be at most 24 characters long');
  }
  if (password.includes(' ')) {
    errors.push('Password cannot contain spaces');
  }
  if (!/\d/.test(password)) {
    errors.push('Password must contain at least one number');
  }
  if (!/[A-Z]/.test(password)) {
    errors.push('Password must contain at least one uppercase letter');
  }
  if (!/[a-z]/.test(password)) {
    errors.push('Password must contain at least one lowercase letter');
  }

  return {
    isValid: errors.length === 0,
    errors,
  };
}

function CreateUserForm({ setUserWasCreated }: CreateUserFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const passwordValidation = validatePassword(password);
  const canSubmit = username.trim() !== '' && passwordValidation.isValid && !isSubmitting;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!canSubmit) {
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch(`${API_BASE_URL}/challenge-signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AUTH_TOKEN}`,
        },
        body: JSON.stringify({ username, password }),
      });

      if (response.ok) {
        setUserWasCreated(true);
        return;
      }

      if (response.status === 401 || response.status === 403) {
        console.log('Unauthorized access - check your authentication token.');
        setErrorMessage('Not authenticated to access this resource.');
        return;
      }

      if (response.status === 500) {
        setErrorMessage('Something went wrong, please try again.');
        return;
      }

      if (response.status === 422) {
        const data = await response.json();
        if (data.errors && data.errors.includes('not_allowed')) {
          setErrorMessage('Sorry, the entered password is not allowed, please try a different one.');
          return;
        }
      }

      setErrorMessage('Something went wrong, please try again.');
    } catch {
      setErrorMessage('Something went wrong, please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const isPasswordInvalid = password.length > 0 && !passwordValidation.isValid;

  return (
    <>
      <div style={formWrapper}>
        <form style={form} onSubmit={handleSubmit}>
          <label htmlFor="username" style={formLabel}>Username</label>
          <input
            id="username"
            style={formInput}
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            aria-invalid={username.length > 0 && username.trim() === '' ? true : undefined}
          />

          <label htmlFor="password" style={formLabel}>Password</label>
          <input
            id="password"
            type="password"
            style={formInput}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-invalid={isPasswordInvalid ? true : undefined}
          />

          {passwordValidation.errors.length > 0 && (
            <ul style={validationList}>
              {passwordValidation.errors.map((error) => (
                <li key={error} style={validationItem}>{error}</li>
              ))}
            </ul>
          )}

          {error && (
            <div style={errorStyle}>{error}</div>
          )}

          <button type="submit" style={formButton} disabled={!canSubmit}>
            Create User
          </button>
        </form>
      </div>
    </>
  );
}

export { CreateUserForm };

const formWrapper: CSSProperties = {
  maxWidth: '500px',
  width: '80%',
  backgroundColor: '#efeef5',
  padding: '24px',
  borderRadius: '8px',
};

const form: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: '8px',
};

const formLabel: CSSProperties = {
  fontWeight: 700,
};

const formInput: CSSProperties = {
  outline: 'none',
  padding: '8px 16px',
  height: '40px',
  fontSize: '14px',
  backgroundColor: '#f8f7fa',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  borderRadius: '4px',
};

const formButton: CSSProperties = {
  outline: 'none',
  borderRadius: '4px',
  border: '1px solid rgba(0, 0, 0, 0.12)',
  backgroundColor: '#7135d2',
  color: 'white',
  fontSize: '16px',
  fontWeight: 500,
  height: '40px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  marginTop: '8px',
  alignSelf: 'flex-end',
  cursor: 'pointer',
};

const validationList: CSSProperties = {
  margin: '8px 0 0 0',
  padding: '0 0 0 20px',
  color: '#c41e3a',
  fontSize: '14px',
};

const validationItem: CSSProperties = {
  marginBottom: '4px',
};

const errorStyle: CSSProperties = {
  marginTop: '8px',
  padding: '8px',
  backgroundColor: '#fee2e2',
  border: '1px solid #ef4444',
  borderRadius: '4px',
  color: '#b91c1c',
  fontSize: '14px',
};
