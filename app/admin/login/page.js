import LoginForm from "./LoginForm";
export const metadata = { title: "Acceso administrador", robots: { index: false } };
export default function LoginPage() {
  return (
    <main className="login-wrap">
      <LoginForm />
    </main>
  );
}
