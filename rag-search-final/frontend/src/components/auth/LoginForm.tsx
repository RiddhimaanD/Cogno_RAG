import { useState, type FormEvent } from "react";
import { useAuth } from "../../hooks/useAuth";
import { Button } from "../ui/Button";
interface LoginFormProps {
    onSuccess?: () => void;
}
export function LoginForm({ onSuccess }: LoginFormProps) {
    const { signIn } = useAuth();
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    async function handleSubmit(e: FormEvent) {
        e.preventDefault();
        setSubmitting(true);
        setError(null);
        try {
            await signIn(email, password);
            onSuccess?.();
        }
        catch (err) {
            setError(err instanceof Error ? err.message : "Sign in failed");
        }
        finally {
            setSubmitting(false);
        }
    }
    return (<form onSubmit={handleSubmit} noValidate>
      {error && <div className="form-error">{error}</div>}
      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input id="login-email" className="input" type="email" autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)}/>
      </div>
      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input id="login-password" className="input" type="password" autoComplete="current-password" required value={password} onChange={(e) => setPassword(e.target.value)}/>
      </div>
      <Button type="submit" block loading={submitting}>
        Sign in
      </Button>
    </form>);
}
