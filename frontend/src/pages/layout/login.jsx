import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import LogoEVA from "../../assets/img/logo EVA2.0.png";
import "../../assets/css/login.css";
import { Box, Button, CircularProgress, Container, TextField, Typography } from '@mui/material';

const Login = () => {
  const navigate = useNavigate();
  const { login, isAuthenticated, user, loading } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isAuthenticated || !user?.backendData) return;

    switch (Number(user.backendData.rl)) {
      case 1:
      case 2:
      case 4:
        navigate("/admin");
        break;
      case 3:
        navigate("/satisfaction");
        break;
      default:
        break;
    }
  }, [isAuthenticated, user, navigate]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      await login(email, password);
    } catch (loginError) {
      setError(loginError.message || "No se pudo iniciar sesión.");
    }
  };

  return (
    <Box className="App">
      <Box
        id="login-body"
        className="bodyLogin"
        sx={{ display: 'flex', flexDirection: { xs: 'column', lg: 'row' }, minHeight: '100vh' }}
      >
        <Box
          className="container-img"
          sx={{ flex: 1, display: { xs: 'block', lg: 'none' }, textAlign: 'center', mb: 2 }}
        >
          <img src={LogoEVA} alt="Logo EVA" style={{ maxWidth: '100%', height: 'auto' }} />
        </Box>

        <Container
          className="login-container"
          sx={{
            flex: 1,
            maxWidth: 'sm',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            gap: 3,
          }}
        >
          <Box
            component="form"
            onSubmit={handleSubmit}
            sx={{
              width: '100%',
              maxWidth: 420,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              p: 4,
              borderRadius: 3,
              bgcolor: 'rgba(255, 255, 255, 0.94)',
              boxShadow: 3
            }}
          >
            <Typography variant="h4" component="h1" align="center">
              Iniciar sesión
            </Typography>
            {error && <Typography color="error" role="alert">{error}</Typography>}
            <TextField
              label="Correo electrónico"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              fullWidth
            />
            <TextField
              label="Contraseña"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              fullWidth
            />
            <Button type="submit" variant="contained" disabled={loading} fullWidth>
              {loading ? <CircularProgress size={24} color="inherit" /> : "Iniciar sesión"}
            </Button>
          </Box>
        </Container>
      </Box>
    </Box>
  );
};

export default Login;
