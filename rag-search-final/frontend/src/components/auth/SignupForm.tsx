import { useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
interface SignupFormProps {
    onSuccess?: () => void;
}
export function SignupForm({ onSuccess }: SignupFormProps) {
    const { signUp } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [confirmationSent, setConfirmationSent] = useState(false);
    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setError(null);
        if (password.length < 8) {
            setError("Password must be at least 8 characters");
            return;
        }
        if (password !== confirmPassword) {
            setError("Passwords don't match");
            return;
        }
        setSubmitting(true);
        try {
            await signUp(email, password);
            setConfirmationSent(true);
            onSuccess?.();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Sign up failed");
        }
        finally {
            setSubmitting(false);
        }
    }
    if (confirmationSent) {
        return (<div className="card card-indexed">
        <p>
          Account created. If email confirmation is enabled on this Supabase
          project, check <strong>{email}</strong> for a confirmation link
          before signing in.
        </p>
      </div>);
    }
    return (<form onSubmit={handleSubmit} noValidate>
      {error && <div className="form-error">{error}</div>}
      <div className="field">
        <label htmlFor="signup-email">Email</label>
        <input id="signup-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}/>
      </div>
      <div className="field">
        <label htmlFor="signup-password">Password</label>
        <input id="signup-password" className="input" type="password" autoComplete="new-password" required value={password} onChange={(e) => setPassword(e.target.value)}/>
      </div>
      <div className="field">
        <label htmlFor="signup-confirm">Confirm password</label>
        <input id="signup-confirm" className="input" type="password" autoComplete="new-password" required value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)}/>
      </div>
      <Button type="submit" block loading={submitting}>
        Create account
      </Button>
    </form>);
}
